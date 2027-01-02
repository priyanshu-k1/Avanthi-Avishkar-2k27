const supabase = require('../configs/supbase');
const { HttpError, unwrap } = require('../utils/http.js');

const PAGE_SIZE = 50;
const COLUMNS = '*, event_registrations(count)';

const REMOVAL_FAILURES = {
  EVENT_NOT_FOUND: [404, 'Event not found'],
  PARTICIPANTS_NOT_FOUND: [409, 'These students are no longer registered for this event'],
};

const toEvent = ({ event_registrations: registrations, ...event }) => {
  const registered = registrations?.[0]?.count ?? 0;
  return {
    ...event,
    registered_count: registered,
    is_full: event.max_participants !== null && registered >= event.max_participants,
  };
};

const found = (event) => {
  if (!event) throw new HttpError(404, 'Event not found');
  return toEvent(event);
};

const listAll = async () => {
  const events = unwrap(await supabase.from('events').select(COLUMNS).order('name'));
  return events.map(toEvent);
};

const listOpen = async () => {
  const events = unwrap(
    await supabase
      .from('events')
      .select(COLUMNS)
      .eq('status', 'active')
      .eq('registration_open', true)
      .or(`registration_deadline.is.null,registration_deadline.gt.${new Date().toISOString()}`)
      .order('name'),
  );
  return events.map(toEvent);
};

const getById = async (id) =>
  found(unwrap(await supabase.from('events').select(COLUMNS).eq('id', id).maybeSingle()));

const getPublic = async (id) => {
  const event = await getById(id);
  if (!['active', 'completed'].includes(event.status)) {
    throw new HttpError(404, 'Event not found');
  }
  return event;
};

const create = async (values) =>
  found(unwrap(await supabase.from('events').insert(values).select(COLUMNS).single()));

const update = async (id, values) =>
  found(
    unwrap(await supabase.from('events').update(values).eq('id', id).select(COLUMNS).maybeSingle()),
  );

const listParticipants = async (id, page) => {
  await getById(id);
  const from = (page - 1) * PAGE_SIZE;
  const { data, error, count } = await supabase
    .from('event_registrations')
    .select('registered_at, students(name, roll_number, batch)', { count: 'exact' })
    .eq('event_id', id)
    .order('registered_at')
    .order('id')
    .range(from, from + PAGE_SIZE - 1);

  if (error && error.code !== 'PGRST103') throw error;

  return {
    participants: (data || []).map(({ students, registered_at }) => ({
      ...students,
      registered_at,
    })),
    total: count ?? 0,
    page,
    page_size: PAGE_SIZE,
  };
};

const removeParticipants = async (id, rollNumbers) => {
  const { data, error } = await supabase.rpc('remove_participants', {
    p_event_id: id,
    p_roll_numbers: rollNumbers,
  });
  if (!error) return data;

  const failure = REMOVAL_FAILURES[error.message];
  if (failure) throw new HttpError(...failure);
  throw error;
};

module.exports = {
  listAll,
  listOpen,
  getById,
  getPublic,
  create,
  update,
  listParticipants,
  removeParticipants,
};