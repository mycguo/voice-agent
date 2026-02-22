import { forwardToApp } from "../../src/vercel/forward-to-app.js";

interface MinimalRequest {
  url?: string;
}

export default function handler(req: MinimalRequest, res: unknown): void {
  forwardToApp("/vapi/webhook", req, res);
}
