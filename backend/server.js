const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const port = 3000;

app.use(cors());
app.use(bodyParser.json());

const fs = require('fs');
const dbPath = './database.json';

// Helper function to read the database
const readDB = () => {
  const data = fs.readFileSync(dbPath);
  return JSON.parse(data);
};

// Helper function to write to the database
const writeDB = (data) => {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
};

// User registration
app.post('/register', (req, res) => {
  const { username, password } = req.body;
  const db = readDB();
  if (db.users.find(user => user.username === username)) {
    return res.status(400).json({ message: 'Username already exists' });
  }
  const newUser = { username, password };
  db.users.push(newUser);
  writeDB(db);
  res.status(201).json({ message: 'User registered successfully' });
});

// User login
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  const db = readDB();
  const user = db.users.find(user => user.username === username && user.password === password);
  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  res.json({ message: 'Login successful' });
});

// Get leaderboard
app.get('/leaderboard', (req, res) => {
  const db = readDB();
  res.json(db.scores);
});

// Add score
app.post('/leaderboard', (req, res) => {
  const { username, score } = req.body;
  const db = readDB();
  db.scores.push({ username, score });
  // Sort scores in descending order
  db.scores.sort((a, b) => b.score - a.score);
  // Keep only top 10 scores
  db.scores = db.scores.slice(0, 10);
  writeDB(db);
  res.status(201).json({ message: 'Score added successfully' });
});


app.listen(port, () => {
  console.log(`Server listening at http://localhost:${port}`);
});
