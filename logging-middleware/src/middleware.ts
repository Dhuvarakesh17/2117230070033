import { Request, Response, NextFunction } from "express";
import { Logger } from "./Logger";

export const createLoggingMiddleware = (logger: Logger) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const startTime = Date.now();
    const requestId = `${Date.now()}-${Math.random()}`;

    await logger.info("backend", "express", `Incoming ${req.method} request`, {
      requestId,
      path: req.path,
      method: req.method,
      ip: req.ip,
      userAgent: req.get("user-agent"),
    });

    res.on("finish", async () => {
      const duration = Date.now() - startTime;
      const level =
        res.statusCode >= 400
          ? res.statusCode >= 500
            ? "error"
            : "warn"
          : "info";

      await logger.log("backend", level, "express", "HTTP request completed", {
        requestId,
        path: req.path,
        method: req.method,
        statusCode: res.statusCode,
        duration: `${duration}ms`,
      });
    });

    next();
  };
};

export default createLoggingMiddleware;
