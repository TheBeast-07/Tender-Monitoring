const puppeteer = require('puppeteer');
const cron = require('node-cron');
const { getDatabase } = require('../database');
const { sendEmailNotification } = require('./email');

const PPRA_URL = process.env.PPRA_URL || 'https://ppra.gov.pk/#/tenders/activetenders';
const SCRAPE_INTERVAL = process.env.SCRAPE_INTERVAL_MINUTES || 30;
const TOTAL_PAGES = parseInt(process.env.PPRA_TOTAL_PAGES || '68', 10);

let browser = null;
let io = null;

async function initBrowser() {
  if (!browser) {
    browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--disable-gpu'
      ]
    });
  }
  return browser;
}

async function scrapeTenders() {
  console.log(`[${new Date().toISOString()}] Starting tender scrape...`);
  
  try {
    const browserInstance = await initBrowser();
    const page = await browserInstance.newPage();
    
    // Set viewport and user agent
    await page.setViewport({ width: 1920, height: 1080 });
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
    
    const allTenders = [];
    
    // Loop through all pages (PPRA has ~68 pages, each with ~30 tenders)
    for (let pageNumber = 1; pageNumber <= TOTAL_PAGES; pageNumber++) {
      const pageUrl = `${PPRA_URL}?page=${pageNumber}`;
      console.log(`Navigating to PPRA page ${pageNumber}: ${pageUrl}`);
      
      await page.goto(pageUrl, { 
        waitUntil: 'networkidle2',
        timeout: 60000 
      });
      
      // Wait for the tenders table/list to load
      console.log('Waiting for tenders table to load...');
      try {
        await page.waitForSelector('table tbody tr', { timeout: 15000 });
      } catch (error) {
        console.warn(`No table rows found on page ${pageNumber}, stopping pagination.`);
        break;
      }
      
      // Small delay to ensure dynamic content is fully rendered
      await page.waitForTimeout(2000);
      
      // Extract tender data from this page
      const pageTenders = await page.evaluate(() => {
        const tenderElements = [];
        
        // Try to find the main tenders table
        const tables = Array.from(document.querySelectorAll('table'));
        let tenderTable = null;
        
        // Heuristic: choose the table with the most rows
        let maxRows = 0;
        tables.forEach((tbl) => {
          const rows = tbl.querySelectorAll('tbody tr');
          if (rows.length > maxRows) {
            maxRows = rows.length;
            tenderTable = tbl;
          }
        });
        
        if (!tenderTable) {
          return tenderElements;
        }
        
        const rows = Array.from(tenderTable.querySelectorAll('tbody tr'));
        
        rows.forEach((row, index) => {
          try {
            const cells = row.querySelectorAll('td');
            if (!cells || cells.length < 5) {
              return;
            }
            
            // PPRA table structure based on screenshot:
            // 0: Sr NO (Serial Number)
            // 1: Tender NO (Tender Number with link)
            // 2: Tender Details (Organization, Location, Description)
            // 3: Downloads (download icon)
            // 4: Advertisement Date (Published Date)
            // 5: Closing Date
            
            const srNo = (cells[0].innerText || cells[0].textContent || '').trim();
            const tenderNoCell = cells[1];
            const tenderId = (tenderNoCell.innerText || tenderNoCell.textContent || '').trim();
            
            // Extract link from Tender NO cell
            const linkEl = tenderNoCell.querySelector('a');
            const link = linkEl ? (linkEl.href.startsWith('http') ? linkEl.href : window.location.origin + linkEl.href) : '';
            
            // Tender Details contains: Organization, Location, Description
            const tenderDetails = (cells[2].innerText || cells[2].textContent || '').trim();
            const detailsLines = tenderDetails.split('\n').filter(line => line.trim());
            
            // Parse organization, location, and description from tender details
            let organization = 'Unknown';
            let location = '';
            let description = '';
            
            if (detailsLines.length > 0) {
              organization = detailsLines[0].trim();
            }
            if (detailsLines.length > 1) {
              location = detailsLines[1].trim();
            }
            if (detailsLines.length > 2) {
              description = detailsLines.slice(2).join(' ').trim();
            } else if (detailsLines.length === 2) {
              description = detailsLines[1].trim();
            }
            
            // Advertisement Date (Published Date) - try multiple column indices
            let publishedDate = '';
            if (cells[4]) {
              publishedDate = (cells[4].innerText || cells[4].textContent || '').trim();
            }
            // If empty, try cells[3] (Downloads column might be missing)
            if (!publishedDate && cells[3] && !cells[3].querySelector('a, button')) {
              publishedDate = (cells[3].innerText || cells[3].textContent || '').trim();
            }
            
            // Closing Date - try multiple column indices
            let closingDate = '';
            if (cells[5]) {
              closingDate = (cells[5].innerText || cells[5].textContent || '').trim();
            }
            // If empty, try cells[4] or cells[6]
            if (!closingDate && cells[4] && publishedDate) {
              closingDate = (cells[4].innerText || cells[4].textContent || '').trim();
            }
            if (!closingDate && cells[6]) {
              closingDate = (cells[6].innerText || cells[6].textContent || '').trim();
            }
            
            if (!tenderId) {
              return;
            }
            
            // Combine organization, location, and description for full title
            const fullTitle = [organization, location, description].filter(Boolean).join(' - ');
            
            tenderElements.push({
              tender_id: tenderId,
              sr_no: srNo || (index + 1).toString(),
              title: fullTitle || 'Untitled Tender',
              description: description || fullTitle,
              organization: organization,
              location: location,
              category: '',
              published_date: publishedDate || null,
              closing_date: closingDate || null,
              opening_date: '',
              status: 'Active',
              url: link || window.location.href
            });
          } catch (error) {
            console.error('Error extracting tender row:', error);
          }
        });
        
        return tenderElements;
      });
      
      console.log(`Page ${pageNumber}: found ${pageTenders.length} tenders`);
      
      if (pageTenders.length === 0) {
        // No more tenders, stop pagination early
        break;
      }
      
      allTenders.push(...pageTenders);
    }
    
    await page.close();
    
    console.log(`Total tenders collected from all pages: ${allTenders.length}`);
    
    // Normalize dates to YYYY-MM-DD format for database storage
    const normalizeDate = (dateStr) => {
      if (!dateStr || dateStr === 'N/A' || dateStr === '' || dateStr === null) return null;
      
      try {
        // Try to parse common date formats (e.g., "Nov 25, 2025", "Dec 3, 2025", "2025-12-03")
        const date = new Date(dateStr);
        if (!isNaN(date.getTime())) {
          // Return in YYYY-MM-DD format
          const year = date.getFullYear();
          const month = String(date.getMonth() + 1).padStart(2, '0');
          const day = String(date.getDate()).padStart(2, '0');
          return `${year}-${month}-${day}`;
        }
      } catch (e) {
        // If parsing fails, return null
      }
      return null;
    };
    
    // Normalize all dates before processing
    allTenders.forEach(tender => {
      if (tender.published_date) {
        const normalized = normalizeDate(tender.published_date);
        if (normalized) {
          tender.published_date = normalized;
        } else {
          // If normalization fails, set to null so it falls back to created_at
          tender.published_date = null;
        }
      }
      if (tender.closing_date) {
        const normalized = normalizeDate(tender.closing_date);
        if (normalized) {
          tender.closing_date = normalized;
        }
      }
    });
    
    // Process and save tenders
    const newTenders = await processTenders(allTenders);
    
    if (newTenders.length > 0) {
      console.log(`Found ${newTenders.length} new tenders!`);
      
      // Send notifications for new tenders
      for (const tender of newTenders) {
        await sendNotifications(tender);
      }
    } else {
      console.log('No new tenders found');
    }
    
    return { total: allTenders.length, new: newTenders.length };
    
  } catch (error) {
    console.error('Error scraping tenders:', error);
    throw error;
  }
}

