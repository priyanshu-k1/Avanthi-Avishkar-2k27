const supabase = require('../configs/supbase');
const { HttpError, unwrap } = require('../utils/http');

const FAILURES = {
  QUIZ_NOT_OPEN: [409, 'The quiz is not open right now'],
  WRONG_CODE: [403, 'Wrong start code'],
  NOT_REGISTERED: [404, 'This roll number is not registered for the quiz'],
  NOT_ENOUGH_QUESTIONS: [409, 'The quiz is not ready yet. Tell an organiser.'],
  SESSION_EXPIRED: [409, 'This quiz was opened on another device. Start again to continue here.'],
};

const SETTING_COLUMNS = `event_id, start_code, is_open, question_count, seconds_per_question,
  duration_minutes, winner_count`;
const QUESTION_COLUMNS = 'id, question, code, options, correct_option';
const ANSWERS = ['A', 'B', 'C', 'D'];
const MAX_ROWS = 500;

const callFunction = async (name, args) => {
  const { data, error } = await supabase.rpc(name, args);
  if (!error) return data;

  const failure = FAILURES[error.message];
  if (failure) throw new HttpError(...failure);
  throw error;
};

const findSettings = async (eventId) =>
  unwrap(
    await supabase
      .from('quiz_settings')
      .select(SETTING_COLUMNS)
      .eq('event_id', eventId)
      .maybeSingle(),
  );

const assertClosed = async (eventId) => {
  const settings = await findSettings(eventId);
  if (settings?.is_open) throw new HttpError(409, 'Close the quiz before making changes');
};

const assertEvent = async (eventId) => {
  const event = unwrap(await supabase.from('events').select('id').eq('id', eventId).maybeSingle());
  if (!event) throw new HttpError(404, 'Event not found');
};

const countQuestions = async (eventId) => {
  const { count, error } = await supabase
    .from('quiz_questions')
    .select('id', { count: 'exact', head: true })
    .eq('event_id', eventId)
    .eq('is_active', true);
  if (error) throw error;
  return count;
};

const lookup = async (rollNumber) => {
  const settings = unwrap(
    await supabase.from('quiz_settings').select(SETTING_COLUMNS).eq('is_open', true).maybeSingle(),
  );
  if (!settings) throw new HttpError(...FAILURES.QUIZ_NOT_OPEN);

  const student = unwrap(
    await supabase
      .from('students')
      .select('id, name, roll_number, batch, event_registrations!inner(event_id)')
      .eq('roll_number', rollNumber)
      .eq('event_registrations.event_id', settings.event_id)
      .maybeSingle(),
  );
  if (!student) throw new HttpError(...FAILURES.NOT_REGISTERED);

  const attempt = unwrap(
    await supabase
      .from('quiz_attempts')
      .select('started_at, finished_at')
      .eq('event_id', settings.event_id)
      .eq('student_id', student.id)
      .maybeSingle(),
  );

  let status = 'ready';
  if (attempt) {
    const deadline = Date.parse(attempt.started_at) + settings.duration_minutes * 60 * 1000;
    status = attempt.finished_at || Date.now() >= deadline ? 'finished' : 'in_progress';
  }

  return {
    student: { name: student.name, roll_number: student.roll_number, batch: student.batch },
    status,
    quiz: {
      question_count: settings.question_count,
      seconds_per_question: settings.seconds_per_question,
      duration_minutes: settings.duration_minutes,
    },
  };
};

const start = ({ rollNumber, startCode }) =>
  callFunction('quiz_start', { p_roll_number: rollNumber, p_start_code: startCode });

const answer = ({ token, position, selected }) =>
  callFunction('quiz_answer', { p_token: token, p_position: position, p_selected: selected });

const recordTabSwitch = ({ token }) => callFunction('quiz_tab_switch', { p_token: token });

const getQuiz = async (eventId) => {
  await assertEvent(eventId);
  return {
    settings: await findSettings(eventId),
    available_questions: await countQuestions(eventId),
  };
};

