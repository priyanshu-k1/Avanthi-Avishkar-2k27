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

const teams = async (req, res) => {
  const { name, buffer } = await exporter.teams(req.params.eventId);
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'event';
  send(res, `${slug}-teams.xlsx`, buffer);
};

module.exports = { registrations, teams };