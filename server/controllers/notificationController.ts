import { Response } from 'express';
import { db, INotification } from '../db/store';
import { AuthenticatedRequest } from '../middleware/auth';

export const getMyNotifications = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    const notifications = db.getUserNotifications(user.id);
    const unreadCount = notifications.filter(n => !n.isRead).length;

    return res.json({
      success: true,
      unreadCount,
      notifications
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to retrieve notifications.' });
  }
};

export const markAsRead = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const success = db.markNotificationAsRead(id);
    return res.json({ success, message: success ? 'Notification marked as read.' : 'Notification not found.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to update notification.' });
  }
};

export const markAllAsRead = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    db.markAllNotificationsAsRead(user.id);
    return res.json({ success: true, message: 'All notifications marked as read.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to update notifications.' });
  }
};

export const createNotification = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { title, message, type, userId, link } = req.body;
    if (!title || !message) {
      return res.status(400).json({ success: false, message: 'Title and message are required.' });
    }

    const newNotif: INotification = {
      id: `notif_${Date.now()}`,
      userId: userId || 'ALL',
      title,
      message,
      type: type || 'announcement',
      link: link || '/dashboard',
      isRead: false,
      createdAt: new Date().toISOString()
    };

    db.addNotification(newNotif);

    return res.status(201).json({ success: true, notification: newNotif });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to create announcement.' });
  }
};
