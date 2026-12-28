import AsyncStorage from "@react-native-async-storage/async-storage";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Button, Linking, Text } from "react-native";
import ApiKeyField from "@/components/fields/api-key-field";
import { LanguageModelProvider, useLLM } from "@/context/language-model";
import { LanguageModelDefinitions } from "@/context/language-model/providers";

const mockFetch = jest.fn();

jest.mock("expo/fetch", () => ({
  fetch: (...args: unknown[]) => mockFetch(...args),
}));

jest.mock("@/context", () => ({
  useLLM: jest.requireActual("@/context/language-model").useLLM,
  useSystem: () => ({ colorScheme: {} }),
}));

function Probe() {
  const { type, baseURL, models, setType } = useLLM();
  return (
    <>
      <Text>{type}</Text>
      <Text>{baseURL}</Text>
      <Text>{models?.join(",")}</Text>
      <ApiKeyField />
      <Button title="Use Xindu" onPress={() => setType("Xindu")} />
      <Button title="Use OpenAI" onPress={() => setType("Open AI")} />
    </>
  );
}

beforeEach(async () => {
  await AsyncStorage.clear();
  mockFetch.mockReset();
});

afterEach(() => {
  jest.restoreAllMocks();
});

it("keeps the default, opens key help on request and lists the selected account's models", async () => {
  const open = jest.spyOn(Linking, "openURL").mockResolvedValue(undefined);
  await AsyncStorage.setItem("open-ai-api-key", "other");
  mockFetch.mockImplementation(
    async () =>
      new Response(
        JSON.stringify({
          object: "list",
          data: [{ id: "gpt-6.3-astra" }, { id: "claude-opus-5-6" }, { id: "gemini-4-argon" }],
        }),
        { headers: { "content-type": "application/json" } },
      ),
  );

  render(
    <LanguageModelProvider>
      <Probe />
    </LanguageModelProvider>,
  );
  await act(async () => {});
  expect(screen.getByText("Llama")).toBeTruthy();
  expect(screen.queryByRole("link")).toBeNull();

  fireEvent.press(screen.getByText("Use Xindu"));
  expect(await screen.findByText("https://xindu.xyz/v1")).toBeTruthy();
  const key = screen.getByPlaceholderText("API Key");
  expect(key.props.value).toBeUndefined();
  expect(key.props.secureTextEntry).toBe(true);
  expect(open).not.toHaveBeenCalled();
  fireEvent.press(screen.getByRole("link", { name: "Get an API key for Xindu" }));
  expect(open).toHaveBeenCalledWith("https://xindu.xyz");
  expect(mockFetch).not.toHaveBeenCalled();

  fireEvent.changeText(key, "  fixture  ");
  await screen.findByText("gpt-6.3-astra,claude-opus-5-6,gemini-4-argon");
  expect(mockFetch).toHaveBeenCalledTimes(1);
  const [url, init] = mockFetch.mock.calls[0];
  expect(String(url)).toBe("https://xindu.xyz/v1/models");
  expect(new Headers(init.headers).get("authorization")).toBe("Bearer fixture");

  fireEvent.press(screen.getByText("Use OpenAI"));
  await waitFor(() => expect(screen.getByPlaceholderText("API Key").props.value).toBe("other"));
  expect(screen.queryByRole("link")).toBeNull();
}, 20000);

it.each([undefined, "", "   "])("does not connect with an absent or blank key (%p)", async (apiKey) => {
  const provider = LanguageModelDefinitions.Xindu;
  const client = await provider.connect(
    {
      apiKey,
      baseURL: provider.defaultBaseURL,
      modelFiles: {},
      projectorFiles: {},
      headers: {},
      parameters: {},
    },
    "Xindu",
  );
  expect(client).toBeUndefined();
  expect(mockFetch).not.toHaveBeenCalled();
});
