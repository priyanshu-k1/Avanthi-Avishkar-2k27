const supabase = require('../configs/supbase');
const { HttpError, unwrap } = require('../utils/http');

const FAILURES = {
  EVENT_NOT_FOUND: [404, 'Event not found'],
  EVENT_NOT_ALLOWED: [409, 'Teams can only be managed for active or completed events'],
  REGISTRATION_OPEN: [409, 'Close registration before generating teams'],
  NO_PARTICIPANTS: [409, 'There are no registrations to allocate'],
  QUIZ_OPEN: [409, 'Close the quiz before generating teams'],
  ALLOCATION_NOT_FOUND: [404, 'Allocation not found'],
  ALREADY_PUBLISHED: [409, 'This version is already published'],
  NOT_LATEST: [409, 'Only the newest version can be published'],
  DRAFT_OUTDATED: [409, 'Registrations changed after this draft. Generate a new one.'],
};

const DETAIL_COLUMNS = `id, event_id, version, status, created_at, published_at,
  teams(team_number, team_members(students(name, roll_number, batch)))`;

const callFunction = async (name, args) => {
  const { data, error } = await supabase.rpc(name, args);
  if (!error) return data;

  const failure = FAILURES[error.message];
  if (failure) throw new HttpError(...failure);
  throw error;
};

const byName = (first, second) => first.name.localeCompare(second.name);

const toTeam = ({ team_number: number, team_members: members }) => ({
  team_number: number,
  members: members.map(({ students }) => students).sort(byName),
});

const toTeams = (teams) =>
  teams.map(toTeam).sort((first, second) => first.team_number - second.team_number);

const getById = async (id) => {
  const run = unwrap(
    await supabase.from('allocation_runs').select(DETAIL_COLUMNS).eq('id', id).maybeSingle(),
  );
  if (!run) throw new HttpError(404, 'Allocation not found');

  const teams = toTeams(run.teams);
  return {
    ...run,
    teams,
    team_count: teams.length,
    participant_count: teams.reduce((total, team) => total + team.members.length, 0),
  };
};

const getEmails = async (ids) => {
  const entries = await Promise.all(
    [...new Set(ids.filter(Boolean))].map(async (id) => {
      const { data } = await supabase.auth.admin.getUserById(id);
      return [id, data?.user?.email ?? null];
    }),
  );
  return new Map(entries);
};

const listByEvent = async (eventId) => {
  const event = unwrap(await supabase.from('events').select('id').eq('id', eventId).maybeSingle());
  if (!event) throw new HttpError(404, 'Event not found');

  const runs = unwrap(
    await supabase
      .from('allocation_runs')
      .select(
        'id, version, status, created_by, created_at, published_at, teams(team_members(count))',
      )
      .eq('event_id', eventId)
      .order('version', { ascending: false }),
  );
  const emails = await getEmails(runs.map((run) => run.created_by));

  return runs.map(({ teams, created_by: createdBy, ...run }) => ({
    ...run,
    generated_by: emails.get(createdBy) ?? null,
    team_count: teams.length,
    participant_count: teams.reduce(
      (total, team) => total + (team.team_members[0]?.count ?? 0),
      0,
    ),
  }));
};

const generate = async (eventId, adminId) =>
  getById(await callFunction('generate_allocation', { p_event_id: eventId, p_admin_id: adminId }));

const publish = async (id, adminId) =>
  getById(await callFunction('publish_allocation', { p_allocation_id: id, p_admin_id: adminId }));

const latestPublished = async () => {
  const runs = unwrap(
    await supabase
      .from('allocation_runs')
      .select('id, event_id, version, published_at, events!inner(name, status)')
      .eq('status', 'published')
      .in('events.status', ['active', 'completed'])
      .order('version', { ascending: false }),
  );
  const latest = new Map();
  for (const run of runs) {
    if (!latest.has(run.event_id)) latest.set(run.event_id, run);
  }
  return [...latest.values()];
};

const publishedEvents = async () =>
  (await latestPublished())
    .map((run) => ({
      event_id: run.event_id,
      event_name: run.events.name,
      published_at: run.published_at,
    }))
    .sort((first, second) => first.event_name.localeCompare(second.event_name));

const getTeams = async (runId) => {
  const rows = [];
  for (;;) {
    const data = unwrap(
      await supabase
        .from('teams')
        .select('team_number, team_members(students(name, roll_number, batch))')
        .eq('allocation_run_id', runId)
        .order('team_number')
        .range(rows.length, rows.length + 999),
    );
    if (data.length === 0) return toTeams(rows);
    rows.push(...data);
  }
};

const findByEvent = async (eventId) => {
  const run = (await latestPublished()).find((item) => item.event_id === eventId);
  if (!run) throw new HttpError(404, 'Results not published yet');

  return {
    event: { event_id: eventId, event_name: run.events.name, published_at: run.published_at },
    teams: await getTeams(run.id),
  };
};

const findByRollNumber = async (rollNumber) => {
  const student = unwrap(
    await supabase
      .from('students')
      .select('id, name, roll_number, batch')
      .eq('roll_number', rollNumber)
      .maybeSingle(),
  );
  if (!student) throw new HttpError(404, 'No registration found');

  const { id, ...details } = student;
  const runs = await latestPublished();
  if (runs.length === 0) return { student: details, results: [] };

  const memberships = unwrap(
    await supabase
      .from('team_members')
      .select(
        'allocation_run_id, teams(team_number, team_members(students(name, roll_number, batch)))',
      )
      .eq('student_id', id)
      .in(
        'allocation_run_id',
        runs.map((run) => run.id),
      ),
  );
  const teams = new Map(memberships.map((row) => [row.allocation_run_id, row.teams]));

  return {
    student: details,
    results: runs
      .filter((run) => teams.has(run.id))
      .map((run) => ({
        event_id: run.event_id,
        event_name: run.events.name,
        published_at: run.published_at,
        ...toTeam(teams.get(run.id)),
      }))
      .sort((first, second) => first.event_name.localeCompare(second.event_name)),
  };
};

module.exports = {
  getById,
  listByEvent,
  generate,
  publish,
  latestPublished,
  publishedEvents,
  getTeams,
  findByEvent,
  findByRollNumber,
};
