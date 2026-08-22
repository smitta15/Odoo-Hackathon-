import React, { useState, useEffect } from 'react';
import { Clock, LogIn, LogOut, CheckCircle, AlertCircle, Timer } from 'lucide-react';
import confetti from 'canvas-confetti';
import { AttendanceRecord } from '../types';
import { api } from '../services/api';
import { StatusBadge } from './StatusBadge';

interface CheckInOutWidgetProps {
  todayRecord: AttendanceRecord | null;
  onAttendanceChange: () => void;
}

export const CheckInOutWidget: React.FC<CheckInOutWidgetProps> = ({
  todayRecord,
  onAttendanceChange
}) => {
  const [currentTime, setCurrentTime] = useState<string>('');
  const [currentDate, setCurrentDate] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [activeDuration, setActiveDuration] = useState<string>('0h 0m');

  // Clock timer
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setCurrentDate(now.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' }));

      if (todayRecord?.checkIn && !todayRecord.checkOut) {
        const todayStr = new Date().toISOString().split('T')[0];
        const start = new Date(`${todayStr}T${todayRecord.checkIn}`);
        const diffMs = Math.max(0, now.getTime() - start.getTime());
        const hours = Math.floor(diffMs / (1000 * 60 * 60));
        const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
        setActiveDuration(`${hours}h ${mins}m`);
      }
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [todayRecord]);

  const handleCheckIn = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      await api.checkIn(notes || undefined);
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.7 }
      });
      setNotes('');
      onAttendanceChange();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to check in.');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckOut = async () => {
    if (!window.confirm('Are you ready to check out for today?')) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      await api.checkOut();
      onAttendanceChange();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to check out.');
    } finally {
      setLoading(false);
    }
  };

  const isCheckedIn = !!todayRecord && !todayRecord.checkOut;
  const isShiftComplete = !!todayRecord?.checkOut;

  return (
    <div id="check-in-out-station" className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs relative overflow-hidden">
      {/* Background Accent */}
      <div className="absolute top-0 right-0 -mt-8 -mr-8 w-32 h-32 bg-indigo-50 rounded-full blur-2xl pointer-events-none opacity-60"></div>

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Daily Attendance Station</span>
            {todayRecord && <StatusBadge status={todayRecord.status} size="sm" />}
          </div>
          <h2 className="text-xl font-bold text-slate-900 mt-1">{currentDate}</h2>
        </div>

        <div className="flex items-center gap-3 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100">
          <Clock className="w-5 h-5 text-indigo-600 animate-pulse" />
          <div className="text-right">
            <span className="text-xs text-slate-400 block font-medium">Current Time</span>
            <span className="text-lg font-mono font-bold text-slate-800">{currentTime || '--:--:--'}</span>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="mt-4 p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2 text-xs text-rose-700">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Attendance States */}
      <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-50/70 rounded-xl p-3.5 border border-slate-100">
          <span className="text-xs text-slate-400 font-medium">Check-In Time</span>
          <p className="text-base font-semibold text-slate-900 mt-1">
            {todayRecord?.checkIn || '—'}
          </p>
        </div>

        <div className="bg-slate-50/70 rounded-xl p-3.5 border border-slate-100">
          <span className="text-xs text-slate-400 font-medium">Check-Out Time</span>
          <p className="text-base font-semibold text-slate-900 mt-1">
            {todayRecord?.checkOut || (isCheckedIn ? 'In Progress...' : '—')}
          </p>
        </div>

        <div className="bg-slate-50/70 rounded-xl p-3.5 border border-slate-100">
          <span className="text-xs text-slate-400 font-medium">Active Duration</span>
          <p className="text-base font-semibold text-indigo-700 mt-1 flex items-center gap-1.5">
            <Timer className="w-4 h-4 text-indigo-500" />
            {isShiftComplete 
              ? `${todayRecord.workingHours} hrs` 
              : isCheckedIn 
                ? activeDuration 
                : '0h 0m'}
          </p>
        </div>
      </div>

      {/* Action Controls */}
      <div className="mt-6 flex flex-col sm:flex-row items-center gap-3">
        {!todayRecord ? (
          <>
            <div className="w-full sm:flex-1">
              <input
                id="input-checkin-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional workspace notes (e.g., Office Floor 4, Remote)..."
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
            <button
              id="btn-check-in"
              onClick={handleCheckIn}
              disabled={loading}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm shadow-xs transition-colors cursor-pointer disabled:opacity-50"
            >
              <LogIn className="w-4 h-4" />
              {loading ? 'Recording...' : 'Check In Now'}
            </button>
          </>
        ) : isCheckedIn ? (
          <div className="w-full flex items-center justify-between bg-emerald-50/50 border border-emerald-100 rounded-xl p-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
              <span className="text-xs font-medium text-emerald-800">
                You are currently clocked in. Checked in at {todayRecord.checkIn}.
              </span>
            </div>
            <button
              id="btn-check-out"
              onClick={handleCheckOut}
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-medium text-xs shadow-xs transition-colors cursor-pointer disabled:opacity-50"
            >
              <LogOut className="w-4 h-4" />
              {loading ? 'Processing...' : 'Check Out'}
            </button>
          </div>
        ) : (
          <div className="w-full flex items-center gap-2 bg-slate-50 border border-slate-100 rounded-xl p-3 text-xs text-slate-600 font-medium">
            <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>Shift completed for today. Total recorded hours: {todayRecord.workingHours}h.</span>
          </div>
        )}
      </div>
    </div>
  );
};
