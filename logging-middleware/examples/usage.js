"use strict";
/**
 * Example usage of the Logger middleware
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.exampleHandlerError = exampleHandlerError;
exports.exampleDatabaseError = exampleDatabaseError;
exports.exampleConvenienceMethods = exampleConvenienceMethods;
exports.exampleMultipleComponents = exampleMultipleComponents;
exports.setupExpressExample = setupExpressExample;
const Logger_1 = require("../src/Logger");
/**
 * Initialize logger with test server configuration
 */
const logger = (0, Logger_1.createLogger)({
    testServerUrl: "http://20.207.122.201",
    authToken: "your-auth-token-here", // Replace with actual token
    enableConsoleLog: true,
    environment: "development",
});
/**
 * Example 1: Handler error with type mismatch
 */
async function exampleHandlerError() {
    await logger.log("backend", "error", "handler", "received string, expected bool", {
        receivedValue: "true",
        expectedType: "boolean",
        actualType: "string",
    });
}
/**
 * Example 2: Database connection fatal error
 */
async function exampleDatabaseError() {
    await logger.log("backend", "fatal", "db", "Critical database connection failure.", {
        host: "db.example.com",
        port: 5432,
        retries: 3,
    });
}
/**
 * Example 3: Using convenience methods
 */
async function exampleConvenienceMethods() {
    // Debug level
    await logger.debug("backend", "auth", "User authentication started", {
        userId: "user123",
    });
    // Info level
    await logger.info("backend", "api", "Request processed successfully", {
        endpoint: "/api/users",
        duration: "45ms",
    });
    // Warning level
    await logger.warn("backend", "cache", "Cache miss - fetching from database", {
        cacheKey: "user:123",
    });
    // Error level
    await logger.error("backend", "payment", "Payment processing failed", {
        orderId: "order456",
        reason: "Invalid card",
    });
    // Fatal level
    await logger.fatal("backend", "server", "Server startup failed", {
        port: 3000,
        error: "Port already in use",
    });
}
/**
 * Example 4: Logging from different components
 */
async function exampleMultipleComponents() {
    // Handler component
    await logger.info("backend", "userhandler", "User login successful", {
        username: "john@example.com",
        method: "jwt",
    });
    // Database component
    await logger.info("backend", "userdb", "User record fetched", {
        userId: "user123",
        duration: "12ms",
    });
    // API component
    await logger.info("backend", "userapi", "User profile endpoint called", {
        method: "GET",
        path: "/api/users/profile",
    });
}
/**
 * Example 5: Logging with Express middleware
 */
async function setupExpressExample() {
    // This requires express to be installed
    try {
        const express = require("express");
        const { createLoggingMiddleware } = require("../src/middleware");
        const app = express();
        const loggingMiddleware = createLoggingMiddleware(logger);
        // Use the middleware
        app.use(loggingMiddleware);
        // Your routes here
        app.get("/api/test", (req, res) => {
            res.json({ message: "Test endpoint" });
        });
        console.log("Express logging middleware configured");
    }
    catch (error) {
        console.log("Express not installed - skipping example");
    }
}
/**
 * Run all examples
 */
async function runExamples() {
    console.log("========== Logging Middleware Examples ==========\n");
    console.log("Example 1: Handler Error");
    await exampleHandlerError();
    console.log("\nExample 2: Database Fatal Error");
    await exampleDatabaseError();
    console.log("\nExample 3: Convenience Methods");
    await exampleConvenienceMethods();
    console.log("\nExample 4: Multiple Components");
    await exampleMultipleComponents();
    console.log("\nExample 5: Express Middleware Setup");
    await setupExpressExample();
    console.log("\n========== Examples Complete ==========");
}
// Run examples if this file is executed directly
if (require.main === module) {
    runExamples().catch(console.error);
}
//# sourceMappingURL=usage.js.map