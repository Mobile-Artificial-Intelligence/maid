import OpenAI from "openai";
import { createOpenAIClient } from "@/context/language-model/openai";

it("keeps the selected model, conversation and stream when applying custom parameters", async () => {
  let sent: unknown;
  const openai = new OpenAI({
    apiKey: "test",
    baseURL: "https://example.org/v1",
    fetch: async (_url, init) => {
      sent = JSON.parse(String(init?.body));
      return new Response('data: {"choices":[{"delta":{"content":"hello"}}]}\n\ndata: [DONE]\n\n', {
        headers: { "content-type": "text/event-stream" },
      });
    },
  });
  const onUpdate = jest.fn();
  await createOpenAIClient(openai).prompt({
    model: "selected",
    messages: [],
    parameters: { model: "old", messages: "old", stream: false, temperature: 0.2 },
    imagesSupported: false,
    onUpdate,
    shouldStop: () => false,
  });

  expect(sent).toEqual({ model: "selected", messages: [], stream: true, temperature: 0.2 });
  expect(onUpdate).toHaveBeenCalledWith("hello");
});
