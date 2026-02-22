import { config } from "../config.js";

export function buildAssistantResponse(): Record<string, unknown> {
  if (config.VAPI_ASSISTANT_ID) {
    return {
      assistantId: config.VAPI_ASSISTANT_ID
    };
  }

  const systemPrompt = [
    `You are the phone support assistant for ${config.COMPANY_NAME}.`,
    "Be concise, calm, and direct.",
    "Resolve company support, billing, and sales questions when possible.",
    "If the caller asks for business hours or contact details, prefer tool results over guessing.",
    "When backend systems are unavailable, collect details and promise a follow-up by email."
  ].join(" ");

  return {
    assistant: {
      firstMessage: `Thanks for calling ${config.COMPANY_NAME}. How can I help you today?`,
      model: {
        provider: config.VAPI_MODEL_PROVIDER,
        model: config.VAPI_MODEL_NAME,
        messages: [
          {
            role: "system",
            content: systemPrompt
          }
        ],
        functions: [
          {
            name: "get_business_hours",
            description: "Returns the company's current business hours.",
            parameters: {
              type: "object",
              properties: {},
              additionalProperties: false
            }
          },
          {
            name: "get_company_contact",
            description:
              "Returns the contact email for support, billing, or sales inquiries.",
            parameters: {
              type: "object",
              properties: {
                team: {
                  type: "string",
                  enum: ["support", "billing", "sales"]
                }
              },
              additionalProperties: false
            }
          }
        ]
      }
    }
  };
}
