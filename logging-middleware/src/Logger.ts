
export enum LogLevel {
  DEBUG = "debug",
  INFO = "info",
  WARN = "warn",
  ERROR = "error",
  FATAL = "fatal",
}

export enum LogStack {
  BACKEND = "backend",
  FRONTEND = "frontend",
}

export interface ILogEntry {
  stack: LogStack | string;
  level: LogLevel | string;
  package: string;
  message: string;
  timestamp?: string;
  metadata?: Record<string, unknown>;
}

export interface ILoggerConfig {
  testServerUrl: string;
  authToken?: string;
  enableConsoleLog?: boolean;
  environment?: "development" | "production";
}

export class Logger {
  private config: ILoggerConfig;
  private readonly logApiEndpoint = "/evaluation-service/logs";

  constructor(config: ILoggerConfig) {
    this.config = {
      enableConsoleLog: true,
      environment: "development",
      ...config,
    };
  }

  private validateLogEntry(entry: ILogEntry): void {
    if (!Object.values(LogStack).includes(entry.stack as LogStack)) {
      throw new Error(
        `Invalid stack: "${entry.stack}". Must be one of: ${Object.values(LogStack).join(", ")}`,
      );
    }

    if (!Object.values(LogLevel).includes(entry.level as LogLevel)) {
      throw new Error(
        `Invalid level: "${entry.level}". Must be one of: ${Object.values(LogLevel).join(", ")}`,
      );
    }

    if (entry.stack !== entry.stack.toLowerCase()) {
      throw new Error(`Stack field must be lowercase: "${entry.stack}"`);
    }

    if (entry.level !== entry.level.toLowerCase()) {
      throw new Error(`Level field must be lowercase: "${entry.level}"`);
    }

    if (entry.package !== entry.package.toLowerCase()) {
      throw new Error(`Package field must be lowercase: "${entry.package}"`);
    }

    if (!entry.message || entry.message.trim().length === 0) {
      throw new Error("Message cannot be empty");
    }
  }

  private async sendLogToServer(entry: ILogEntry): Promise<void> {
    try {
      const payload = {
        stack: entry.stack,
        level: entry.level,
        package: entry.package,
        message: entry.message,
        timestamp: entry.timestamp || new Date().toISOString(),
        ...(entry.metadata && { metadata: entry.metadata }),
      };

      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };

      if (this.config.authToken) {
        headers["Authorization"] = `Bearer ${this.config.authToken}`;
      }

      const response = await fetch(
        `${this.config.testServerUrl}${this.logApiEndpoint}`,
        {
          method: "POST",
          headers,
          body: JSON.stringify(payload),
        },
      );

      if (!response.ok) {
        console.error(
          `Log server returned status ${response.status}: ${response.statusText}`,
        );
      }
    } catch (error) {
      console.error("Failed to send log to server:", error);
    }
  }

  private printToConsole(entry: ILogEntry): void {
    if (!this.config.enableConsoleLog) {
      return;
    }

    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] [${entry.stack.toUpperCase()}] [${entry.level.toUpperCase()}] [${entry.package}] ${entry.message}`;

    switch (entry.level) {
      case LogLevel.DEBUG:
        console.debug(logMessage, entry.metadata || "");
        break;
      case LogLevel.INFO:
        console.info(logMessage, entry.metadata || "");
        break;
      case LogLevel.WARN:
        console.warn(logMessage, entry.metadata || "");
        break;
      case LogLevel.ERROR:
        console.error(logMessage, entry.metadata || "");
        break;
      case LogLevel.FATAL:
        console.error("🔴 FATAL:", logMessage, entry.metadata || "");
        break;
      default:
        console.log(logMessage, entry.metadata || "");
    }
  }

  async log(
    stack: string,
    level: string,
    packageName: string,
    message: string,
    metadata?: Record<string, unknown>
  ): Promise<void> {
    const entry: ILogEntry = {
      stack,
      level,
      package: packageName,
      message,
      timestamp: new Date().toISOString(),
      metadata,
    };

    try {
      this.validateLogEntry(entry);
      this.printToConsole(entry);
      await this.sendLogToServer(entry);
    } catch (error) {
      console.error("Logging error:", error);
    }
  }

  async debug(
    stack: string,
    packageName: string,
    message: string,
    metadata?: Record<string, unknown>
  ): Promise<void> {
    await this.log(stack, LogLevel.DEBUG, packageName, message, metadata);
  }

  async info(
    stack: string,
    packageName: string,
    message: string,
    metadata?: Record<string, unknown>
  ): Promise<void> {
    await this.log(stack, LogLevel.INFO, packageName, message, metadata);
  }

  async warn(
    stack: string,
    packageName: string,
    message: string,
    metadata?: Record<string, unknown>
  ): Promise<void> {
    await this.log(stack, LogLevel.WARN, packageName, message, metadata);
  }

  async error(
    stack: string,
    packageName: string,
    message: string,
    metadata?: Record<string, unknown>
  ): Promise<void> {
    await this.log(stack, LogLevel.ERROR, packageName, message, metadata);
  }

  async fatal(
    stack: string,
    packageName: string,
    message: string,
    metadata?: Record<string, unknown>
  ): Promise<void> {
    await this.log(stack, LogLevel.FATAL, packageName, message, metadata);
  }
}
export const createLogger = (config: ILoggerConfig): Logger => {
  return new Logger(config);
};

export default Logger;
