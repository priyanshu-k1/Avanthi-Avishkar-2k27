const events = require('../services/event.service');

const listOpen = async (req, res) => res.json({ events: await events.listOpen() });

const getPublic = async (req, res) =>
  res.json({ event: await events.getPublic(req.params.eventId) });

const listAll = async (req, res) => res.json({ events: await events.listAll() });

const getById = async (req, res) => res.json({ event: await events.getById(req.params.eventId) });

const create = async (req, res) =>
  res.status(201).json({ event: await events.create(req.values) });

const update = async (req, res) =>
  res.json({ event: await events.update(req.params.eventId, req.values) });

const listParticipants = async (req, res) => {
  const page = Math.min(Math.max(Number.parseInt(req.query.page, 10) || 1, 1), 100000);
  res.json(await events.listParticipants(req.params.eventId, page));
};

const removeParticipants = async (req, res) =>
  res.json({
    removed: await events.removeParticipants(req.params.eventId, req.values.rollNumbers),
  });

module.exports = {
  listOpen,
  getPublic,
  listAll,
  getById,
  create,
  update,
  listParticipants,
  removeParticipants,
};