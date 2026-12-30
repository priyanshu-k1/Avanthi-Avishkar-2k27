const allocations = require('../services/allocation.service');
const { HttpError } = require('../utils/http');

const ROLL_NUMBER = /^\d{12}$/;

const generate = async (req, res) =>
  res
    .status(201)
    .json({ allocation: await allocations.generate(req.params.eventId, req.user.id) });

const listByEvent = async (req, res) =>
  res.json({ allocations: await allocations.listByEvent(req.params.eventId) });

const getById = async (req, res) =>
  res.json({ allocation: await allocations.getById(req.params.allocationId) });

const publish = async (req, res) =>
  res.json({ allocation: await allocations.publish(req.params.allocationId, req.user.id) });

const resultStatus = async (req, res) =>
  res.set('Cache-Control', 'no-store').json({ available: await allocations.hasResults() });

const findByRollNumber = async (req, res) => {
  if (!ROLL_NUMBER.test(req.params.rollNumber)) {
    throw new HttpError(400, 'Roll number must be exactly 12 digits');
  }
  res
    .set('Cache-Control', 'no-store')
    .json(await allocations.findByRollNumber(req.params.rollNumber));
};

module.exports = { generate, listByEvent, getById, publish, resultStatus, findByRollNumber };
