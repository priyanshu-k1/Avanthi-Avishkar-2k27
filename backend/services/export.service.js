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

const TEAM_COLUMNS = [
  ['Team', 14],
  ['Team members', 36],
  ['Roll number', 20],
  ['Batch', 12],
];

const HEADER_ROW = 4;
const THIN = { style: 'thin', color: { argb: 'FFBFBFBF' } };
const THICK = { style: 'medium', color: { argb: 'FF000000' } };

const addTitle = (sheet, number, value, font) => {
  sheet.mergeCells(number, 1, number, TEAM_COLUMNS.length);
  const cell = sheet.getCell(number, 1);
  cell.value = value;
  cell.font = font;
};

const addHeader = (sheet) => {
  TEAM_COLUMNS.forEach(([header, width], index) => {
    sheet.getColumn(index + 1).width = width;
    const cell = sheet.getCell(HEADER_ROW, index + 1);
    cell.value = header;
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF292929' } };
    cell.alignment = { vertical: 'middle' };
    cell.border = { top: THICK, bottom: THICK, left: THIN, right: THIN };
  });
  sheet.getRow(HEADER_ROW).height = 22;
};

const addTeam = (sheet, { team_number: number, members }) => {
  const first = sheet.rowCount + 1;
  const last = first + members.length - 1;

  members.forEach((member, index) => {
    const row = sheet.getRow(first + index);
    row.values = [`Team ${number}`, member.name, member.roll_number, member.batch];
    row.height = 20;
    for (let column = 1; column <= TEAM_COLUMNS.length; column += 1) {
      const cell = row.getCell(column);
      cell.alignment = { vertical: 'middle', wrapText: true };
      cell.border = {
        top: index === 0 ? THICK : THIN,
        bottom: index === members.length - 1 ? THICK : THIN,
        left: THIN,
        right: THIN,
      };
    }
  });

  if (last > first) sheet.mergeCells(first, 1, last, 1);
  const label = sheet.getCell(first, 1);
  label.font = { bold: true };
  label.alignment = { vertical: 'middle', horizontal: 'center' };
};

const teams = async (eventId) => {
  const run = (await allocations.latestPublished()).find((item) => item.event_id === eventId);
  if (!run) throw new HttpError(404, 'Teams are not published for this event');

  const list = (await allocations.getTeams(run.id)).filter((team) => team.members.length > 0);
  const total = list.reduce((sum, team) => sum + team.members.length, 0);

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(sheetName(workbook, run.events.name), {
    views: [{ state: 'frozen', ySplit: HEADER_ROW }],
    pageSetup: {
      paperSize: 9,
      orientation: 'portrait',
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
      printTitlesRow: `${HEADER_ROW}:${HEADER_ROW}`,
    },
  });

  addTitle(sheet, 1, run.events.name, { bold: true, size: 16 });
  addTitle(sheet, 2, `Teams: ${list.length}, members: ${total}`, { size: 11 });
  addTitle(sheet, 3, `Version ${run.version}, published ${toIndiaTime(run.published_at)} IST`, {
    size: 11,
  });
  addHeader(sheet);
  list.forEach((team) => addTeam(sheet, team));

  return { name: run.events.name, buffer: await workbook.xlsx.writeBuffer() };
};

module.exports = { registrations, teams };