import { Response } from 'express';
import { db, ILeaveRequest } from '../db/store';
import { AuthenticatedRequest } from '../middleware/auth';

function calculateDaysBetween(startDateStr: string, endDateStr: string): number {
  try {
    const start = new Date(startDateStr);
    const end = new Date(endDateStr);
    const diffTime = end.getTime() - start.getTime();
    if (diffTime < 0) return 1;
    const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return Math.max(1, days);
  } catch {
    return 1;
  }
}

// POST Apply for leave (Employee)
export const applyLeave = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    const { leaveType, startDate, endDate, remarks } = req.body;

    if (!leaveType || !startDate || !endDate || !remarks) {
      return res.status(400).json({
        success: false,
        message: 'Leave type, start date, end date, and remarks are all required.'
      });
    }

    if (new Date(endDate) < new Date(startDate)) {
      return res.status(400).json({
        success: false,
        message: 'End date cannot be prior to start date.'
      });
    }

    const numberOfDays = calculateDaysBetween(startDate, endDate);

    const newLeave: ILeaveRequest = {
      id: `lev_${Date.now()}`,
      userId: user.id,
      employeeId: user.employeeId,
      employeeName: user.name,
      department: user.department,
      leaveType,
      startDate,
      endDate,
      numberOfDays,
      remarks: remarks.trim(),
      status: 'Pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    db.addLeave(newLeave);

    // Notify Admins
    db.addNotification({
      id: `notif_${Date.now()}`,
      userId: 'usr_admin_01', // or broadcast to all admins
      title: 'New Leave Request Submitted',
      message: `${user.name} (${user.department}) applied for ${numberOfDays} day(s) of ${leaveType}.`,
      type: 'leave',
      link: '/leaves',
      isRead: false,
      createdAt: new Date().toISOString()
    });

    return res.status(201).json({
      success: true,
      message: `Leave application for ${numberOfDays} day(s) submitted successfully. Awaiting HR approval.`,
      leave: newLeave
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to submit leave request.' });
  }
};

// GET My Leaves (Employee)
export const getMyLeaves = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    const freshUser = db.getUserById(user.id);
    const leaves = db.getUserLeaves(user.id);

    return res.json({
      success: true,
      leaveBalances: freshUser?.leaveBalances || user.leaveBalances,
      leaves
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to retrieve leave history.' });
  }
};

// GET All Leaves (Admin)
export const getAllLeaves = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { status, department, search } = req.query;
    let leaves = db.getLeaves();

    if (status && typeof status === 'string' && status !== 'All') {
      leaves = leaves.filter(l => l.status.toLowerCase() === status.toLowerCase());
    }

    if (department && typeof department === 'string' && department !== 'All') {
      leaves = leaves.filter(l => l.department.toLowerCase() === department.toLowerCase());
    }

    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      leaves = leaves.filter(l => 
        l.employeeName.toLowerCase().includes(q) || 
        l.employeeId.toLowerCase().includes(q) ||
        l.remarks.toLowerCase().includes(q)
      );
    }

    return res.json({
      success: true,
      count: leaves.length,
      leaves
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to retrieve company leave requests.' });
  }
};

// PUT Approve Leave (Admin)
export const approveLeave = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { adminComment } = req.body;
    const adminUser = req.user!;

    const leave = db.getLeaveById(id);
    if (!leave) {
      return res.status(404).json({ success: false, message: 'Leave request not found.' });
    }

    if (leave.status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: `This leave request has already been ${leave.status.toLowerCase()}.`
      });
    }

    const updated = db.updateLeave(id, {
      status: 'Approved',
      adminComment: adminComment || 'Approved by HR.',
      reviewedBy: adminUser.name,
      reviewedAt: new Date().toISOString()
    });

    // Deduct from employee's leave balance
    const targetUser = db.getUserById(leave.userId);
    if (targetUser && targetUser.leaveBalances) {
      const balances = { ...targetUser.leaveBalances };
      if (leave.leaveType === 'Paid Leave') {
        balances.paid = Math.max(0, balances.paid - leave.numberOfDays);
      } else if (leave.leaveType === 'Sick Leave') {
        balances.sick = Math.max(0, balances.sick - leave.numberOfDays);
      } else if (leave.leaveType === 'Casual Leave') {
        balances.casual = Math.max(0, balances.casual - leave.numberOfDays);
      }
      db.updateUser(targetUser.id, { leaveBalances: balances });
    }

    // Send notification to employee
    db.addNotification({
      id: `notif_${Date.now()}`,
      userId: leave.userId,
      title: 'Leave Request Approved! ✅',
      message: `Your ${leave.leaveType} (${leave.startDate} to ${leave.endDate}) was approved by ${adminUser.name}. Comment: ${adminComment || 'None'}`,
      type: 'leave',
      link: '/leaves',
      isRead: false,
      createdAt: new Date().toISOString()
    });

    return res.json({
      success: true,
      message: 'Leave request approved successfully.',
      leave: updated
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to approve leave request.' });
  }
};

