const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS and parsing of request bodies
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend static files
app.use(express.static(path.join(__dirname, 'public')));

// Helper to validate URL format
function isValidUrl(string) {
  try {
    const url = new URL(string);
    // Ensure protocol is HTTP or HTTPS
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch (_) {
    return false;
  }
}

// Helper to generate a random 6-character alphanumeric string
function generateRandomCode() {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// Generate a guaranteed unique short code
async function generateUniqueShortCode() {
  let code;
  let exists = true;
  let attempts = 0;
  
  while (exists && attempts < 10) {
    code = generateRandomCode();
    const existing = await db.getUrlByShortCode(code);
    if (!existing) {
      exists = false;
    }
    attempts++;
  }
  
  if (exists) {
    throw new Error('Failed to generate a unique short code after multiple attempts');
  }
  
  return code;
}

// API Endpoint to shorten a URL
app.post('/api/shorten', async (req, res) => {
  try {
    let { url } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'URL parameter is required.' });
    }

    url = url.trim();

    // Check URL validity
    if (!isValidUrl(url)) {
      return res.status(400).json({ error: 'Invalid URL. Please make sure to include http:// or https://' });
    }

    // Check if the URL has already been shortened to avoid duplication
    const existingRecord = await db.getUrlByLongUrl(url);
    if (existingRecord) {
      const shortUrl = `${req.protocol}://${req.get('host')}/${existingRecord.short_code}`;
      return res.json({
        shortCode: existingRecord.short_code,
        longUrl: existingRecord.long_url,
        shortUrl,
        clicks: existingRecord.clicks,
        createdAt: existingRecord.created_at,
        lastClicked: existingRecord.last_clicked,
        alreadyExisted: true
      });
    }

    // Generate unique short code and save mapping
    const shortCode = await generateUniqueShortCode();
    const savedRecord = await db.saveUrlMapping(url, shortCode);
    const shortUrl = `${req.protocol}://${req.get('host')}/${shortCode}`;

    res.status(201).json({
      shortCode,
      longUrl: url,
      shortUrl,
      clicks: 0,
      createdAt: new Date().toISOString(),
      lastClicked: null,
      alreadyExisted: false
    });
  } catch (error) {
    console.error('Error shortening URL:', error);
    res.status(500).json({ error: 'Server error. Failed to shorten URL.' });
  }
});

// API Endpoint to get analytics/statistics of a shortened URL
app.post('/api/stats', async (req, res) => {
  // Allow fetching stats via POST with code in body or standard GET
  try {
    const { code } = req.body;
    if (!code) {
      return res.status(400).json({ error: 'Short code is required.' });
    }
    
    const record = await db.getUrlByShortCode(code.trim());
    if (!record) {
      return res.status(404).json({ error: 'Short URL code not found.' });
    }

    const shortUrl = `${req.protocol}://${req.get('host')}/${record.short_code}`;
    res.json({
      shortCode: record.short_code,
      longUrl: record.long_url,
      shortUrl,
      clicks: record.clicks,
      createdAt: record.created_at,
      lastClicked: record.last_clicked
    });
  } catch (error) {
    console.error('Error fetching statistics:', error);
    res.status(500).json({ error: 'Server error. Failed to retrieve statistics.' });
  }
});

app.get('/api/stats/:code', async (req, res) => {
  try {
    const { code } = req.params;
    const record = await db.getUrlByShortCode(code.trim());
    
    if (!record) {
      return res.status(404).json({ error: 'Short URL code not found.' });
    }

    const shortUrl = `${req.protocol}://${req.get('host')}/${record.short_code}`;
    res.json({
      shortCode: record.short_code,
      longUrl: record.long_url,
      shortUrl,
      clicks: record.clicks,
      createdAt: record.created_at,
      lastClicked: record.last_clicked
    });
  } catch (error) {
    console.error('Error fetching statistics:', error);
    res.status(500).json({ error: 'Server error. Failed to retrieve statistics.' });
  }
});

// Redirect Route: accesses the short URL and redirects to the original long URL
app.get('/:code', async (req, res, next) => {
  try {
    const { code } = req.params;
    
    // Ignore requests for favicon.ico or other static files
    if (code.includes('.') || code === 'favicon.ico') {
      return next();
    }
    
    const record = await db.getUrlByShortCode(code);
    if (record) {
      // Increment click count asynchronously
      await db.incrementClicks(code);
      // Perform HTTP 302 (Found) redirect to original url
      return res.redirect(302, record.long_url);
    }
    
    // If not found, redirect to the index page with a query flag to trigger UI error message
    res.redirect('/?error=notfound&code=' + encodeURIComponent(code));
  } catch (error) {
    console.error('Redirect error:', error);
    res.status(500).send('Internal Server Error');
  }
});

// Initialize database and start the server
db.initDb().then(() => {
  app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error('Failed to initialize database, server not started:', err);
});
