import { render, fireEvent, screen } from "@testing-library/react-native";
import { Button, Text } from "react-native";
import { LanguageModelProvider, useLLM, LanguageModelTypes } from "@/context/language-model";

const NODECODE_DEFAULT_BASE_URL = "https://api.nodecode.ai/v1";

function Probe() {
  const { type, setType, baseURL, setBaseURL, resetBaseURL } = useLLM();

  return (
    <>
      <Text testID="type">{type}</Text>
      <Text testID="baseURL">{baseURL ?? "undefined"}</Text>
      <Button
        testID="select-nodecode"
        title="Select Nodecode"
        onPress={() => setType("Nodecode")}
      />
      <Button
        testID="override-url"
        title="Override URL"
        onPress={() => setBaseURL?.("https://custom.nodecode.example/v1")}
      />
      <Button
        testID="reset-url"
        title="Reset URL"
        onPress={() => resetBaseURL?.()}
      />
    </>
  );
}

function renderProbe() {
  return render(
    <LanguageModelProvider>
      <Probe />
    </LanguageModelProvider>
  );
}

describe("Nodecode provider", () => {
  it("should be a registered language model type", () => {
    expect(LanguageModelTypes).toContain("Nodecode");
  });

  it("should expose the Nodecode default base URL when selected", async () => {
    renderProbe();

    fireEvent.press(screen.getByTestId("select-nodecode"));

    expect(await screen.findByTestId("type")).toHaveTextContent("Nodecode");
    expect(screen.getByTestId("baseURL")).toHaveTextContent(NODECODE_DEFAULT_BASE_URL);
  });

  it("should reset custom base URL back to the Nodecode default", async () => {
    renderProbe();

    fireEvent.press(screen.getByTestId("select-nodecode"));
    expect(await screen.findByTestId("baseURL")).toHaveTextContent(NODECODE_DEFAULT_BASE_URL);

    fireEvent.press(screen.getByTestId("override-url"));
    expect(await screen.findByTestId("baseURL")).toHaveTextContent("https://custom.nodecode.example/v1");

    fireEvent.press(screen.getByTestId("reset-url"));
    expect(await screen.findByTestId("baseURL")).toHaveTextContent(NODECODE_DEFAULT_BASE_URL);
  });
});
