const express = require('express');
const { rateLimit, ipKeyGenerator } = require('express-rate-limit');
const controller = require('../controllers/allocation.controller');

const router = express.Router();

const lookupLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  keyGenerator: (req) => ipKeyGenerator(req.get('cf-connecting-ip') || req.ip),
  validate: { xForwardedForHeader: false },
  message: { error: 'Too many searches. Wait a few minutes and try again.' },
});

router.get('/results', controller.resultStatus);
router.get('/students/:rollNumber/allocations', lookupLimit, controller.findByRollNumber);

module.exports = router;