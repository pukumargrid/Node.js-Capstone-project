const db = require('./database');

function createUser(username) {
  const trimmedUsername = (username || '').trim();
  if (!trimmedUsername) {
    const error = new Error('Username is required and cannot be empty');
    error.code = 'VALIDATION_ERROR';
    throw error;
  }

  try {
    const stmt = db.prepare('INSERT INTO users (username) VALUES (?)');
    const result = stmt.run(trimmedUsername);
    return {
      id: result.lastInsertRowid,
      username: trimmedUsername
    };
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      const error = new Error('Username already exists');
      error.code = 'DUPLICATE_USERNAME';
      throw error;
    }
    throw err;
  }
}

function getAllUsers() {
  const stmt = db.prepare('SELECT id, username FROM users ORDER BY id');
  return stmt.all();
}

function getUserById(id) {
  const stmt = db.prepare('SELECT id, username FROM users WHERE id = ?');
  return stmt.get(id);
}

module.exports = {
  createUser,
  getAllUsers,
  getUserById
};
