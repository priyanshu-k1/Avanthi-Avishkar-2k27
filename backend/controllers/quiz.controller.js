const quiz = require('../services/quiz.service');
const { HttpError } = require('../utils/http');
const { parseQuestion } = require('../middleware/validate.middleware');

const ROLL_NUMBER = /^\d{12}$/;

const noStore = (res) => res.set('Cache-Control', 'no-store');

const lookup = async (req, res) => {
  if (!ROLL_NUMBER.test(req.params.rollNumber)) {
    throw new HttpError(400, 'Roll number must be exactly 12 digits');
  }
  noStore(res).json(await quiz.lookup(req.params.rollNumber));
};

const start = async (req, res) => noStore(res).json(await quiz.start(req.values));

const answer = async (req, res) => noStore(res).json(await quiz.answer(req.values));

const tabSwitch = async (req, res) => {
  await quiz.recordTabSwitch(req.values);
  res.status(204).end();
};

const getQuiz = async (req, res) => res.json(await quiz.getQuiz(req.params.eventId));

const saveSettings = async (req, res) =>
  res.json({ settings: await quiz.saveSettings(req.params.eventId, req.values) });

const setOpen = async (req, res) =>
  res.json({ settings: await quiz.setOpen(req.params.eventId, req.values.isOpen) });

const listQuestions = async (req, res) =>
  res.json({ questions: await quiz.listQuestions(req.params.eventId) });

const createQuestion = async (req, res) =>
  res.status(201).json({ question: await quiz.createQuestion(req.params.eventId, req.values) });

const updateQuestion = async (req, res) =>
  res.json({
    question: await quiz.updateQuestion(req.params.eventId, req.params.questionId, req.values),
  });

const removeQuestion = async (req, res) => {
  await quiz.removeQuestion(req.params.eventId, req.params.questionId);
  res.status(204).end();
};

const importQuestions = async (req, res) =>
  res.status(201).json(await quiz.importQuestions(req.params.eventId, req.body, parseQuestion));

const ranking = async (req, res) =>
  noStore(res).json({ ranking: await quiz.ranking(req.params.eventId) });

module.exports = {
  lookup,
  start,
  answer,
  tabSwitch,
  getQuiz,
  saveSettings,
  setOpen,
  listQuestions,
  createQuestion,
  updateQuestion,
  removeQuestion,
  importQuestions,
  ranking,
};