async function processTenders(tenders) {
  const db = getDatabase();
  const newTenders = [];
  
  return new Promise((resolve, reject) => {
    let processed = 0;
    
    tenders.forEach((tender) => {
      // Check if tender already exists
      db.get(
        'SELECT id FROM tenders WHERE tender_id = ?',
        [tender.tender_id],
        (err, row) => {
          if (err) {
            console.error('Error checking tender:', err);
            processed++;
            if (processed === tenders.length) {
              resolve(newTenders);
            }
            return;
          }
          
          if (!row) {
            // New tender found
            db.run(
              `INSERT INTO tenders (tender_id, sr_no, title, description, organization, location, category, published_date, closing_date, opening_date, status, url)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
              [
                tender.tender_id,
                tender.sr_no || null,
                tender.title,
                tender.description,
                tender.organization,
                tender.location || null,
                tender.category,
                tender.published_date || null,
                tender.closing_date,
                tender.opening_date,
                tender.status,
                tender.url
              ],
              function(err) {
                if (err) {
                  console.error('Error inserting tender:', err);
                } else {
                  tender.id = this.lastID;
                  newTenders.push(tender);
                }
                
                processed++;
                if (processed === tenders.length) {
                  resolve(newTenders);
                }
              }
            );
          } else {
            // Tender already exists, update if needed
            db.run(
              `UPDATE tenders SET title = ?, description = ?, organization = ?, status = ?, updated_at = CURRENT_TIMESTAMP
               WHERE tender_id = ?`,
              [
                tender.title,
                tender.description,
                tender.organization,
                tender.status,
                tender.tender_id
              ],
              (err) => {
                if (err) {
                  console.error('Error updating tender:', err);
                }
                processed++;
                if (processed === tenders.length) {
                  resolve(newTenders);
                }
              }
            );
          }
        }
      );
    });
  });
}

async function sendNotifications(tender) {
  const db = getDatabase();
  
  // Create notification record
  db.run(
    `INSERT INTO notifications (tender_id, type, message, email_sent)
     VALUES (?, ?, ?, ?)`,
    [
      tender.id,
      'new_tender',
      `New tender: ${tender.title}`,
      0
    ],
    function(err) {
      if (err) {
        console.error('Error creating notification:', err);
        return;
      }
      
      const notification = {
        id: this.lastID,
        tender_id: tender.id,
        type: 'new_tender',
        message: `New tender: ${tender.title}`,
        tender: tender,
        created_at: new Date().toISOString()
      };
      
      // Send real-time notification via WebSocket
      if (io) {
        io.emit('new_tender', notification);
      }
      
      // Send email notification
      sendEmailNotification(tender).then(() => {
        // Update notification as email sent
        db.run(
          'UPDATE notifications SET email_sent = 1 WHERE id = ?',
          [notification.id]
        );
      }).catch((error) => {
        console.error('Error sending email notification:', error);
      });
    }
  );
}

function startScraper(socketIo) {
  io = socketIo;
  
  console.log(`Scraper will run every ${SCRAPE_INTERVAL} minutes`);
  
  // Run immediately on start
  scrapeTenders().catch((error) => {
    console.error('Initial scrape failed:', error);
  });
  
  // Schedule periodic scraping
  const cronExpression = `*/${SCRAPE_INTERVAL} * * * *`;
  cron.schedule(cronExpression, () => {
    scrapeTenders().catch((error) => {
      console.error('Scheduled scrape failed:', error);
    });
  });
  
  console.log('Scraper service started');
}

async function stopScraper() {
  if (browser) {
    await browser.close();
    browser = null;
  }
}

module.exports = {
  startScraper,
  stopScraper,
  scrapeTenders
};

