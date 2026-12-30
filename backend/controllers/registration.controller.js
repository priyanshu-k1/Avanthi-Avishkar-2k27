const registrations = require('../services/registration.service');

const create = async (req, res) => {
  await registrations.register(req.values);
  res.status(201).json({ registered: true });
};

module.exports = { create };
