const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { Pool } = require('pg');

const app = express();
const port = process.env.PORT || 5000;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

app.use(helmet());

const allowedOrigin = process.env.FRONTEND_URL || 'http://localhost';
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || origin === allowedOrigin) {
        callback(null, true);
      } else {
        callback(new Error(`CORS Policy Block: Origin ${origin} is not allowed`));
      }
    },
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-admin-api-key'],
  })
);

app.use(express.json({ limit: '10kb' }));

const publicApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests from this IP. Please try again in 15 minutes.' },
});

const strictActionLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Rate limit exceeded for this action. Try again in 1 hour.' },
});

app.use('/api/', publicApiLimiter);

const ALLOWED_PROPERTY_TYPES = ['all', 'single-family', 'condo', 'townhouse'];

app.get('/api/properties', async (req, res) => {
  const { minPrice, propertyType } = req.query;
  let query = 'SELECT * FROM properties WHERE 1=1';
  const values = [];

  if (minPrice !== undefined && minPrice !== '') {
    const parsedPrice = Number(minPrice);
    if (!Number.isInteger(parsedPrice) || parsedPrice < 0 || parsedPrice > 100000000) {
      return res.status(400).json({ error: 'Invalid minPrice parameter.' });
    }
    values.push(parsedPrice);
    query += ` AND price >= $${values.length}`;
  }

  if (propertyType !== undefined && propertyType !== '') {
    const typeStr = String(propertyType).toLowerCase();
    if (!ALLOWED_PROPERTY_TYPES.includes(typeStr)) {
      return res.status(400).json({ error: 'Invalid propertyType parameter.' });
    }
    if (typeStr !== 'all') {
      values.push(typeStr);
      query += ` AND property_type = $${values.length}`;
    }
  }

  query += ' LIMIT 50';

  try {
    const result = await pool.query(query, values);
    res.json(result.rows);
  } catch (err) {
    console.error('Error querying properties:', err);
    res.status(500).json({ error: 'Database query failed.' });
  }
});

app.post('/api/admin/trigger-sync', strictActionLimiter, (req, res) => {
  const adminKey = req.headers['x-admin-api-key'];
  if (!process.env.ADMIN_API_KEY || adminKey !== process.env.ADMIN_API_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  res.json({ message: 'Sync queued' });
});

app.listen(port, () => {
  console.log(`API listening on port ${port}`);
});
