import { render, fireEvent, screen } from "@testing-library/react-native";
import { Button, Text } from "react-native";
import { LanguageModelProvider, useLLM, LanguageModelTypes } from "@/context/language-model";

const NEXROUTE_DEFAULT_BASE_URL = "https://nexroute.run/v1";

function Probe() {
  const { type, setType, baseURL } = useLLM();

  return (
    <>
      <Text testID="type">{type}</Text>
      <Text testID="baseURL">{baseURL ?? "undefined"}</Text>
      <Button
        testID="select-nexroute"
        title="Select NexRoute"
        onPress={() => setType("NexRoute")}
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

describe("NexRoute provider", () => {
  it("should be a registered language model type", () => {
    expect(LanguageModelTypes).toContain("NexRoute");
  });

  it("should expose the NexRoute default base URL when selected", async () => {
    renderProbe();

    fireEvent.press(screen.getByTestId("select-nexroute"));

    expect(await screen.findByTestId("type")).toHaveTextContent("NexRoute");
    expect(screen.getByTestId("baseURL")).toHaveTextContent(NEXROUTE_DEFAULT_BASE_URL);
  });
});
