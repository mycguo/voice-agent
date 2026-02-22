import app from "../app.js";

interface MinimalRequest {
  url?: string;
}

export function forwardToApp(
  targetPath: string,
  req: MinimalRequest,
  res: unknown
): void {
  const rawUrl = req.url ?? "";
  const queryStart = rawUrl.indexOf("?");
  const query = queryStart >= 0 ? rawUrl.slice(queryStart) : "";
  req.url = `${targetPath}${query}`;

  const handler = app as unknown as (request: unknown, response: unknown) => void;
  handler(req, res);
}
