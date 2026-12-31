const ExcelJS = require('exceljs');
const supabase = require('../configs/supbase');
const allocations = require('./allocation.service');
const { HttpError, unwrap } = require('../utils/http');

const BATCH_SIZE = 1000;

const fetchAll = async (buildQuery) => {
  const rows = [];
  for (;;) {
    const data = unwrap(await buildQuery().range(rows.length, rows.length + BATCH_SIZE - 1));
    if (data.length === 0) return rows;
    rows.push(...data);
  }
};

const sheetName = (workbook, title) => {
  const base = title.replace(/[\\/?*:[\]']/g, ' ').trim() || 'Event';
  const taken = new Set(workbook.worksheets.map((sheet) => sheet.name.toLowerCase()));
  let name = base.slice(0, 31);
  for (let n = 2; taken.has(name.toLowerCase()) || name.toLowerCase() === 'history'; n += 1) {
    const suffix = ` (${n})`;
    name = `${base.slice(0, 31 - suffix.length)}${suffix}`;
  }
  return name;
};

const addSheet = (workbook, title, columns, rows) => {
  const sheet = workbook.addWorksheet(sheetName(workbook, title), {
    views: [{ state: 'frozen', ySplit: 1 }],
  });
  sheet.columns = columns.map(([header, key, width]) => ({ header, key, width }));
  sheet.addRows(rows);
  sheet.getRow(1).font = { bold: true };
};

const STUDENT_COLUMNS = [
  ['Name', 'name', 32],
  ['Roll number', 'roll_number', 18],
  ['Batch', 'batch', 10],
];

const toIndiaTime = (value) =>
  new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  }).format(new Date(value));

const registrations = async () => {
  const students = await fetchAll(() =>
    supabase
      .from('students')
      .select('name, roll_number, batch, event_registrations!inner(event_id, registered_at)')
      .order('roll_number'),
  );
  if (students.length === 0) throw new HttpError(409, 'There are no registrations to export');

  const events = unwrap(await supabase.from('events').select('id, name').order('name'));
  const workbook = new ExcelJS.Workbook();
  const allStudents = students
    .map((student) => {
      const registered = new Set(student.event_registrations.map((entry) => entry.event_id));
      return {
        ...student,
        events: events
          .filter((event) => registered.has(event.id))
          .map((event) => event.name)
          .join(', '),
      };
    })
    .sort((first, second) => first.batch.localeCompare(second.batch));
  addSheet(workbook, 'All students', [...STUDENT_COLUMNS, ['Event', 'events', 60]], allStudents);

  for (const event of events) {
    const rows = students
      .flatMap((student) =>
        student.event_registrations
          .filter((entry) => entry.event_id === event.id)
          .map((entry) => ({ ...student, registered_at: entry.registered_at })),
      )
      .sort((first, second) => Date.parse(first.registered_at) - Date.parse(second.registered_at))
      .map((row) => ({ ...row, registered_at: toIndiaTime(row.registered_at) }));

    if (rows.length > 0) {
      addSheet(
        workbook,
        event.name,
        [...STUDENT_COLUMNS, ['Registered at (IST)', 'registered_at', 24]],
        rows,
      );
    }
  }

  return workbook.xlsx.writeBuffer();
};

const teams = async () => {
  const runs = await allocations.latestPublished();
  if (runs.length === 0) throw new HttpError(409, 'No teams are published yet');

  const workbook = new ExcelJS.Workbook();
  for (const run of runs.sort((a, b) => a.events.name.localeCompare(b.events.name))) {
    const rows = (await allocations.getTeams(run.id)).flatMap((team) =>
      team.members.map((member) => ({ ...member, team_number: team.team_number })),
    );
    addSheet(workbook, run.events.name, [['Team', 'team_number', 8], ...STUDENT_COLUMNS], rows);
  }

  return workbook.xlsx.writeBuffer();
};

module.exports = { registrations, teams };