require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const enquiryRoutes = require('./routes/enquiry.routes');
const adminRoutes = require('./routes/admin.routes');

const app = express();

app.use(cors());
app.use(express.json());

// Serve the static frontend (index.html, css/, js/, admin.html)
app.use(express.static(path.join(__dirname, '..')));

app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.get('/admin', (req, res) => res.redirect('/admin.html'));

app.use('/api', enquiryRoutes);
app.use('/api/admin', adminRoutes);

// Fallback: unknown routes -> homepage
app.use((req, res) => res.status(404).sendFile(path.join(__dirname, '..', 'index.html')));

const PORT = process.env.PORT || 3000;

connectDB().catch((err) => {
  console.error('MongoDB background connection gave up:', err.message);
});

app.listen(PORT, () => {
  console.log(`Shree Krishna Packers server running at http://localhost:${PORT}`);
});
