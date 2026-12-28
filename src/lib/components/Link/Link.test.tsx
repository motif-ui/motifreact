import { render, screen, fireEvent } from "@testing-library/react";
import { runIconPropTest, runSnapshotDefaultsAndStandardPropsTest } from "../../../utils/testUtils";
import { StandardPropsWithRef } from "../../../lib/types";
import "@testing-library/jest-dom";
import Link from "./Link";

describe("Link Component Tests", () => {
  runSnapshotDefaultsAndStandardPropsTest((props: StandardPropsWithRef<HTMLAnchorElement>) =>
    render(<Link label="Motif" url="https://motif-ui.com" {...props} />),
  );

  it("should not render if both label and url are not provided", () => {
    const { container } = render(<Link />);
    expect(container.childElementCount).toBe(0);
  });
  it("should render url when label is not provided", () => {
    const url = "https://motif-ui.com/";
    render(<Link url={url} />);
    expect(screen.getByText(url)).toBeInTheDocument();
  });

  it("should have disabled cursor style when disable", () => {
    render(<Link label="Motif" disabled />);
    expect(screen.getByTestId("linkComponent")).toHaveClass("disabled");
  });
  it("should not be focusable or followable and should not call onClick when disabled", () => {
    const onClick = jest.fn();
    render(<Link label="Motif" url="https://motif-ui.com" onClick={onClick} disabled />);
    const link = screen.getByRole("link", { name: "Motif" });
    expect(link).not.toHaveAttribute("href");
    expect(link).toHaveAttribute("aria-disabled", "true");
    link.focus();
    expect(link).not.toHaveFocus();
    fireEvent.click(link);
    expect(onClick).not.toHaveBeenCalled();
  });
  it("should underline the text when underline prop is set to true", () => {
    render(<Link label="Motif" underline />);
    expect(screen.getByTestId("linkComponent")).toHaveClass("underline");
  });
  it("should render the external icon if external prop is given", () => {
    render(<Link external url="https://motif-ui.com/" />);
    expect(screen.getByText("external")).toBeInTheDocument();
  });

  it("should render the main icon given in the icon prop", () => {
    runIconPropTest(icon => render(<Link label="Motif" icon={icon} />), "md");
  });

  it("should fire onClick event even if url and onClick are set together", () => {
    const handleClick = jest.fn();
    const url = "https://motif-ui.com/";
    render(<Link url={url} onClick={handleClick} />);
    const linkElement = screen.getByRole("link");
    fireEvent.click(linkElement);
    expect(handleClick).toHaveBeenCalled();
  });
  it("should fire onClick event even if label and onClick are set together", () => {
    const handleClick = jest.fn();
    const label = "Motif";
    render(<Link label={label} onClick={handleClick} />);
    const linkElement = screen.getByText(label);
    fireEvent.click(linkElement);
    expect(handleClick).toHaveBeenCalled();
  });
});
