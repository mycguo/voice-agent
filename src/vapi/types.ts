export interface VapiContact {
  number?: string;
}

export interface VapiCall {
  id?: string;
  [key: string]: unknown;
}

export interface VapiToolCall {
  id: string;
  name: string;
  parameters?: unknown;
}

export interface VapiToolWithToolCall {
  name: string;
  toolCall: VapiToolCall;
}

export interface VapiMessageBase {
  type: string;
  call?: VapiCall;
  phoneNumber?: VapiContact;
  customer?: VapiContact;
  timestamp?: string;
  [key: string]: unknown;
}

export interface VapiAssistantRequestMessage extends VapiMessageBase {
  type: "assistant-request";
}

export interface VapiToolCallsMessage extends VapiMessageBase {
  type: "tool-calls";
  toolCallList?: VapiToolCall[];
  toolWithToolCallList?: VapiToolWithToolCall[];
}

export interface VapiStatusUpdateMessage extends VapiMessageBase {
  type: "status-update";
  status?: string;
}

export interface VapiEndOfCallReportMessage extends VapiMessageBase {
  type: "end-of-call-report";
  endedReason?: string;
  artifact?: {
    transcript?: string;
    [key: string]: unknown;
  };
}

export type VapiServerMessage =
  | VapiAssistantRequestMessage
  | VapiToolCallsMessage
  | VapiStatusUpdateMessage
  | VapiEndOfCallReportMessage
  | VapiMessageBase;

export interface VapiServerEvent {
  message?: VapiServerMessage;
}

export interface VapiToolResult {
  name: string;
  toolCallId: string;
  result: string;
}
