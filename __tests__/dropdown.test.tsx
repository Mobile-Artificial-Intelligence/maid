import { render, screen } from "@testing-library/react-native";
import Dropdown from "@/components/dropdowns/dropdown";

jest.mock("@/context", () => ({ useSystem: () => ({ colorScheme: {} }) }));
jest.mock("@/components/buttons/icon-button", () => ({ MaterialIconButton: () => null }));

it("shows the selected provider without writing a fallback label to its item", () => {
  const item = Object.freeze({ label: "Open AI", value: "open-ai" });
  render(<Dropdown items={[item]} selectedValue={item.value} onValueChange={jest.fn()} />);
  const label = screen.getByText(item.label);
  expect(label.props.numberOfLines).toBe(1);
  expect(label.props.ellipsizeMode).toBe("tail");
});
