import { config } from "../config.js";
import type {
  VapiToolCall,
  VapiToolCallsMessage,
  VapiToolResult,
  VapiToolWithToolCall
} from "./types.js";

function asObject(value: unknown): Record<string, unknown> | undefined {
  if (!value) {
    return undefined;
  }

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value) as unknown;
      if (parsed && typeof parsed === "object") {
        return parsed as Record<string, unknown>;
      }
      return undefined;
    } catch {
      return undefined;
    }
  }

  if (typeof value === "object") {
    return value as Record<string, unknown>;
  }

  return undefined;
}

function resolveTeam(parameters: unknown): "support" | "billing" | "sales" {
  const parsed = asObject(parameters);
  const team = parsed?.team;
  if (team === "billing" || team === "sales" || team === "support") {
    return team;
  }
  return "support";
}

function normalizeToolCall(item: VapiToolWithToolCall): VapiToolCall {
  if (item.toolCall?.name) {
    return item.toolCall;
  }

  return {
    id: item.toolCall?.id ?? "",
    name: item.name,
    parameters: item.toolCall?.parameters
  };
}

export function getToolCalls(message: VapiToolCallsMessage): VapiToolCall[] {
  if (Array.isArray(message.toolCallList) && message.toolCallList.length > 0) {
    return message.toolCallList;
  }

  if (
    Array.isArray(message.toolWithToolCallList) &&
    message.toolWithToolCallList.length > 0
  ) {
    return message.toolWithToolCallList.map(normalizeToolCall);
  }

  return [];
}

export function buildToolResults(toolCalls: VapiToolCall[]): VapiToolResult[] {
  return toolCalls.map((toolCall, index): VapiToolResult => {
    const toolCallId = toolCall.id || `tool_call_${index + 1}`;

    if (toolCall.name === "get_business_hours") {
      return {
        name: toolCall.name,
        toolCallId,
        result: JSON.stringify({
          companyName: config.COMPANY_NAME,
          businessHours: config.DEFAULT_BUSINESS_HOURS
        })
      };
    }

    if (toolCall.name === "get_company_contact") {
      const team = resolveTeam(toolCall.parameters);
      const email =
        team === "sales" ? config.DEFAULT_SALES_EMAIL : config.DEFAULT_SUPPORT_EMAIL;

      return {
        name: toolCall.name,
        toolCallId,
        result: JSON.stringify({
          team,
          email
        })
      };
    }

    return {
      name: toolCall.name,
      toolCallId,
      result: JSON.stringify({
        error: `Unsupported tool: ${toolCall.name}`
      })
    };
  });
}
