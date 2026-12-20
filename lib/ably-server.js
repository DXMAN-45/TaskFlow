
import { createRealtimeClient } from "@ably/pubsub-server";
import { createChatClient } from "@ably/chat";

const apiKey = process.env.ABLY_API_KEY;

if (!apiKey) {
  throw new Error("Missing ABLY_API_KEY environment variable.");
}

export const ablyRealtime = createRealtimeClient({
  key: apiKey,
  clientId: "taskflow-server",
  queryTime: true,
});

const ablyChat = createChatClient(ablyRealtime);

export default ablyChat;
