const express = require('express');
const controller = require('../controllers/event.controller');
const allocations = require('../controllers/allocation.controller');
const exporter = require('../controllers/export.controller');
const requireAdmin = require('../middleware/auth.middleware');
const {
  validate,
  eventIdParam,
  allocationIdParam,
  participantRemoval,
} = require('../middleware/validate.middleware');

const router = express.Router();

router.use(requireAdmin);
router.param('eventId', eventIdParam);
router.param('allocationId', allocationIdParam);

router.get('/me', (req, res) => {
  res.json({ email: req.user.email });
});

router.get('/exports/registrations', exporter.registrations);
router.get('/exports/teams/:eventId', exporter.teams);
router.get('/events', controller.listAll);
router.post('/events', validate({ required: ['name', 'team_size'] }), controller.create);
router.get('/events/:eventId', controller.getById);
router.patch('/events/:eventId', validate(), controller.update);
router.patch('/events/:eventId/status',validate({ allowed: ['status', 'registration_open'] }),controller.update,);
router.get('/events/:eventId/participants', controller.listParticipants);
router.post('/events/:eventId/participants/remove',participantRemoval,controller.removeParticipants,);
router.post('/events/:eventId/allocations', allocations.generate);
router.get('/events/:eventId/allocations', allocations.listByEvent);
router.get('/allocations/:allocationId', allocations.getById);
router.post('/allocations/:allocationId/publish', allocations.publish);

module.exports = router;