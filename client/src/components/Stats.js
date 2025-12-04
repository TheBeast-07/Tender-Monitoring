import React, { useEffect, useState } from 'react';
import './Stats.css';

function Stats({ stats, onStatsUpdate }) {
  const [currentStats, setCurrentStats] = useState(stats);
  const [scraping, setScraping] = useState(false);

  useEffect(() => {
    setCurrentStats(stats);
  }, [stats]);

  useEffect(() => {
    // Refresh stats every 30 seconds
    const interval = setInterval(() => {
      fetch('/api/tenders/stats/summary')
        .then((res) => res.json())
        .then((data) => {
          setCurrentStats(data);
          if (onStatsUpdate) onStatsUpdate(data);
        })
        .catch((err) => console.error('Error fetching stats:', err));
    }, 30000);

    return () => clearInterval(interval);
  }, [onStatsUpdate]);

  const handleManualScrape = async () => {
    setScraping(true);
    try {
      const response = await fetch('/api/tenders/scrape', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      const result = await response.json();
      
      if (result.success) {
        // Refresh stats after scraping
        const statsResponse = await fetch('/api/tenders/stats/summary');
        const statsData = await statsResponse.json();
        setCurrentStats(statsData);
        if (onStatsUpdate) onStatsUpdate(statsData);
        
        alert(`Scraping completed! Found ${result.total} tenders, ${result.new} new.`);
      } else {
        alert(`Scraping failed: ${result.message || result.error}`);
      }
    } catch (error) {
      console.error('Error triggering scrape:', error);
      alert('Error triggering scrape. Check console for details.');
    } finally {
      setScraping(false);
    }
  };

  return (
    <div className="Stats">
      <div className="Stats-card">
        <div className="Stats-icon">📊</div>
        <div className="Stats-content">
          <div className="Stats-value">{currentStats.total || 0}</div>
          <div className="Stats-label">Total Tenders</div>
        </div>
      </div>
      
      <div className="Stats-card">
        <div className="Stats-icon">✅</div>
        <div className="Stats-content">
          <div className="Stats-value">{currentStats.active || 0}</div>
          <div className="Stats-label">Active Tenders</div>
        </div>
      </div>
      
      <div className="Stats-card">
        <div className="Stats-icon">🆕</div>
        <div className="Stats-content">
          <div className="Stats-value">{currentStats.today || 0}</div>
          <div className="Stats-label">Today's Tenders</div>
        </div>
      </div>
      
      <div className="Stats-card Stats-card-action">
        <button 
          className="Stats-scrape-button" 
          onClick={handleManualScrape}
          disabled={scraping}
        >
          {scraping ? '⏳ Scraping...' : '🔍 Manual Scrape'}
        </button>
      </div>
    </div>
  );
}

export default Stats;

