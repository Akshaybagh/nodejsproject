const express = require('express');
const { Pool } = require('pg');

const app = express();
const PORT = 8080;

// Middleware to parse JSON bodies
app.use(express.json());
const cors = require('cors');

app.use(cors({
  origin: 'http://localhost:4200', // Allow Angular dev server
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));
// PostgreSQL connection configuration
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'postgres',
  password: 'root',
  port: 5432,
});

// Test the DB connection
pool.connect()
  .then(client => {
    console.log('✅ Connected to PostgreSQL');
    client.release(); // Always release the client back to the pool
  })
  .catch(err => console.error('❌ Connection error:', err.stack));

// Get all employees
app.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT id, fname, email FROM employee');
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching employees:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Add a new employee
app.post('/', async (req, res) => {
  const { fname, email } = req.body;

  if (!fname || !email) {
    return res.status(400).json({ error: 'fname and email are required' });
  }

  try {
    const result = await pool.query(
      'INSERT INTO employee (fname, email) VALUES ($1, $2) RETURNING *',
      [fname, email]
    );
        userEvents.emit('userAdded', result.rows[0]);

    res.status(201).json({ emp: result.rows[0] });
  } catch (err) {
    console.error('Error inserting employee:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Get employee by ID
app.get('/:id', async (req, res) => {
  const { id } = req.params;

  if (!/^\d+$/.test(id)) {
    return res.status(400).json({ error: 'Invalid employee ID' });
  }

  try {
    const result = await pool.query(
      'SELECT id, fname, email FROM employee WHERE id = $1',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error fetching employee:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Update employee
app.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { fname, email } = req.body;

  if (!fname || !email) {
    return res.status(400).json({ error: 'fname and email are required' });
  }

  try {
    const result = await pool.query(
      'UPDATE employee SET fname = $1, email = $2 WHERE id = $3 RETURNING *',
      [fname, email, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    res.json({ emp: result.rows[0] });
  } catch (err) {
    console.error('Error updating employee:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Delete employee
app.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      'DELETE FROM employee WHERE id = $1 RETURNING *',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    res.json({ message: 'Employee deleted', emp: result.rows[0] });
  } catch (err) {
    console.error('Error deleting employee:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
