const express = require('express');
const router = express.Router();
const usersDb = require('../db/users');

router.post('/', (req, res) => {
  try {
    const user = usersDb.createUser(req.body.username);
    res.status(201).json(user);
  } catch (err) {
    if (err.code === 'VALIDATION_ERROR') {
      return res.status(400).json({ error: 'Validation Error', message: err.message });
    }
    if (err.code === 'DUPLICATE_USERNAME') {
      return res.status(409).json({ error: 'Duplicate Username', message: err.message });
    }
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error', message: 'An unexpected error occurred' });
  }
});

router.get('/', (req, res) => {
  try {
    const users = usersDb.getAllUsers();
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error', message: 'An unexpected error occurred' });
  }
});

module.exports = router;
