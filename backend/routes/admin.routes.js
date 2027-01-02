const express = require('express');
const controller = require('../controllers/event.controller');
const allocations = require('../controllers/allocation.controller');
const exporter = require('../controllers/export.controller');
const quiz = require('../controllers/quiz.controller');
const requireAdmin = require('../middleware/auth.middleware');
const {
  validate,
  eventIdParam,
  allocationIdParam,
  participantRemoval,
  question,
  quizSettings,
  quizStatus,
  questionIdParam,
} = require('../middleware/validate.middleware');

const router = express.Router();

router.use(requireAdmin);
router.param('eventId', eventIdParam);
router.param('allocationId', allocationIdParam);
router.param('questionId', questionIdParam);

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

router.get('/quiz/:eventId', quiz.getQuiz);
router.put('/quiz/:eventId', quizSettings, quiz.saveSettings);
router.patch('/quiz/:eventId/status', quizStatus, quiz.setOpen);
router.get('/quiz/:eventId/questions', quiz.listQuestions);
router.post('/quiz/:eventId/questions', question, quiz.createQuestion);
router.post(
  '/quiz/:eventId/questions/import',
  express.raw({ type: () => true, limit: '2mb' }),
  quiz.importQuestions,
);
router.put('/quiz/:eventId/questions/:questionId', question, quiz.updateQuestion);
router.delete('/quiz/:eventId/questions/:questionId', quiz.removeQuestion);
router.get('/quiz/:eventId/ranking', quiz.ranking);

module.exports = router;