import { randomUUID } from "node:crypto";

import { Router } from "express";

import { logger } from "../logger.js";
import type { SessionStore } from "../session/store.js";
import type { TranscriptTurn } from "../session/types.js";
import { buildAssistantResponse } from "../vapi/assistant.js";
import { requireVapiAuthentication } from "../vapi/auth.js";
import { buildToolResults, getToolCalls } from "../vapi/tools.js";
import type {
  VapiEndOfCallReportMessage,
  VapiServerEvent,
  VapiServerMessage,
  VapiStatusUpdateMessage,
  VapiToolCallsMessage
} from "../vapi/types.js";

interface VapiRouterDeps {
  store: SessionStore;
}

function recordTurn(store: SessionStore, callId: string, turn: TranscriptTurn): void {
  store.appendTurn(callId, turn);
}

function resolveCallId(message: VapiServerMessage): string {
  return message.call?.id ?? randomUUID();
}

function toUserMessageText(message: VapiServerMessage): string | undefined {
  const candidate = message as { transcript?: string; text?: string };
  return candidate.transcript ?? candidate.text;
}

export function createVapiRouter({ store }: VapiRouterDeps): Router {
  const router = Router();

  router.post(["/webhook", "/vapi/webhook"], requireVapiAuthentication, (req, res) => {
    const payload = req.body as VapiServerEvent;
    const message = payload?.message;

    if (!message || typeof message !== "object" || typeof message.type !== "string") {
      res.status(400).json({ error: "invalid_vapi_payload" });
      return;
    }

    const callId = resolveCallId(message);
    store.getOrCreate({
      callId,
      from: message.customer?.number,
      to: message.phoneNumber?.number
    });

    const inboundUserText = toUserMessageText(message);
    if (inboundUserText) {
      recordTurn(store, callId, {
        role: "caller",
        text: inboundUserText,
        at: new Date().toISOString()
      });
    }

    if (message.type === "assistant-request") {
      logger.info({ callId }, "Handled Vapi assistant-request.");
      res.json(buildAssistantResponse());
      return;
    }

    if (message.type === "tool-calls") {
      const toolCalls = getToolCalls(message as VapiToolCallsMessage);
      const results = buildToolResults(toolCalls);

      logger.info(
        {
          callId,
          toolNames: toolCalls.map((toolCall) => toolCall.name),
          toolCallCount: toolCalls.length
        },
        "Handled Vapi tool-calls."
      );

      res.json({ results });
      return;
    }

    if (message.type === "status-update") {
      const statusMessage = message as VapiStatusUpdateMessage;
      logger.info(
        {
          callId,
          status: statusMessage.status ?? null
        },
        "Received Vapi status-update."
      );
      res.sendStatus(204);
      return;
    }

    if (message.type === "end-of-call-report") {
      const report = message as VapiEndOfCallReportMessage;
      logger.info(
        {
          callId,
          endedReason: report.endedReason ?? null,
          hasTranscript: Boolean(report.artifact?.transcript)
        },
        "Received Vapi end-of-call-report."
      );
      res.sendStatus(204);
      return;
    }

    logger.info(
      {
        callId,
        messageType: message.type
      },
      "Received Vapi event type with no response payload requirement."
    );
    res.sendStatus(204);
  });

  return router;
}
