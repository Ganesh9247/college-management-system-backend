const express = require('express');
const cors = require('cors');
const { sequelize, User, Course, Fee } = require('./models');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
app.use(express.json());
app.use(cors());

// Root route for health check
app.get('/', (req, res) => {
  res.send('College Management System backend is running!');
});

// Register
app.post('/register', async (req, res) => {
  const { username, password } = req.body;
  const hash = await bcrypt.hash(password, 10);
  try {
    const user = await User.create({ username, password: hash });
    res.json({ id: user.id });
  } catch (err) {
    console.error("Registration error:", err);
    res.status(400).json({ error: 'Registration failed', details: err.message });
  }
});

// Login
app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const user = await User.findOne({ where: { username } });
    if (user && await bcrypt.compare(password, user.password)) {
      const token = jwt.sign({ id: user.id }, 'SECRET', { expiresIn: '1h' });
      res.json({ token });
    } else {
      res.status(401).json({ error: 'Invalid credentials' });
    }
  } catch (err) {
    res.status(500).json({ error: 'Login failed', details: err.message });
  }
});

// Auth middleware (improved)
function auth(req, res, next) {
  const token = req.headers.authorization;
  if (!token) return res.sendStatus(403); // Block if no token
  try {
    jwt.verify(token, 'SECRET');
    next();
  } catch {
    res.sendStatus(403); // Block if token invalid/expired
  }
}

// Courses endpoints
app.get('/courses', auth, async (req, res) => {
  try {
    const courses = await Course.findAll();
    res.json(courses);
  } catch (error) {
    res.status(500).json({ error: 'Could not fetch courses', details: error.message });
  }
});
app.post('/courses', auth, async (req, res) => {
  try {
    const { name, particulars } = req.body;
    await Course.create({ name, particulars });
    res.status(201).json({ message: 'Course added' });
  } catch (error) {
    console.error("Course add error:", error);
    res.status(500).json({ error: 'Failed to add course', details: error.message });
  }
});
app.put('/courses/:id', auth, async (req, res) => {
  try {
    await Course.update(req.body, { where: { id: req.params.id } });
    res.json({ message: 'Course updated' });
  } catch (error) {
    console.error("Course update error:", error);
    res.status(500).json({ error: 'Failed to update course', details: error.message });
  }
});
app.delete('/courses/:id', auth, async (req, res) => {
  try {
    await Course.destroy({ where: { id: req.params.id } });
    res.json({ message: 'Course deleted' });
  } catch (error) {
    console.error("Course delete error:", error);
    res.status(500).json({ error: 'Failed to delete course', details: error.message });
  }
});

// Fees endpoints
app.get('/fees', auth, async (req, res) => {
  try {
    const fees = await Fee.findAll();
    res.json(fees);
  } catch (error) {
    res.status(500).json({ error: 'Could not fetch fees', details: error.message });
  }
});
app.post('/fees', auth, async (req, res) => {
  try {
    const { paid, due, userId } = req.body;
    await Fee.create({ paid: Number(paid), due: Number(due), userId: Number(userId) });
    res.status(201).json({ message: 'Fee details added' });
  } catch (error) {
    console.error("Fee add error:", error);
    res.status(500).json({ error: 'Failed to add fee', details: error.message });
  }
});
app.put('/fees/:id', auth, async (req, res) => {
  try {
    await Fee.update(req.body, { where: { id: req.params.id } });
    res.json({ message: 'Fee updated' });
  } catch (error) {
    console.error("Fee update error:", error);
    res.status(500).json({ error: 'Failed to update fee', details: error.message });
  }
});
app.delete('/fees/:id', auth, async (req, res) => {
  try {
    await Fee.destroy({ where: { id: req.params.id } });
    res.json({ message: 'Fee deleted' });
  } catch (error) {
    console.error("Fee delete error:", error);
    res.status(500).json({ error: 'Failed to delete fee', details: error.message });
  }
});

// --- Only this block is changed, rest of your code is untouched ---
async function startServerWithRetry(retries = 10, interval = 3000) {
  for (let i = 0; i < retries; i++) {
    try {
      await sequelize.sync();
      app.listen(3001, '0.0.0.0', () => console.log("Backend running on http://localhost:3001"));
      return;
    } catch (err) {
      console.error(`Sequelize sync failed (attempt ${i + 1}/${retries}):`, err.message);
      await new Promise(res => setTimeout(res, interval));
    }
  }
  console.error("Could not start server after several retries.");
}

startServerWithRetry();
// --- End change ---
