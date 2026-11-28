// A stand-in for the mysql2 connection. Each test queues the results the
// database should return, in order, and then checks the SQL and parameters
// the route sent. No MySQL server is needed.
function fakeDb() {
  const queue = [];
  const calls = [];
  return {
    calls,
    // Queue a successful result (rows for SELECT, { insertId } for INSERT, ...)
    returns(result) { queue.push({ result }); return this; },
    // Queue a database error
    fails(message = 'db down') { queue.push({ err: new Error(message) }); return this; },
    query(sql, params, cb) {
      if (typeof params === 'function') { cb = params; params = []; }
      calls.push({ sql: sql.replace(/\s+/g, ' ').trim(), params });
      const next = queue.shift();
      if (!next) throw new Error(`Unexpected query: ${sql}`);
      setImmediate(() => cb(next.err || null, next.result));
    },
  };
}

module.exports = { fakeDb };
