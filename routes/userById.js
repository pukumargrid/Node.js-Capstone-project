const express = require('express');
const router = express.Router({ mergeParams: true });
const usersDb = require('../db/users');
const exercisesDb = require('../db/exercises');

router.post('/exercises', (req, res) => {
  const id = parseInt(req.params._id, 10);
  if (isNaN(id) || id < 1) {
    return res.status(400).json({ error: 'Invalid user ID', message: 'User ID must be a positive integer' });
  }

  const user = usersDb.getUserById(id);
  if (!user) {
    return res.status(404).json({ error: 'User not found', message: `No user found with id ${id}` });
  }

  try {
    const { description, duration, date } = req.body;
    const exercise = exercisesDb.addExercise(id, description, duration, date);
    res.status(201).json(exercise);
  } catch (err) {
    if (err.code === 'VALIDATION_ERROR') {
      return res.status(400).json({ error: 'Validation Error', message: err.message });
    }
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error', message: 'An unexpected error occurred' });
  }
});

router.get('/logs', (req, res) => {
  const id = parseInt(req.params._id, 10);
  if (isNaN(id) || id < 1) {
    return res.status(400).json({ error: 'Invalid user ID', message: 'User ID must be a positive integer' });
  }

  const user = usersDb.getUserById(id);
  if (!user) {
    return res.status(404).json({ error: 'User not found', message: `No user found with id ${id}` });
  }

  try {
    const { from, to, limit } = req.query;
    const { logs, count } = exercisesDb.getExerciseLogs(id, { from, to, limit });
    res.json({ id: user.id, username: user.username, logs, count });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error', message: 'An unexpected error occurred' });
  }
});

module.exports = router;
