const levels = ['error', 'warn', 'info', 'debug'];

const log = (level, message, meta = {}) => {
  if (!levels.includes(level)) {
    level = 'info';
  }
  const payload = {
    level,
    message,
    ...meta,
    timestamp: new Date().toISOString()
  };
  // eslint-disable-next-line no-console
  console.log(JSON.stringify(payload));
};

module.exports = {
  error: (message, meta) => log('error', message, meta),
  warn: (message, meta) => log('warn', message, meta),
  info: (message, meta) => log('info', message, meta),
  debug: (message, meta) => {
    if (process.env.NODE_ENV !== 'production') {
      log('debug', message, meta);
    }
  }
};
