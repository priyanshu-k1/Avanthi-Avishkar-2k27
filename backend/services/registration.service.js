const supabase = require('../configs/supbase');
const { HttpError } = require('../utils/http');

const FAILURES = {
  NO_EVENTS: [400, 'Select at least one event'],
  EVENT_UNAVAILABLE: [409, 'Registration has closed for a selected event'],
  EVENT_FULL: [409, 'A selected event is full'],
  ALREADY_REGISTERED: [409, 'You are already registered for the selected events'],
  DETAILS_MISMATCH: [
    409,
    'The name or batch does not match your earlier registration. Contact an organiser.',
  ],
};

const register = async ({ name, rollNumber, batch, eventIds }) => {
  const { error } = await supabase.rpc('register_student', {
    p_name: name,
    p_roll_number: rollNumber,
    p_batch: batch,
    p_event_ids: eventIds,
  });
  if (!error) return;

  const failure = FAILURES[error.message];
  if (failure) throw new HttpError(...failure);
  throw error;
};

module.exports = { register };
