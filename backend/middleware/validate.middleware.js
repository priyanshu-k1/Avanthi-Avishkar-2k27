const { HttpError } = require('../utils/http');

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ZONED_DATE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;
const STATUSES = ['draft', 'active', 'completed', 'archived'];
const ROLL_NUMBER = /^\d{12}$/;
const BATCHES = ['Senior', 'Junior'];

const isText = (value, max) => typeof value === 'string' && value.length <= max;
const isCount = (value) => Number.isInteger(value) && value >= 1 && value <= 100000;

const rules = {
  name: [(v) => isText(v, 100) && v.trim() !== '', 'Name is required (up to 100 characters)'],
  description: [(v) => isText(v, 1000), 'Description must be up to 1000 characters'],
  category: [(v) => isText(v, 50), 'Category must be up to 50 characters'],
  team_size: [isCount, 'Team size must be a whole number of at least 1'],
  max_participants: [
    (v) => v === null || isCount(v),
    'Participant limit must be a whole number of at least 1, or null',
  ],
  registration_open: [(v) => typeof v === 'boolean', 'registration_open must be true or false'],
  registration_deadline: [
    (v) => v === null || (ZONED_DATE.test(v) && !Number.isNaN(Date.parse(v))),
    'Deadline must include a time zone, for example 2027-01-03T18:00:00+05:30, or be null',
  ],
  status: [(v) => STATUSES.includes(v), `Status must be one of: ${STATUSES.join(', ')}`],
};

const validate =
  ({ allowed = Object.keys(rules), required = [] } = {}) =>
  (req, res, next) => {
    const body = req.body || {};
    const values = {};

    for (const field of allowed) {
      if (body[field] === undefined) {
        if (required.includes(field)) throw new HttpError(400, rules[field][1]);
        continue;
      }
      const [isValid, message] = rules[field];
      if (!isValid(body[field])) throw new HttpError(400, message);
      values[field] = typeof body[field] === 'string' ? body[field].trim() : body[field];
    }

    if (Object.keys(values).length === 0) throw new HttpError(400, 'Nothing to save');
    req.values = values;
    next();
  };

const eventIdParam = (req, res, next, value) => {
  if (!UUID.test(value)) return next(new HttpError(404, 'Event not found'));
  next();
};

const allocationIdParam = (req, res, next, value) => {
  if (!UUID.test(value)) return next(new HttpError(404, 'Allocation not found'));
  next();
};

const registration = (req, res, next) => {
  const { name, roll_number: rollNumber, batch, event_ids: eventIds } = req.body || {};

  if (typeof name !== 'string' || !isText(name.trim(), 100) || name.trim() === '') {
    throw new HttpError(400, rules.name[1]);
  }
  if (typeof rollNumber !== 'string' || !ROLL_NUMBER.test(rollNumber)) {
    throw new HttpError(400, 'Roll number must be exactly 12 digits');
  }
  if (!BATCHES.includes(batch)) throw new HttpError(400, 'Batch must be Senior or Junior');
  if (
    !Array.isArray(eventIds) ||
    eventIds.length === 0 ||
    eventIds.length > 50 ||
    !eventIds.every((id) => typeof id === 'string' && UUID.test(id))
  ) {
    throw new HttpError(400, 'Select at least one event');
  }

  req.values = { name: name.trim(), rollNumber, batch, eventIds };
  next();
};

const participantRemoval = (req, res, next) => {
  const { roll_numbers: rollNumbers } = req.body || {};

  if (
    !Array.isArray(rollNumbers) ||
    rollNumbers.length === 0 ||
    rollNumbers.length > 50 ||
    !rollNumbers.every((value) => isText(value, 50) && value !== '')
  ) {
    throw new HttpError(400, 'Select between 1 and 50 students');
  }

  req.values = { rollNumbers: [...new Set(rollNumbers)] };
  next();
};

