require('dotenv').config();
const express = require('express');
const cors = require('cors');

const supabase = require('./configs/supbase');
const adminRoutes = require('./routes/admin.routes');
const eventRoutes = require('./routes/event.routes');
const registrationRoutes = require('./routes/registration.routes');
const resultRoutes = require('./routes/result.routes');

const app = express();
const port = process.env.PORT || 3000;
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',');

app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: '10kb' }));

app.get('/api/health', (req, res) => {
  res.set('Cache-Control', 'no-store').json({ status: 'ok' });
});

app.use('/api/events', eventRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/registrations', registrationRoutes);
app.use('/api', resultRoutes);

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.code === '23505') {
    const message = error.message.includes('events_name_key')
      ? 'An event with this name already exists'
      : 'This change conflicts with existing data. Try again.';
    return res.status(409).json({ error: message });
  }
  if (error.status && error.status < 500) {
    return res.status(error.status).json({ error: error.message });
  }
  console.error(error.message);
  res.status(500).json({ error: 'Something went wrong' });
});

app.listen(port, async () => {
  console.log(`Server is running on port http://localhost:${port}`);
  try {
    const { error } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1 });
    if (error) throw error;
    console.log('Supabase connected successfully');
  } catch (error) {
    console.error('Database connection failed:', error.message);
  }
});