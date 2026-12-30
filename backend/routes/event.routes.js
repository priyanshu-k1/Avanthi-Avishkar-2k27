const express = require('express');
const controller = require('../controllers/event.controller');
const { eventIdParam } = require('../middleware/validate.middleware');

const router = express.Router();

router.param('eventId', eventIdParam);

router.get('/', controller.listOpen);
router.get('/:eventId', controller.getPublic);

module.exports = router;
