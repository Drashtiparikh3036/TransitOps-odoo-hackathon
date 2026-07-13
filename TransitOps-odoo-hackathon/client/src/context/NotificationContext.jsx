import { createContext, useState, useCallback } from 'react';

export const NotificationContext = createContext(null);

const MOCK_NOTIFICATIONS = [
  { id: '1', type: 'warning', title: 'Vehicle Maintenance Due', message: 'Toyota Camry (TN-01-AB-1234) is due for oil change in 3 days.', time: new Date(Date.now() - 30*60*1000).toISOString(), read: false, link: '/maintenance' },
  { id: '2', type: 'info', title: 'New Trip Assigned', message: 'Driver John Doe has been assigned to Trip #TR-2024-001.', time: new Date(Date.now() - 2*60*60*1000).toISOString(), read: false, link: '/trips' },
  { id: '3', type: 'success', title: 'Trip Completed', message: 'Trip #TR-2024-098 has been completed successfully.', time: new Date(Date.now() - 5*60*60*1000).toISOString(), read: true, link: '/trips' },
  { id: '4', type: 'error', title: 'Insurance Expiring Soon', message: 'Vehicle MH-02-XY-5678 insurance expires in 7 days.', time: new Date(Date.now() - 24*60*60*1000).toISOString(), read: false, link: '/vehicles' },
  { id: '5', type: 'info', title: 'Monthly Report Ready', message: 'June 2024 fleet report is ready for download.', time: new Date(Date.now() - 2*24*60*60*1000).toISOString(), read: true, link: '/reports' },
];

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
  const unreadCount = notifications.filter(n => !n.read).length;
  const markAsRead = useCallback((id) => setNotifications(prev => prev.map(n => n.id === id ? {...n, read: true} : n)), []);
  const markAllAsRead = useCallback(() => setNotifications(prev => prev.map(n => ({...n, read: true}))), []);
  const removeNotification = useCallback((id) => setNotifications(prev => prev.filter(n => n.id !== id)), []);
  const addNotification = useCallback((notification) => setNotifications(prev => [{ id: Date.now().toString(), read: false, time: new Date().toISOString(), ...notification }, ...prev]), []);
  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, markAsRead, markAllAsRead, removeNotification, addNotification }}>
      {children}
    </NotificationContext.Provider>
  );
}