// PUT Reject Leave (Admin)
export const rejectLeave = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { adminComment } = req.body;
    const adminUser = req.user!;

    const leave = db.getLeaveById(id);
    if (!leave) {
      return res.status(404).json({ success: false, message: 'Leave request not found.' });
    }

    if (leave.status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: `This leave request has already been ${leave.status.toLowerCase()}.`
      });
    }

    const updated = db.updateLeave(id, {
      status: 'Rejected',
      adminComment: adminComment || 'Unable to approve due to operational requirements.',
      reviewedBy: adminUser.name,
      reviewedAt: new Date().toISOString()
    });

    // Send notification to employee
    db.addNotification({
      id: `notif_${Date.now()}`,
      userId: leave.userId,
      title: 'Leave Request Declined ❌',
      message: `Your ${leave.leaveType} request for ${leave.startDate} was declined. Reason: ${adminComment || 'Operational demands'}.`,
      type: 'leave',
      link: '/leaves',
      isRead: false,
      createdAt: new Date().toISOString()
    });

    return res.json({
      success: true,
      message: 'Leave request rejected.',
      leave: updated
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to reject leave request.' });
  }
};

// PUT Cancel Leave (Employee for own leaves, or Admin)
export const cancelLeave = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { reason } = req.body || {};
    const user = req.user!;

    const leave = db.getLeaveById(id);
    if (!leave) {
      return res.status(404).json({ success: false, message: 'Leave request not found.' });
    }

    // Check ownership or admin permissions
    const isOwner = leave.userId === user.id || leave.employeeId === user.employeeId;
    const isAdmin = user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to cancel this leave application.'
      });
    }

    if (leave.status === 'Cancelled') {
      return res.status(400).json({
        success: false,
        message: 'This leave application has already been cancelled.'
      });
    }

    if (leave.status === 'Rejected') {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel a leave application that has already been rejected.'
      });
    }

    const wasApproved = leave.status === 'Approved';

    // If it was already Approved, restore the deducted leave balance back to the employee
    let updatedBalances = undefined;
    if (wasApproved) {
      const targetUser = db.getUserById(leave.userId);
      if (targetUser && targetUser.leaveBalances) {
        const balances = { ...targetUser.leaveBalances };
        if (leave.leaveType === 'Paid Leave') {
          balances.paid = balances.paid + leave.numberOfDays;
        } else if (leave.leaveType === 'Sick Leave') {
          balances.sick = balances.sick + leave.numberOfDays;
        } else if (leave.leaveType === 'Casual Leave') {
          balances.casual = balances.casual + leave.numberOfDays;
        }
        db.updateUser(targetUser.id, { leaveBalances: balances });
        updatedBalances = balances;
      }
    }

    const cancellationNote = reason
      ? `Cancelled by ${user.name}: ${reason}`
      : `Cancelled by ${user.name}.`;

    const updated = db.updateLeave(id, {
      status: 'Cancelled',
      adminComment: cancellationNote,
      updatedAt: new Date().toISOString()
    });

    // Send notifications
    if (!isAdmin) {
      // Notify admins
      db.addNotification({
        id: `notif_${Date.now()}`,
        userId: 'usr_admin_01',
        title: 'Leave Application Cancelled',
        message: `${user.name} cancelled their ${leave.leaveType} (${leave.startDate} to ${leave.endDate})${wasApproved ? ' (Days refunded to balance)' : ''}.`,
        type: 'leave',
        link: '/leaves',
        isRead: false,
        createdAt: new Date().toISOString()
      });
    } else {
      // Notify the employee
      db.addNotification({
        id: `notif_${Date.now()}`,
        userId: leave.userId,
        title: 'Leave Application Cancelled by HR',
        message: `Your ${leave.leaveType} (${leave.startDate} to ${leave.endDate}) was cancelled by HR operations.`,
        type: 'leave',
        link: '/leaves',
        isRead: false,
        createdAt: new Date().toISOString()
      });
    }

    return res.json({
      success: true,
      message: wasApproved
        ? `Leave request cancelled successfully. ${leave.numberOfDays} day(s) have been restored to your leave balance.`
        : 'Leave request cancelled successfully.',
      leave: updated,
      leaveBalances: updatedBalances
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to cancel leave request.' });
  }
};
