import { timingSafeEqual } from "node:crypto";

import type { NextFunction, Request, Response } from "express";

import { config } from "../config.js";
import { logger } from "../logger.js";

function safeTokenMatch(actual: string | undefined, expected: string): boolean {
  if (!actual) {
    return false;
  }

  const actualBuffer = Buffer.from(actual, "utf8");
  const expectedBuffer = Buffer.from(expected, "utf8");

  if (actualBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return timingSafeEqual(actualBuffer, expectedBuffer);
}

function parseBearerToken(headerValue: string | undefined): string | undefined {
  if (!headerValue) {
    return undefined;
  }

  const [scheme, token] = headerValue.split(" ");
  if (!token || scheme.toLowerCase() !== "bearer") {
    return undefined;
  }

  return token;
}

export function requireVapiAuthentication(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const configuredSecret = config.VAPI_WEBHOOK_SECRET;
  const configuredBearer = config.VAPI_WEBHOOK_BEARER_TOKEN;

  if (!configuredSecret && !configuredBearer) {
    next();
    return;
  }

  const vapiSecret = req.header("x-vapi-secret");
  if (configuredSecret && safeTokenMatch(vapiSecret, configuredSecret)) {
    next();
    return;
  }

  const bearerToken = parseBearerToken(req.header("authorization"));
  if (configuredBearer && safeTokenMatch(bearerToken, configuredBearer)) {
    next();
    return;
  }

  logger.warn(
    {
      route: req.originalUrl,
      hasVapiSecretHeader: Boolean(vapiSecret),
      hasAuthorizationHeader: Boolean(req.header("authorization"))
    },
    "Rejected Vapi webhook request due to invalid credentials."
  );
  res.status(403).json({ error: "invalid_webhook_credentials" });
}
