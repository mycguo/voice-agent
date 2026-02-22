import { config } from "./config.js";
import { logger } from "./logger.js";
import app from "./app.js";

app.listen(config.PORT, () => {
  logger.info(
    {
      port: config.PORT,
      appBaseUrl: config.APP_BASE_URL ?? null,
      vapiAssistantIdConfigured: Boolean(config.VAPI_ASSISTANT_ID),
      webhookAuthConfigured: Boolean(
        config.VAPI_WEBHOOK_SECRET || config.VAPI_WEBHOOK_BEARER_TOKEN
      )
    },
    "Voice webhook service started."
  );
});
