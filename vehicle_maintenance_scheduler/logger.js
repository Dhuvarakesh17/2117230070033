const fetch = require('node-fetch');

class Logger {
  constructor(config = {}) {
    this.config = {
      testServerUrl: 'http://20.207.122.201',
      enableConsoleLog: true,
      ...config,
    };
    this.logApiEndpoint = '/evaluation-service/logs';
  }

  async log(stack, level, packageName, message, metadata = {}) {
    const entry = {
      stack,
      level,
      package: packageName,
      message,
      timestamp: new Date().toISOString(),
      metadata,
    };

    this._printToConsole(entry);
    await this._sendToServer(entry);
  }

  _printToConsole(entry) {
    if (!this.config.enableConsoleLog) return;

    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] [${entry.stack.toUpperCase()}] [${entry.level.toUpperCase()}] [${entry.package}] ${entry.message}`;

    const levelMap = {
      debug: console.debug,
      info: console.info,
      warn: console.warn,
      error: console.error,
      fatal: (msg, meta) => console.error(`🔴 FATAL: ${msg}`, meta),
    };

    (levelMap[entry.level] || console.log)(logMessage, entry.metadata);
  }

  async _sendToServer(entry) {
    try {
      const headers = {
        'Content-Type': 'application/json',
        ...(this.config.authToken && { Authorization: `Bearer ${this.config.authToken}` }),
      };

      await fetch(`${this.config.testServerUrl}${this.logApiEndpoint}`, {
        method: 'POST',
        headers,
        body: JSON.stringify(entry),
      });
    } catch (error) {
      console.error('Failed to send log:', error.message);
    }
  }

  async info(stack, pkg, message, metadata) {
    await this.log(stack, 'info', pkg, message, metadata);
  }

  async error(stack, pkg, message, metadata) {
    await this.log(stack, 'error', pkg, message, metadata);
  }

  async debug(stack, pkg, message, metadata) {
    await this.log(stack, 'debug', pkg, message, metadata);
  }
}

module.exports = Logger;