const SETTING_RANGES = {
  question_count: [1, 100],
  seconds_per_question: [10, 600],
  duration_minutes: [1, 300],
  winner_count: [1, 1000],
};

const isFilled = (value, max) => typeof value === 'string' && isText(value, max) && value.trim() !== '';

const parseQuestion = ({ question, code, options, correct_option: correctOption } = {}) => {
  if (!isFilled(question, 1000)) {
    throw new HttpError(400, 'Question is required (up to 1000 characters)');
  }
  if (code !== undefined && code !== null && !isText(code, 4000)) {
    throw new HttpError(400, 'Code must be up to 4000 characters');
  }
  if (
    !Array.isArray(options) ||
    options.length !== 4 ||
    !options.every((option) => isFilled(option, 300))
  ) {
    throw new HttpError(400, 'Enter all 4 options (up to 300 characters each)');
  }
  const trimmed = options.map((option) => option.trim());
  if (new Set(trimmed).size !== 4) throw new HttpError(400, 'The 4 options must be different');
  if (!Number.isInteger(correctOption) || correctOption < 0 || correctOption > 3) {
    throw new HttpError(400, 'Choose the correct option (A, B, C or D)');
  }

  return {
    question: question.trim(),
    code: code?.trim() ? code.replace(/\r\n/g, '\n').trimEnd() : null,
    options: trimmed,
    correct_option: correctOption,
  };
};

const question = (req, res, next) => {
  req.values = parseQuestion(req.body);
  next();
};

const quizSettings = (req, res, next) => {
  const body = req.body || {};
  if (!isFilled(body.start_code, 20)) {
    throw new HttpError(400, 'Start code is required (up to 20 characters)');
  }

  const values = { start_code: body.start_code.trim() };
  for (const [field, [min, max]] of Object.entries(SETTING_RANGES)) {
    if (body[field] === undefined) continue;
    if (!Number.isInteger(body[field]) || body[field] < min || body[field] > max) {
      throw new HttpError(400, `${field} must be a whole number from ${min} to ${max}`);
    }
    values[field] = body[field];
  }

  req.values = values;
  next();
};

const quizStatus = (req, res, next) => {
  const { is_open: isOpen } = req.body || {};
  if (typeof isOpen !== 'boolean') throw new HttpError(400, 'is_open must be true or false');
  req.values = { isOpen };
  next();
};

const quizStart = (req, res, next) => {
  const { roll_number: rollNumber, start_code: startCode } = req.body || {};
  if (typeof rollNumber !== 'string' || !ROLL_NUMBER.test(rollNumber)) {
    throw new HttpError(400, 'Roll number must be exactly 12 digits');
  }
  if (!isFilled(startCode, 20)) throw new HttpError(400, 'Enter the start code');
  req.values = { rollNumber, startCode };
  next();
};

const readToken = (body) => {
  const { token } = body || {};
  if (typeof token !== 'string' || !UUID.test(token)) {
    throw new HttpError(400, 'Start the quiz again');
  }
  return token;
};

const quizToken = (req, res, next) => {
  req.values = { token: readToken(req.body) };
  next();
};

const quizAnswer = (req, res, next) => {
  const token = readToken(req.body);
  const { position, selected } = req.body;
  if (!Number.isInteger(position) || position < 0 || position > 99) {
    throw new HttpError(400, 'Invalid question number');
  }
  if (selected !== null && (!Number.isInteger(selected) || selected < 0 || selected > 3)) {
    throw new HttpError(400, 'Invalid option');
  }
  req.values = { token, position, selected };
  next();
};

const questionIdParam = (req, res, next, value) => {
  if (!UUID.test(value)) return next(new HttpError(404, 'Question not found'));
  next();
};

module.exports = {
  parseQuestion,
  question,
  quizSettings,
  quizStatus,
  quizStart,
  quizToken,
  quizAnswer,
  questionIdParam,
  validate,
  eventIdParam,
  allocationIdParam,
  registration,
  participantRemoval,
};