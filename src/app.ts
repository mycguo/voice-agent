import express, { type NextFunction, type Request, type Response } from "express";

import { httpLogger, logger } from "./logger.js";
import { createVapiRouter } from "./routes/vapi.js";
import { InMemorySessionStore } from "./session/store.js";

const app = express();
const sessionStore = new InMemorySessionStore();

app.set("trust proxy", true);
app.use(httpLogger);
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

app.get("/healthz", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use(createVapiRouter({ store: sessionStore }));

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  logger.error({ err }, "Unhandled server error.");
  res.status(500).json({ error: "internal_server_error" });
});

export default app;
