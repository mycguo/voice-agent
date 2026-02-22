export type TranscriptRole = "caller" | "agent";

export interface TranscriptTurn {
  role: TranscriptRole;
  text: string;
  at: string;
}

export interface CallSession {
  callId: string;
  from?: string;
  to?: string;
  startedAt: string;
  lastUpdatedAt: string;
  turns: TranscriptTurn[];
}
