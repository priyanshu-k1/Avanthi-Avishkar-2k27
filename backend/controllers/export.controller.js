const exporter = require('../services/export.service');

const XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

const send = (res, filename, buffer) =>
  res
    .set({
      'Content-Type': XLSX,
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'no-store',
    })
    .send(Buffer.from(buffer));

const registrations = async (req, res) =>
  send(res, 'registrations.xlsx', await exporter.registrations());

const teams = async (req, res) => send(res, 'teams.xlsx', await exporter.teams());

module.exports = { registrations, teams };
