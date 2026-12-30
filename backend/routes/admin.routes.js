const express = require('express');
const controller = require('../controllers/event.controller');
const requireAdmin = require('../middleware/auth.middleware');
const { validate, eventIdParam } = require('../middleware/validate.middleware');

const router = express.Router();

router.use(requireAdmin);
router.param('eventId', eventIdParam);

router.get('/me', (req, res) => {
  res.json({ email: req.user.email });
});

router.get('/events', controller.listAll);
router.post('/events', validate({ required: ['name', 'team_size'] }), controller.create);
router.get('/events/:eventId', controller.getById);
router.patch('/events/:eventId', validate(), controller.update);
router.patch(
  '/events/:eventId/status',
  validate({ allowed: ['status', 'registration_open'] }),
  controller.update,
);
router.get('/events/:eventId/participants', controller.listParticipants);

module.exports = router;