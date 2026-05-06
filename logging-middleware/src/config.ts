import dotenv from "dotenv";
import { ILoggerConfig } from "./Logger";

dotenv.config();

export const loggerConfig: ILoggerConfig = {
  testServerUrl: process.env.LOG_SERVER_URL || "http://20.207.122.201",
  authToken: process.env.LOG_TOKEN,
  enableConsoleLog: process.env.ENABLE_CONSOLE_LOG !== "false",
  environment:
    (process.env.NODE_ENV as "development" | "production") || "development",
};

export default loggerConfig;
