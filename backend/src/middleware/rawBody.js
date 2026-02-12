const express = require('express');

/**
 * Middleware to capture raw body for webhook signature verification.
 * Must be applied BEFORE express.json() on webhook routes.
 */
const rawBodyParser = express.raw({ type: 'application/json' });

module.exports = { rawBodyParser };
