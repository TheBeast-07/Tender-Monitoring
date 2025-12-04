import React, { useEffect, useState } from 'react';
import './TodayTendersBox.css';

function formatDateInput(date) {
  return date.toISOString().slice(0, 10);
}

function TodayTendersBox() {
  const [selectedDate, setSelectedDate] = useState(formatDateInput(new Date()));
  const [data, setData] = useState({ count: 0, tenders: [], date: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadTendersByDate = async (dateStr) => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`/api/tenders/by-date?date=${encodeURIComponent(dateStr)}`);
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      const json = await res.json();
      console.log(`[TodayTendersBox] Loaded ${json.count} tenders for date ${dateStr}`, json);
      setData(json);
    } catch (err) {
      console.error('Error loading tenders by date:', err);
      setError('Failed to load tenders for this date');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTendersByDate(selectedDate);
    // Refresh every 30 seconds to get latest tenders
    const interval = setInterval(() => {
      loadTendersByDate(selectedDate);
    }, 30000);
    
    return () => clearInterval(interval);
  }, [selectedDate]);

  const handleDateChange = (e) => {
    const newDate = e.target.value;
    setSelectedDate(newDate);
    loadTendersByDate(newDate);
  };

  return (
    <div className="TodayTendersBox">
      <div className="TodayTendersBox-header">
        <div>
          <h2>Tenders by Date</h2>
          <p>Select a date to see how many tenders were uploaded/scraped.</p>
        </div>
        <input
          type="date"
          className="TodayTendersBox-date"
          value={selectedDate}
          onChange={handleDateChange}
        />
      </div>

      {loading ? (
        <div className="TodayTendersBox-loading">Loading...</div>
      ) : error ? (
        <div className="TodayTendersBox-error">{error}</div>
      ) : (
        <>
          <div className="TodayTendersBox-count">
            <span className="TodayTendersBox-count-number">{data.count || 0}</span>
            <span className="TodayTendersBox-count-label">
              {selectedDate === formatDateInput(new Date()) 
                ? "tenders uploaded today"
                : `tenders uploaded on ${data.date || selectedDate}`}
            </span>
          </div>

          {data.tenders && data.tenders.length > 0 && (
            <div className="TodayTendersBox-list">
              {data.tenders.slice(0, 5).map((tender) => (
                <div key={tender.id} className="TodayTendersBox-item">
                  <div className="TodayTendersBox-item-title">{tender.title}</div>
                  {tender.organization && (
                    <div className="TodayTendersBox-item-org">{tender.organization}</div>
                  )}
                  <div className="TodayTendersBox-item-meta">
                    {tender.published_date && (
                      <span>📅 Published: {tender.published_date}</span>
                    )}
                    {tender.closing_date && (
                      <span>⏰ Closing: {tender.closing_date}</span>
                    )}
                  </div>
                </div>
              ))}

              {data.tenders.length > 5 && (
                <div className="TodayTendersBox-more">
                  Showing 5 of {data.tenders.length} tenders for this date
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default TodayTendersBox;


