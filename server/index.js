require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

app.use(cors());
app.use(express.json());

// API routes
app.use('/api/auth',      require('./routes/auth'));
app.use('/api/questions', require('./routes/questions'));
app.use('/api/responses', require('./routes/responses'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/demo',      require('./routes/demo'));

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// In production, serve the React build and let React Router handle all other routes
if (process.env.NODE_ENV === 'production') {
  const dist = path.join(__dirname, '../client/dist');
  app.use(express.static(dist));
  app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
