import "@testing-library/jest-dom";
import Badge from "@/components/Badge/Badge";
import { getByTestId, render, screen } from "@testing-library/react";
import { runIconPropTest, runSnapshotDefaultsAndStandardPropsTest } from "../../../utils/testUtils";
import { StandardPropsWithRef, Variant } from "../../../lib/types";
describe("Badge", () => {
  runSnapshotDefaultsAndStandardPropsTest(
    (props: StandardPropsWithRef<HTMLDivElement>) =>
      render(
        <Badge content="1000" {...props}>
          <button />
        </Badge>,
      ),
    {
      assertDefaults: ({ container, getByText }) => {
        // variant: primary, align: top-right
        expect(container.firstElementChild).toHaveClass("primary", "top-right");
        // max: 999
        expect(getByText("999+")).toBeInTheDocument();
      },
    },
  );

  it("should not be rendered when no children is given", () => {
    const { container } = render(<Badge />);
    expect(container.childElementCount).toBe(0);
  });

  it("should not render badge part when no props given", () => {
    const { container } = render(
      <Badge>
        <button />
      </Badge>,
    );
    expect(container.childElementCount).toBe(1);
  });

  it("content should be rendered as it is when content is not-a-number", () => {
    const content = "test content";
    render(
      <Badge content={content}>
        <button />
      </Badge>,
    );
    expect(screen.getByText(content)).toBeInTheDocument();
  });

  it("should the max number with a plus near it when content is a number greater than the max", () => {
    render(
      <Badge content="58" max={55}>
        <button />
      </Badge>,
    );
    expect(screen.getByText("55+")).toBeInTheDocument();
  });

  it("should be rendered as it is when content is a number less than or equal to the max", () => {
    render(
      <Badge content="53" max={55}>
        <button />
      </Badge>,
    );
    expect(screen.getByText("53")).toBeInTheDocument();
  });

  it("should declare the max as 999 when the max is not defined", () => {
    render(
      <Badge content="1000">
        <button />
      </Badge>,
    );
    expect(screen.getByText("999+")).toBeInTheDocument();
  });

  it("content should be rendered as it is when the max is set as a non positive", () => {
    render(
      <Badge content="123" max={-3}>
        <button />
      </Badge>,
    );
    expect(screen.getByText("123")).toBeInTheDocument();
  });

  it("should only render the icon when icon is set", () => {
    const testContent = "test-content";
    const { container } = render(
      <Badge icon="check" content={testContent}>
        <button />
      </Badge>,
    );
    expect(getByTestId(container, "badgeItem").textContent).toBe("check");
    expect(getByTestId(container, "badgeItem").textContent).not.toBe(testContent);
  });

  it("should render as a circle when an icon is given", () => {
    const { container } = render(
      <Badge icon="check">
        <button />
      </Badge>,
    );
    expect(container.firstChild).toHaveClass("icon");
  });

  it("should render the main icon given in the icon prop", () => {
    runIconPropTest(icon =>
      render(
        <Badge icon={icon}>
          <button />
        </Badge>,
      ),
    );
  });

  it("should render no text content when the dot is true", () => {
    const { container } = render(
      <Badge content="test" dot>
        <button />
      </Badge>,
    );
    expect(getByTestId(container, "badgeItem")).toBeEmptyDOMElement();
  });

  it("should render no icon when the dot is true", () => {
    const { container } = render(
      <Badge icon="test" dot>
        <button />
      </Badge>,
    );
    expect(getByTestId(container, "badgeItem")).toBeEmptyDOMElement();
  });

  it("should be rendered with the colors of the variant given in the variant prop", () => {
    const variants: Variant[] = ["neutral", "primary", "secondary", "accent", "info", "success", "warning", "danger"];
    variants.forEach(variant => {
      const { container, unmount } = render(
        <Badge variant={variant} content="1">
          <button />
        </Badge>,
      );
      expect(container.firstElementChild).toHaveClass(variant);
      unmount();
    });
  });
});
