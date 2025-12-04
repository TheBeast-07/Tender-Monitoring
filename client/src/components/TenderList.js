import React, { useState, useEffect } from 'react';
import { getTenders } from '../services/api';
import './TenderList.css';

function TenderList() {
  const [tenders, setTenders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1); // 1-based page index
  const [totalRecords, setTotalRecords] = useState(0);
  const PAGE_SIZE = 30;
  const TOTAL_PAGES = 68; // PPRA has 68 pages, each with ~30 tenders

  useEffect(() => {
    loadTenders(page);
    loadTotalRecords();
    
    // Refresh every 60 seconds
    const interval = setInterval(() => {
      loadTenders(page);
      loadTotalRecords();
    }, 60000);
    
    return () => clearInterval(interval);
  }, [page]);
  
  const loadTotalRecords = async () => {
    try {
      const response = await fetch('/api/tenders/stats/summary');
      const data = await response.json();
      setTotalRecords(data.total || 0);
    } catch (err) {
      console.error('Error loading total records:', err);
    }
  };

  const loadTenders = async (pageNumber = 1) => {
    try {
      setLoading(true);
      setError(null);
      const offset = (pageNumber - 1) * PAGE_SIZE;
      const response = await getTenders({ limit: PAGE_SIZE, offset });
      setTenders(response.data);
    } catch (err) {
      console.error('Error loading tenders:', err);
      setError('Failed to load tenders');
    } finally {
      setLoading(false);
    }
  };

  if (loading && tenders.length === 0) {
    return (
      <div className="TenderList">
        <div className="TenderList-header">
          <h2>Active Tenders</h2>
        </div>
        <div className="TenderList-loading">Loading tenders...</div>
      </div>
    );
  }

  if (error && tenders.length === 0) {
    return (
      <div className="TenderList">
        <div className="TenderList-header">
          <h2>Active Tenders</h2>
        </div>
        <div className="TenderList-error">
          {error}
          <button onClick={() => loadTenders(page)} className="retry-button">Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="TenderList">
      <div className="TenderList-header">
        <h2>Active Tenders</h2>
        <div className="TenderList-header-right">
          {totalRecords > 0 && (
            <div className="TenderList-total-records">
              Total Records ({totalRecords})
            </div>
          )}
          <div className="TenderList-page-info">
            Page <strong>{page}</strong> of <strong>{TOTAL_PAGES}</strong>
          </div>
          <button onClick={() => loadTenders(page)} className="refresh-button" disabled={loading}>
            {loading ? 'Refreshing...' : '🔄 Refresh'}
          </button>
        </div>
      </div>
      
      {tenders.length === 0 ? (
        <div className="TenderList-empty">
          <p>No tenders found</p>
        </div>
      ) : (
        <div className="TenderList-table-container">
          <table className="TenderList-table">
            <thead>
              <tr>
                <th>Sr NO.</th>
                <th>Tender NO</th>
                <th>Tender Details</th>
                <th>Downloads</th>
                <th>Advertisement Date</th>
                <th>Closing Date</th>
              </tr>
            </thead>
            <tbody>
              {tenders.map((tender, index) => (
                <tr key={tender.id || index}>
                  <td className="TenderList-srno">{tender.sr_no || ((page - 1) * PAGE_SIZE + index + 1)}</td>
                  <td className="TenderList-tenderno">
                    {tender.url ? (
                      <a 
                        href={tender.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="TenderList-tender-link"
                      >
                        {tender.tender_id || tender.tender_id}
                      </a>
                    ) : (
                      <span>{tender.tender_id || 'N/A'}</span>
                    )}
                    {tender.url && (
                      <button 
                        className="TenderList-view-invoice"
                        onClick={() => window.open(tender.url, '_blank')}
                      >
                        View Invoice
                      </button>
                    )}
                  </td>
                  <td className="TenderList-details">
                    <div className="TenderList-org">{tender.organization || 'Unknown'}</div>
                    {tender.location && (
                      <div className="TenderList-location">{tender.location}</div>
                    )}
                    {tender.description && (
                      <div className="TenderList-description">{tender.description}</div>
                    )}
                  </td>
                  <td className="TenderList-downloads">
                    {tender.url && (
                      <a 
                        href={tender.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="TenderList-download-icon"
                        title="Download"
                      >
                        ⬇️
                      </a>
                    )}
                  </td>
                  <td className="TenderList-date">
                    {tender.published_date ? (
                      <span>
                        {tender.published_date_display || 
                         (tender.published_date.includes('-') 
                           ? new Date(tender.published_date + 'T00:00:00').toLocaleDateString('en-US', { 
                               month: 'short', 
                               day: 'numeric', 
                               year: 'numeric' 
                             })
                           : tender.published_date)}
                      </span>
                    ) : (
                      <span className="TenderList-date-na">N/A</span>
                    )}
                  </td>
                  <td className="TenderList-date">
                    {tender.closing_date ? (
                      <span>
                        {tender.closing_date_display || 
                         (tender.closing_date.includes('-') 
                           ? new Date(tender.closing_date + 'T00:00:00').toLocaleDateString('en-US', { 
                               month: 'short', 
                               day: 'numeric', 
                               year: 'numeric' 
                             })
                           : tender.closing_date)}
                      </span>
                    ) : (
                      <span className="TenderList-date-na">N/A</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="TenderList-pagination">
        <button
          className="page-button"
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page === 1 || loading}
        >
          ◀ Prev
        </button>

        <span className="page-info">
          {page} / {TOTAL_PAGES}
        </span>

        <button
          className="page-button"
          onClick={() => setPage((p) => Math.min(TOTAL_PAGES, p + 1))}
          disabled={page === TOTAL_PAGES || loading}
        >
          Next ▶
        </button>
      </div>
    </div>
  );
}

export default TenderList;

