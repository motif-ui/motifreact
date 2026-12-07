import BusinessCard from "@/components/BusinessCard/BusinessCard";
import { fireEvent, render } from "@testing-library/react";
import { runIconPropTest, runSnapshotDefaultsAndStandardPropsTest } from "../../../utils/testUtils";
import { StandardPropsWithRef, VariantV2 } from "../../../lib/types";
describe("BusinessCard", () => {
  runSnapshotDefaultsAndStandardPropsTest((props: StandardPropsWithRef<HTMLDivElement>) => render(<BusinessCard {...props} />), {
    assertDefaults: ({ container }) => {
      // position: center
      expect(container.firstElementChild).toHaveClass("center");
      // variant: neutral
      expect(container.firstElementChild).toHaveClass("neutral");
    },
  });

  it("should render given text in the title prop", () => {
    const { getByText } = render(<BusinessCard title="title" />);
    expect(getByText("title")).toBeInTheDocument();
  });

  it("should render given text in the description prop", () => {
    const { getByText } = render(<BusinessCard description="description" />);
    expect(getByText("description")).toBeInTheDocument();
  });

  it("should render the main icon given in the icon prop", () => {
    runIconPropTest(icon => render(<BusinessCard icon={icon} />), "icon");
  });

  it("should render an anchor with the props given in the link prop", () => {
    const { getByRole } = render(<BusinessCard link={{ text: "my link", href: "https://motif-ui.com", targetBlank: true }} />);
    const anchor = getByRole("link", { name: "my link" });
    expect(anchor).toBeInTheDocument();
    expect(anchor).toHaveAttribute("href", "https://motif-ui.com");
    expect(anchor).toHaveAttribute("target", "_blank");
  });

  it("should be clickable and fire the given callback in the onClick prop", () => {
    const onClick = jest.fn();
    const { container } = render(<BusinessCard onClick={onClick} />);
    fireEvent.click(container.firstElementChild as Element);
    expect(onClick).toHaveBeenCalled();
  });

  it("should be reachable with the keyboard and fire onClick on Enter and Space when clickable", () => {
    const onClick = jest.fn();
    const { container, rerender } = render(<BusinessCard title="title" />);
    const card = container.firstElementChild as Element;
    expect(card).not.toHaveAttribute("tabIndex");
    expect(card).not.toHaveAttribute("role");

    rerender(<BusinessCard title="title" onClick={onClick} />);
    expect(card).toHaveAttribute("tabIndex", "0");
    expect(card).toHaveAttribute("role", "button");
    fireEvent.keyDown(card, { key: "Enter" });
    expect(onClick).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(card, { key: " " });
    expect(onClick).toHaveBeenCalledTimes(1);
    fireEvent.keyUp(card, { key: " " });
    fireEvent.keyDown(card, { key: "a" });
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("should not fire the card's onClick when the link or the icon button is clicked", () => {
    const onClick = jest.fn();
    const onIconClick = jest.fn();
    const { getByRole, getByTestId } = render(
      <BusinessCard onClick={onClick} link={{ text: "my link", href: "#" }} iconButton={{ icon: "download", onClick: onIconClick }} />,
    );
    fireEvent.click(getByTestId("iconButtonTestId"));
    fireEvent.click(getByRole("link", { name: "my link" }));
    expect(onIconClick).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("should let the link and icon button clicks bubble past the card", () => {
    const onOutside = jest.fn();
    const { getByRole, getByTestId } = render(
      <div onClick={onOutside}>
        <BusinessCard onClick={jest.fn()} link={{ text: "my link", href: "#" }} iconButton={{ icon: "download", onClick: jest.fn() }} />
      </div>,
    );
    fireEvent.click(getByTestId("iconButtonTestId"));
    fireEvent.click(getByRole("link", { name: "my link" }));
    expect(onOutside).toHaveBeenCalledTimes(2);
  });

  it("should not be a button when it holds a link or an icon button", () => {
    const { container, rerender } = render(<BusinessCard onClick={jest.fn()} link={{ text: "my link", href: "#" }} />);
    expect(container.firstElementChild).not.toHaveAttribute("role");
    rerender(<BusinessCard onClick={jest.fn()} iconButton={{ icon: "download", onClick: jest.fn() }} />);
    expect(container.firstElementChild).not.toHaveAttribute("role");
    expect(container.firstElementChild).toHaveAttribute("tabIndex", "0");
  });

  it("should render as elevated when elevated prop is true", () => {
    const { container } = render(<BusinessCard elevated />);
    expect(container.firstElementChild).toHaveClass("elevated");
  });

  it("should render as outlined when outline prop is true", () => {
    const { container } = render(<BusinessCard outline />);
    expect(container.firstElementChild).toHaveClass("outline");
  });

  it("should render in solid colors when solid prop is true", () => {
    const { container } = render(<BusinessCard solid />);
    expect(container.firstElementChild).toHaveClass("solid");
  });

  it("should allow applying outline, solid, elevated props at the same time with all the combinations", () => {
    const { container, rerender } = render(<BusinessCard outline solid />);
    expect(container.firstElementChild).toHaveClass("solid");
    expect(container.firstElementChild).toHaveClass("outline");
    expect(container.firstElementChild).not.toHaveClass("elevated");

    rerender(<BusinessCard outline elevated />);
    expect(container.firstElementChild).not.toHaveClass("solid");
    expect(container.firstElementChild).toHaveClass("outline");
    expect(container.firstElementChild).toHaveClass("elevated");

    rerender(<BusinessCard solid elevated />);
    expect(container.firstElementChild).toHaveClass("solid");
    expect(container.firstElementChild).not.toHaveClass("outline");
    expect(container.firstElementChild).toHaveClass("elevated");

    rerender(<BusinessCard outline solid elevated />);
    expect(container.firstElementChild).toHaveClass("solid");
    expect(container.firstElementChild).toHaveClass("outline");
    expect(container.firstElementChild).toHaveClass("elevated");
  });

  it("should render an icon button with the icon and onClick props given in the iconButton prop", () => {
    const onClick = jest.fn();
    const { getByTestId } = render(<BusinessCard iconButton={{ icon: "download", onClick }} />);
    const iconButton = getByTestId("iconButtonTestId");
    expect(iconButton).toBeInTheDocument();
    iconButton.click();
    expect(onClick).toHaveBeenCalled();
  });

  it("should render an image retrieved the uri given in the image prop", () => {
    const { getByTestId } = render(<BusinessCard image="https://picsum.photos/seed/motifui/80" />);
    const avatar = getByTestId("avatarItem");
    expect(avatar).toBeInTheDocument();
    expect(avatar.getElementsByTagName("img")[0]).toHaveAttribute("src", "https://picsum.photos/seed/motifui/80");
  });

  it("should render in the variant given in the variant  prop", () => {
    const variants: VariantV2[] = ["neutral", "primary", "secondary", "accent", "info", "success", "warning", "danger"];
    variants.forEach(variant => {
      const { container } = render(<BusinessCard variant={variant} />);
      expect(container.firstElementChild).toHaveClass(variant);
    });
  });

  it("should justify the content according to the position prop", () => {
    const positions: ("left" | "center" | "right")[] = ["left", "center", "right"];
    positions.forEach(position => {
      const { container } = render(<BusinessCard position={position} />);
      expect(container.firstElementChild).toHaveClass(position);
    });
  });
});
