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

module.exports = {
  validate,
  eventIdParam,
  allocationIdParam,
  registration,
  participantRemoval,
};