const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const bodyParser = require('body-parser');
const db = require('./db');

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const UPLOAD_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random()*1e9);
    cb(null, unique + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// --- Jobs ---
// Create job
app.post('/jobs', (req, res) => {
  const { title, description } = req.body;
  if (!title) return res.status(400).json({ error: 'title required' });
  db.run(`INSERT INTO jobs (title, description) VALUES (?, ?)`, [title, description||''], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    db.get('SELECT * FROM jobs WHERE id = ?', [this.lastID], (e,row) => {
      res.json(row);
    });
  });
});

// Get jobs
app.get('/jobs', (req, res) => {
  db.all(`SELECT * FROM jobs ORDER BY created_at DESC`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// --- Applications ---
// Apply with CV upload
app.post('/applications', upload.single('cv'), (req, res) => {
  const { job_id, name, email, phone } = req.body;
  if (!job_id || !name || !email) {
    return res.status(400).json({ error: 'job_id, name and email are required' });
  }
  const cv_filename = req.file ? req.file.filename : null;
  db.run(`INSERT INTO applications (job_id, name, email, phone, cv_filename) VALUES (?,?,?,?,?)`,
    [job_id, name, email, phone||'', cv_filename],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      db.get('SELECT * FROM applications WHERE id = ?', [this.lastID], (e,row) => res.json(row));
    });
});

// Get all applications (optionally filter by job_id)
app.get('/applications', (req, res) => {
  const jobId = req.query.job_id;
  const sql = jobId ? 
    'SELECT * FROM applications WHERE job_id = ? ORDER BY created_at DESC' :
    'SELECT * FROM applications ORDER BY created_at DESC';
  const params = jobId ? [jobId] : [];
  db.all(sql, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Update application status (Reviewed, Shortlisted, Rejected)
app.patch('/applications/:id/status', (req, res) => {
  const id = req.params.id;
  const { status } = req.body;
  const allowed = ['Applied', 'Reviewed', 'Shortlisted', 'Rejected'];
  if (!allowed.includes(status)) return res.status(400).json({ error: 'invalid status' });
  db.run('UPDATE applications SET status = ? WHERE id = ?', [status, id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    db.get('SELECT * FROM applications WHERE id = ?', [id], (e,row) => res.json(row));
  });
});

// Get single application
app.get('/applications/:id', (req, res) => {
  const id = req.params.id;
  db.get('SELECT * FROM applications WHERE id = ?', [id], (err,row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'not found' });
    res.json(row);
  });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, ()=> console.log('Backend running on port '+PORT));
