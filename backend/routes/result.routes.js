const express = require('express');
const controller = require('../controllers/allocation.controller');
const { lookupLimit } = require('../middleware/limit.middleware');
const { eventIdParam } = require('../middleware/validate.middleware');

const router = express.Router();

router.param('eventId', eventIdParam);

router.get('/results', controller.resultStatus);
router.get('/events/:eventId/teams', lookupLimit, controller.findByEvent);
router.get('/students/:rollNumber/allocations', lookupLimit, controller.findByRollNumber);

module.exports = router;
