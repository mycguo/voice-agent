import type { CallSession, TranscriptTurn } from "./types.js";

export interface SessionStore {
  get(callId: string): CallSession | undefined;
  upsert(session: CallSession): void;
  getOrCreate(params: { callId: string; from?: string; to?: string }): CallSession;
  appendTurn(callId: string, turn: TranscriptTurn): CallSession | undefined;
}

export class InMemorySessionStore implements SessionStore {
  private readonly sessions = new Map<string, CallSession>();

  get(callId: string): CallSession | undefined {
    return this.sessions.get(callId);
  }

  upsert(session: CallSession): void {
    this.sessions.set(session.callId, session);
  }

  getOrCreate(params: { callId: string; from?: string; to?: string }): CallSession {
    const existing = this.sessions.get(params.callId);
    if (existing) {
      if (params.from) {
        existing.from = params.from;
      }
      if (params.to) {
        existing.to = params.to;
      }
      existing.lastUpdatedAt = new Date().toISOString();
      this.sessions.set(params.callId, existing);
      return existing;
    }

    const now = new Date().toISOString();
    const created: CallSession = {
      callId: params.callId,
      from: params.from,
      to: params.to,
      startedAt: now,
      lastUpdatedAt: now,
      turns: []
    };
    this.sessions.set(params.callId, created);
    return created;
  }

  appendTurn(callId: string, turn: TranscriptTurn): CallSession | undefined {
    const session = this.sessions.get(callId);
    if (!session) {
      return undefined;
    }

    session.turns.push(turn);
    session.lastUpdatedAt = new Date().toISOString();
    this.sessions.set(callId, session);
    return session;
  }
}
