const { rateLimit, ipKeyGenerator } = require('express-rate-limit');

const createLimit = (limit, message) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    keyGenerator: (req) => ipKeyGenerator(req.get('cf-connecting-ip') || req.ip),
    validate: { xForwardedForHeader: false },
    message: { error: message },
  });

const lookupLimit = createLimit(3000, 'Too many searches. Wait a few minutes and try again.');
const registrationLimit = createLimit(
  600,
  'Too many registrations from this network. Wait a few minutes and try again.',
);

module.exports = { lookupLimit, registrationLimit };
