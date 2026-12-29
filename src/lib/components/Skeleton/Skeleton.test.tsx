import { render } from "@testing-library/react";
import "@testing-library/jest-dom";
import Skeleton from "./Skeleton";

describe("Skeleton", () => {
  it("should render a light pulsing table skeleton by default", () => {
    const { getByTestId } = render(<Skeleton />);
    expect(getByTestId("Skeleton")).toHaveClass("skeleton", "table", "pulse", "light");
  });

  it("should render the animation and tone given in the props", () => {
    const { getByTestId } = render(<Skeleton animation="wave" tone="dark" />);
    expect(getByTestId("Skeleton")).toHaveClass("wave", "dark");
  });
});
