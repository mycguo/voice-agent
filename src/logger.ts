import pino from "pino";
import type { Request, Response } from "express";
import { pinoHttp } from "pino-http";

import { config } from "./config.js";

export const logger = pino({
  level: config.LOG_LEVEL
});

export const httpLogger = pinoHttp<Request, Response>({
  logger,
  customLogLevel(_req, res, err?: Error) {
    if (err || res.statusCode >= 500) {
      return "error";
    }
    if (res.statusCode >= 400) {
      return "warn";
    }
    return "info";
  }
});
