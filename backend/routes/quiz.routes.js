const express = require('express');
const controller = require('../controllers/quiz.controller');
const { quizLimit, quizStartLimit } = require('../middleware/limit.middleware');
const { quizStart, quizAnswer, quizToken } = require('../middleware/validate.middleware');

const router = express.Router();

router.use(quizLimit);

router.get('/students/:rollNumber', controller.lookup);
router.post('/start', quizStart, quizStartLimit, controller.start);
router.post('/answer', quizAnswer, controller.answer);
router.post('/tab-switch', quizToken, controller.tabSwitch);

module.exports = router;
