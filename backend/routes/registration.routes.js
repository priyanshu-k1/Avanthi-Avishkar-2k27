const express = require('express');
const controller = require('../controllers/registration.controller');
const { registration } = require('../middleware/validate.middleware');

const router = express.Router();

router.post('/', registration, controller.create);

module.exports = router;
