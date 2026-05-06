import { createLogger, loggerConfig } from "../src/index";

async function runWithEnvToken() {
  console.log("Initializing logger with .env token...\n");

  const logger = createLogger(loggerConfig);

  console.log("Logger Configuration:");
  console.log(`  Server URL: ${loggerConfig.testServerUrl}`);
  console.log(`  Has Auth Token: ${!!loggerConfig.authToken}`);
  console.log(`  Console Logging: ${loggerConfig.enableConsoleLog}`);
  console.log(`  Environment: ${loggerConfig.environment}\n`);

  try {
    await logger.info(
      "backend",
      "main",
      "Logging initialized with .env token",
      {
        timestamp: new Date().toISOString(),
      },
    );

    await logger.debug("backend", "test", "Debug level test", {
      debugData: "This is debug information",
    });

    await logger.warn("backend", "test", "Warning level test", {
      warningData: "This is a warning",
    });

    await logger.error("backend", "test", "Error level test", {
      errorCode: "TEST_ERROR",
      message: "This is an error message",
    });

    console.log("\n✅ All logs sent successfully with .env token!");
  } catch (error) {
    console.error("❌ Error sending logs:", error);
  }
}

if (require.main === module) {
  runWithEnvToken().catch(console.error);
}

export { runWithEnvToken };
