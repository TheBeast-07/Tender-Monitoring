import React, { useState, useEffect } from 'react';
import './App.css';
import TenderList from './components/TenderList';
import NotificationCenter from './components/NotificationCenter';
import Stats from './components/Stats';
import TodayTendersBox from './components/TodayTendersBox';
import { socket } from './services/socket';

function App() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [stats, setStats] = useState({ total: 0, active: 0, today: 0 });

  useEffect(() => {
    // Listen for new tender notifications
    socket.on('new_tender', (notification) => {
      setNotifications((prev) => [notification, ...prev]);
      setUnreadCount((prev) => prev + 1);
      
      // Show browser notification if permitted
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('New Tender Alert', {
          body: notification.message,
          icon: '/favicon.ico'
        });
      }
    });

    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    return () => {
      socket.off('new_tender');
    };
  }, []);

  useEffect(() => {
    // Fetch initial stats
    fetch('/api/tenders/stats/summary')
      .then((res) => res.json())
      .then((data) => setStats(data))
      .catch((err) => console.error('Error fetching stats:', err));
  }, []);

  return (
    <div className="App">
      <header className="App-header">
        <h1>🔔 PPRA Tender Monitor</h1>
        <p>Get notified when new tenders are published</p>
      </header>
      
      <div className="App-container">
        <Stats stats={stats} onStatsUpdate={setStats} />
        
        <div className="App-main">
          <div className="App-content">
            <TodayTendersBox />
            <TenderList />
          </div>
          
          <div className="App-sidebar">
            <NotificationCenter 
              notifications={notifications}
              unreadCount={unreadCount}
              setUnreadCount={setUnreadCount}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;

