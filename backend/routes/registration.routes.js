const express = require('express');
const controller = require('../controllers/registration.controller');
const { registration } = require('../middleware/validate.middleware');

const { registrationLimit } = require('../middleware/limit.middleware');

const router = express.Router();

router.post('/', registrationLimit, registration, controller.create);

module.exports = router;
