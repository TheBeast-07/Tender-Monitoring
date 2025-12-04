import React, { useState, useEffect } from 'react';
import { getNotifications } from '../services/api';
import './NotificationCenter.css';

function NotificationCenter({ notifications: socketNotifications, unreadCount, setUnreadCount }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    loadNotifications();
  }, []);

  useEffect(() => {
    if (socketNotifications.length > 0) {
      setNotifications((prev) => {
        const newNotifications = [...socketNotifications, ...prev];
        // Remove duplicates
        const unique = newNotifications.filter((n, index, self) =>
          index === self.findIndex((t) => t.id === n.id)
        );
        return unique;
      });
    }
  }, [socketNotifications]);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const response = await getNotifications({ limit: 20 });
      setNotifications(response.data);
    } catch (err) {
      console.error('Error loading notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleNotificationClick = () => {
    setExpanded(!expanded);
    if (unreadCount > 0 && !expanded) {
      setUnreadCount(0);
    }
  };

  const displayNotifications = expanded ? notifications : notifications.slice(0, 5);

  return (
    <div className="NotificationCenter">
      <div className="NotificationCenter-header" onClick={handleNotificationClick}>
        <h2>
          🔔 Notifications
          {unreadCount > 0 && (
            <span className="NotificationCenter-badge">{unreadCount}</span>
          )}
        </h2>
        <span className="NotificationCenter-toggle">
          {expanded ? '▼' : '▶'}
        </span>
      </div>
      
      {loading && notifications.length === 0 ? (
        <div className="NotificationCenter-loading">Loading notifications...</div>
      ) : notifications.length === 0 ? (
        <div className="NotificationCenter-empty">
          <p>No notifications yet</p>
          <p className="NotificationCenter-empty-sub">You'll be notified when new tenders are published</p>
        </div>
      ) : (
        <div className="NotificationCenter-list">
          {displayNotifications.map((notification) => (
            <div 
              key={notification.id} 
              className={`NotificationItem ${unreadCount > 0 && !expanded ? 'unread' : ''}`}
            >
              <div className="NotificationItem-icon">🔔</div>
              <div className="NotificationItem-content">
                <div className="NotificationItem-message">{notification.message}</div>
                {notification.tender_title && (
                  <div className="NotificationItem-tender">{notification.tender_title}</div>
                )}
                <div className="NotificationItem-time">
                  {new Date(notification.created_at).toLocaleString()}
                </div>
              </div>
            </div>
          ))}
          
          {notifications.length > 5 && !expanded && (
            <div className="NotificationCenter-more">
              <button onClick={handleNotificationClick}>
                View {notifications.length - 5} more notifications
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationCenter;

