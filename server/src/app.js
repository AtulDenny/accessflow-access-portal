require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const asyncHandler = require('./utils/asyncHandler');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(helmet());

if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

const { validateEnv } = require('./config/env');
const env = validateEnv();

app.use(cors({ origin: env.CLIENT_ORIGIN }));

app.use(express.json({ limit: '2mb' }));

app.get('/api/health', asyncHandler(async (req, res) => {
  res.status(200).json({ status: 'ok' });
}));

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Centralized error handler
app.use(errorHandler);

module.exports = app;