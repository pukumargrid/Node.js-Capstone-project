const db = require('./database');

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidDateFormat(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return false;
  if (!DATE_REGEX.test(dateStr.trim())) return false;
  const date = new Date(dateStr);
  return !isNaN(date.getTime());
}

function addExercise(userId, description, duration, date) {
  const trimmedDescription = (description || '').trim();
  if (!trimmedDescription) {
    const error = new Error('Description is required');
    error.code = 'VALIDATION_ERROR';
    throw error;
  }

  const durationNum = parseInt(duration, 10);
  if (isNaN(durationNum) || durationNum < 1) {
    const error = new Error('Duration must be a positive integer');
    error.code = 'VALIDATION_ERROR';
    throw error;
  }

  let dateStr;
  if (date && date.trim()) {
    if (!isValidDateFormat(date)) {
      const error = new Error('Date must be in YYYY-MM-DD format');
      error.code = 'VALIDATION_ERROR';
      throw error;
    }
    dateStr = date.trim();
  } else {
    dateStr = new Date().toISOString().split('T')[0];
  }

  const stmt = db.prepare(
    'INSERT INTO exercises (user_id, description, duration, date) VALUES (?, ?, ?, ?)'
  );
  const result = stmt.run(userId, trimmedDescription, durationNum, dateStr);

  return {
    userId,
    exerciseId: result.lastInsertRowid,
    duration: durationNum,
    description: trimmedDescription,
    date: dateStr
  };
}

function getExerciseLogs(userId, options = {}) {
  const { from, to, limit } = options;

  let countQuery = 'SELECT COUNT(*) as count FROM exercises WHERE user_id = ?';
  let logsQuery = 'SELECT id, description, duration, date FROM exercises WHERE user_id = ?';
  const params = [userId];
  const countParams = [userId];

  if (from && isValidDateFormat(from)) {
    countQuery += ' AND date >= ?';
    logsQuery += ' AND date >= ?';
    params.push(from.trim());
    countParams.push(from.trim());
  }

  if (to && isValidDateFormat(to)) {
    countQuery += ' AND date <= ?';
    logsQuery += ' AND date <= ?';
    params.push(to.trim());
    countParams.push(to.trim());
  }

  logsQuery += ' ORDER BY date ASC';

  if (limit !== undefined && limit !== null && limit !== '') {
    const limitNum = parseInt(limit, 10);
    if (!isNaN(limitNum) && limitNum > 0) {
      logsQuery += ' LIMIT ?';
      params.push(limitNum);
    }
  }

  const countStmt = db.prepare(countQuery);
  const countResult = countStmt.get(...countParams);
  const totalCount = countResult.count;

  const logsStmt = db.prepare(logsQuery);
  const logs = logsStmt.all(...params);

  return {
    logs: logs.map((row) => ({
      id: row.id,
      description: row.description,
      duration: row.duration,
      date: row.date
    })),
    count: totalCount
  };
}

module.exports = {
  addExercise,
  getExerciseLogs,
  isValidDateFormat
};
