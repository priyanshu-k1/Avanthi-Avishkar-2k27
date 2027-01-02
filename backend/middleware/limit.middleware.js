const { rateLimit, ipKeyGenerator } = require('express-rate-limit');

const byAddress = (req) => ipKeyGenerator(req.get('cf-connecting-ip') || req.ip);

const createLimit = (limit, message, keyGenerator = byAddress) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    keyGenerator,
    validate: { xForwardedForHeader: false },
    message: { error: message },
  });

const lookupLimit = createLimit(3000, 'Too many searches. Wait a few minutes and try again.');
const registrationLimit = createLimit(
  600,
  'Too many registrations from this network. Wait a few minutes and try again.',
);

const quizLimit = createLimit(10000, 'Too many quiz requests. Wait a few minutes and try again.');
const quizStartLimit = createLimit(
  30,
  'Too many attempts for this roll number. Wait a few minutes and try again.',
  (req) => req.values.rollNumber,
);

module.exports = { lookupLimit, registrationLimit, quizLimit, quizStartLimit };