const saveSettings = async (eventId, values) => {
  await assertEvent(eventId);
  await assertClosed(eventId);
  return unwrap(
    await supabase
      .from('quiz_settings')
      .upsert({ event_id: eventId, ...values })
      .select(SETTING_COLUMNS)
      .single(),
  );
};

const setOpen = async (eventId, isOpen) => {
  const settings = await findSettings(eventId);
  if (!settings) throw new HttpError(409, 'Save the quiz settings first');

  if (isOpen && (await countQuestions(eventId)) < settings.question_count) {
    throw new HttpError(409, `Add at least ${settings.question_count} questions first`);
  }

  const { data, error } = await supabase
    .from('quiz_settings')
    .update({ is_open: isOpen })
    .eq('event_id', eventId)
    .select(SETTING_COLUMNS)
    .single();
  if (error?.code === '23505') throw new HttpError(409, 'Another quiz is already open');
  if (error) throw error;
  return data;
};

const listQuestions = async (eventId) =>
  unwrap(
    await supabase
      .from('quiz_questions')
      .select(QUESTION_COLUMNS)
      .eq('event_id', eventId)
      .eq('is_active', true)
      .order('created_at')
      .order('id'),
  );

const createQuestion = async (eventId, values) => {
  await assertEvent(eventId);
  await assertClosed(eventId);
  return unwrap(
    await supabase
      .from('quiz_questions')
      .insert({ event_id: eventId, ...values })
      .select(QUESTION_COLUMNS)
      .single(),
  );
};

const changeQuestion = async (eventId, questionId, changes) => {
  await assertClosed(eventId);
  const question = unwrap(
    await supabase
      .from('quiz_questions')
      .update(changes)
      .eq('id', questionId)
      .eq('event_id', eventId)
      .eq('is_active', true)
      .select(QUESTION_COLUMNS)
      .maybeSingle(),
  );
  if (!question) throw new HttpError(404, 'Question not found');
  return question;
};

const updateQuestion = (eventId, questionId, values) =>
  changeQuestion(eventId, questionId, values);

const removeQuestion = (eventId, questionId) =>
  changeQuestion(eventId, questionId, { is_active: false });

const readList = (body) => {
  let list = body;
  if (Buffer.isBuffer(body)) {
    try {
      list = JSON.parse(body.toString('utf8').replace(/^\uFEFF/, ''));
    } catch {
      throw new HttpError(400, 'The file is not valid JSON');
    }
  }
  if (!Array.isArray(list) || list.length === 0) {
    throw new HttpError(400, 'The file must contain a list of questions');
  }
  if (list.length > MAX_ROWS) throw new HttpError(400, `Import up to ${MAX_ROWS} questions at once`);
  return list;
};

const toValues = (item) => ({
  question: item?.question,
  code: item?.code,
  options: item?.options,
  correct_option: ANSWERS.indexOf(String(item?.answer).trim().toUpperCase()),
});

const keyOf = ({ question, code }) => JSON.stringify([question.trim(), (code ?? '').trimEnd()]);

const importQuestions = async (eventId, body, parseQuestion) => {
  await assertEvent(eventId);
  await assertClosed(eventId);

  const known = new Set((await listQuestions(eventId)).map(keyOf));
  const fresh = [];
  let skipped = 0;

  for (const [index, item] of readList(body).entries()) {
    let values;
    try {
      values = parseQuestion(toValues(item));
    } catch (error) {
      throw new HttpError(400, `Question ${index + 1}: ${error.message}`);
    }

    const key = keyOf(values);
    if (known.has(key)) {
      skipped += 1;
    } else {
      known.add(key);
      fresh.push({ event_id: eventId, ...values });
    }
  }

  if (fresh.length > 0) unwrap(await supabase.from('quiz_questions').insert(fresh));
  return { added: fresh.length, skipped };
};

const ranking = (eventId) => callFunction('quiz_ranking', { p_event_id: eventId });

module.exports = {
  lookup,
  start,
  answer,
  recordTabSwitch,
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
