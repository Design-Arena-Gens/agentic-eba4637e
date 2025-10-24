"use client";

import { useEffect, useState } from 'react';
import apiClient from '../lib/api-client';
import type { Notification } from '../types';
import { useAuth } from '../hooks/useAuth';

export const NotificationBell = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      try {
        const { data } = await apiClient.get('/users/notifications');
        setNotifications(data.notifications);
      } catch (error) {
        console.error(error);
      }
    };
    load();
  }, [user]);

  if (!user) {
    return null;
  }

  const unreadCount = notifications.filter((notification) => !notification.isRead).length;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="relative rounded-full bg-neutral-800 p-2 text-white"
      >
        🔔
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
            {unreadCount}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 z-20 mt-3 w-64 rounded-md border border-neutral-700 bg-neutral-900 p-3 shadow-xl">
          <h4 className="mb-2 text-xs font-semibold uppercase text-neutral-400">Notifications</h4>
          <ul className="space-y-2">
            {notifications.length === 0 && <li className="text-sm text-neutral-400">No notifications yet.</li>}
            {notifications.map((notification) => (
              <li key={notification._id} className="text-sm text-neutral-200">
                {notification.message}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
