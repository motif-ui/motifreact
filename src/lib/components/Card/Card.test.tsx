import Card from "@/components/Card/Card";
import { fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import Button from "@/components/Button";
import Link from "@/components/Link";
import IconButton from "@/components/IconButton";
import { runSnapshotDefaultsAndStandardPropsTest } from "../../../utils/testUtils";
import { StandardPropsWithRef, Variant } from "../../../lib/types";
import { CardActionButtonPosition } from "./types";

describe("Card", () => {
  const variants: Variant[] = ["neutral", "primary", "secondary", "accent", "info", "success", "warning", "danger"];

  runSnapshotDefaultsAndStandardPropsTest(
    (props: StandardPropsWithRef<HTMLDivElement>) =>
      render(<Card image="/imagePath" contentActionButton={{ text: "action", onClick: jest.fn() }} {...props} />),
    {
      assertDefaults: ({ getByTestId, getByRole }) => {
        // buttonsPosition: right
        expect(getByTestId("cardActions")).toHaveClass("actions-right");
        // imagePosition: left
        expect(getByTestId("cardHeader")).not.toHaveClass("headerImageAlignRight");
        // actionButton without a variant: primary
        expect(getByRole("button", { name: "action" })).toHaveClass("primary");
      },
    },
  );

  it("should fill the whole card when filled is set", () => {
    const { container } = render(<Card title="title" variant="primary" filled />);
    expect(container.firstChild).toHaveClass("filled", "primary");
  });

  it("should give a filled neutral card a primary action button", () => {
    render(<Card variant="neutral" filled contentActionButton={{ text: "action", onClick: jest.fn() }} />);
    expect(screen.getByRole("button", { name: "action" })).toHaveClass("primary");
  });

  it("should show a primary Avatar in the header of a filled card", () => {
    render(<Card avatarText="MT" variant="success" filled />);
    expect(screen.getByText("MT").closest("[class*='primary']")).not.toBeNull();
  });

  it("should render header part when title or subtitle or avatarText or icon or image or action is set", () => {
    const { rerender } = render(<Card title="title" />);
    expect(screen.getByTestId("cardHeader")).toBeInTheDocument();
    rerender(<Card subtitle="subtitle" />);
    expect(screen.getByTestId("cardHeader")).toBeInTheDocument();
    rerender(<Card avatarText="AB" />);
    expect(screen.getByTestId("cardHeader")).toBeInTheDocument();
    rerender(<Card icon="folder" />);
    expect(screen.getByTestId("cardHeader")).toBeInTheDocument();
    rerender(<Card avatarIcon="person" />);
    expect(screen.getByTestId("cardHeader")).toBeInTheDocument();
    rerender(<Card image="/imagePath" />);
    expect(screen.getByTestId("cardHeader")).toBeInTheDocument();
    rerender(<Card action={{ icon: "download", onClick: () => {} }} />);
    expect(screen.getByTestId("cardHeader")).toBeInTheDocument();
  });

  it("should render content part when contentText or contentTitle or contentSubtitle or contentImage or children is set", () => {
    const { rerender } = render(<Card contentTitle="title" />);
    expect(screen.getByTestId("cardContent")).toBeInTheDocument();
    rerender(<Card contentSubtitle="subtitle" />);
    expect(screen.getByTestId("cardContent")).toBeInTheDocument();
    rerender(<Card contentText="text" />);
    expect(screen.getByTestId("cardContent")).toBeInTheDocument();
    rerender(<Card contentImage="/imagePath" />);
    expect(screen.getByTestId("cardContent")).toBeInTheDocument();
    rerender(
      <Card>
        <div>child</div>
      </Card>,
    );
    expect(screen.getByTestId("cardContent")).toBeInTheDocument();
  });

  it("should render action part contentActionButton or contentAlternateButton or buttons is set", () => {
    const { rerender } = render(<Card contentActionButton={{ text: "action", onClick: () => {} }} />);
    expect(screen.getByTestId("cardActions")).toBeInTheDocument();
    rerender(<Card contentAlternateButton={{ text: "alternate", onClick: () => {} }} />);
    expect(screen.getByTestId("cardActions")).toBeInTheDocument();
    rerender(<Card buttons={[<Button label="button" key="1" />]} />);
    expect(screen.getByTestId("cardActions")).toBeInTheDocument();
  });

  it("should render image in the header part when image is set as a url or path", () => {
    const path = "/imagePath";
    render(<Card image={path} />);
    const displayedImage = document.querySelector("img") as HTMLImageElement;
    expect(displayedImage.src).toContain(path);
  });

  it("should render icon in the header when icon name is set", () => {
    render(<Card icon="folder" />);
    expect(screen.getByText("folder")).toBeInTheDocument();
  });

  it("should render icon as a bare icon instead of an avatar when icon is set", () => {
    render(<Card icon="folder" />);
    expect(screen.getByText("folder")).toHaveClass("headerIcon");
    expect(screen.queryByTestId("avatarItem")).not.toBeInTheDocument();
  });

  it("should render icon in the variant given in the iconVariant prop", () => {
    variants.forEach(iconVariant => {
      const { unmount } = render(<Card icon="folder" iconVariant={iconVariant} />);
      expect(screen.getByText("folder")).toHaveClass(`headerIcon-${iconVariant}`);
      unmount();
    });
  });

  it("should not apply iconVariant when icon is given as a ReactElement", () => {
    render(<Card icon={<span>custom</span>} iconVariant="danger" />);
    const headerIcon = screen.getByText("custom").parentElement;
    expect(headerIcon).toHaveClass("headerIcon");
    expect(headerIcon).not.toHaveClass("danger");
    expect(headerIcon).not.toHaveClass("iconVariant");
  });

  it("should render avatar text when avatarText is set", () => {
    render(<Card avatarText="AB" />);
    expect(screen.getByText("AB")).toBeInTheDocument();
  });

  it("should render avatar icon when avatarIcon is set", () => {
    render(<Card avatarIcon="person" />);
    expect(screen.getByText("person")).toBeInTheDocument();
  });

  it("should render icon, avatarIcon and avatarText together when all of them are set", () => {
    render(<Card icon="folder" avatarIcon="person" avatarText="AB" />);
    expect(screen.getByText("folder")).toBeInTheDocument();
    expect(screen.getByText("person")).toBeInTheDocument();
    expect(screen.getByText("AB")).toBeInTheDocument();
  });

  it("should position the given image correctly considering the imagePosition property", () => {
    render(<Card image="/imagePath" imagePosition="right" />);
    expect(screen.getByTestId("cardHeader")).toHaveClass("headerImageAlignRight");
  });

  it("should render title in the header when title is given", () => {
    render(<Card title="title" />);
    expect(screen.getByText("title")).toBeInTheDocument();
  });

  it("should render subtitle in the header when subtitle is given", () => {
    render(<Card subtitle="subtitle" />);
    expect(screen.getByText("subtitle")).toBeInTheDocument();
  });

  it("should render given action icon in the header and trigger the action when action prop is set", () => {
    const onClick = jest.fn();
    render(<Card action={{ icon: "download", onClick }} />);
    screen.getByText("download").click();
    expect(onClick).toHaveBeenCalled();
  });

  it("should open a dropdown with the given items when the action has items", () => {
    const onClick = jest.fn();
    render(<Card action={{ icon: "more_vert", onClick: jest.fn(), items: [{ label: "Share" }, { label: "Edit", onClick }] }} />);
    expect(screen.queryByTestId("cardDropdown")).not.toBeInTheDocument();
    fireEvent.click(screen.getByText("more_vert"));
    expect(screen.getByText("Edit")).toBeInTheDocument();
    expect(screen.getByText("Share")).toBeInTheDocument();
  });

  it("should not open a dropdown but still fire onClick when the action items is an empty array", () => {
    const onClick = jest.fn();
    render(<Card action={{ icon: "more_vert", onClick, items: [] }} />);
    fireEvent.click(screen.getByText("more_vert"));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId("cardDropdown")).not.toBeInTheDocument();
  });

  it("should fire onClick of the action when onClick prop of the action is set", () => {
    const onClick = jest.fn();
    render(<Card action={{ icon: "more_vert", onClick, items: [{ label: "Edit" }] }} />);
    fireEvent.click(screen.getByText("more_vert"));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("cardDropdown")).toBeInTheDocument();
  });

  it("should close the action dropdown when clicked on it, any item of its, outside of it or when escape is pressed", async () => {
    render(<Card action={{ icon: "more_vert", onClick: jest.fn(), items: [{ label: "Edit" }] }} />);
    // click on it
    await userEvent.click(screen.getByText("more_vert"));
    expect(screen.getByTestId("cardDropdown")).toBeInTheDocument();
    fireEvent.click(screen.getByText("more_vert"));
    expect(screen.queryByTestId("cardDropdown")).not.toBeInTheDocument();

    // click an item
    await userEvent.click(screen.getByText("more_vert"));
    expect(screen.getByTestId("cardDropdown")).toBeInTheDocument();
    fireEvent.click(screen.getByText("Edit"));
    expect(screen.queryByTestId("cardDropdown")).not.toBeInTheDocument();

    // click outside
    await userEvent.click(screen.getByText("more_vert"));
    expect(screen.getByTestId("cardDropdown")).toBeInTheDocument();
    await userEvent.click(document.body);
    expect(screen.queryByTestId("cardDropdown")).not.toBeInTheDocument();

    //escape is pressed
    fireEvent.click(screen.getByText("more_vert"));
    expect(screen.getByTestId("cardDropdown")).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByTestId("cardDropdown")).not.toBeInTheDocument();
  });

  it("should not fire on click of the action items which has its disabled prop as true", () => {
    const onClick = jest.fn();
    render(<Card action={{ icon: "more_vert", onClick: jest.fn(), items: [{ label: "Edit", onClick, disabled: true }] }} />);
    fireEvent.click(screen.getByText("more_vert"));
    fireEvent.click(screen.getByText("Edit"));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("should render an image in the content part when contentImage is set as a url or path", () => {
    const path = "/imagePath";
    render(<Card contentImage={path} />);
    const displayedImage = document.querySelector("img") as HTMLImageElement;
    expect(displayedImage.src).toContain(path);
  });

  it("should render title in the content part when contentTitle is given", () => {
    render(<Card contentTitle="title" />);
    expect(screen.getByText("title")).toBeInTheDocument();
  });

  it("should render subtitle in the content part when contentSubtitle is given", () => {
    render(<Card contentSubtitle="subtitle" />);
    expect(screen.getByText("subtitle")).toBeInTheDocument();
  });

  it("should render text in the content part when text is given ", () => {
    render(<Card contentText="text" />);
    expect(screen.getByText("text")).toBeInTheDocument();
  });

  it("should render link in the content part, redirect the given link and consider the related targetBlank prop when contentLink prop is set", () => {
    const { rerender } = render(<Card contentLink={{ text: "Motif Content Link", href: "https://motif-ui.com/", targetBlank: true }} />);
    const contentLink = screen.getByRole("link", { name: "Motif Content Link" });
    expect(contentLink).toHaveAttribute("href", "https://motif-ui.com/");
    expect(contentLink).toHaveAttribute("target", "_blank");

    rerender(<Card contentLink={{ text: "Motif Content Link", href: "https://motif-ui.com/", targetBlank: false }} />);
    expect(contentLink).not.toHaveAttribute("target", "_blank");
  });

  it("should render link in the content part, redirect the given link and consider the related targetBlank prop when contentActionLink prop is set ", () => {
    const { rerender } = render(<Card contentActionLink={{ text: "Motif Link", href: "https://motif-ui.com/", targetBlank: true }} />);
    const contentActionLink = screen.getByText("Motif Link").parentElement;
    expect(contentActionLink).toHaveAttribute("href", "https://motif-ui.com/");
    expect(contentActionLink).toHaveAttribute("target", "_blank");

    rerender(<Card contentActionLink={{ text: "Motif Link", href: "https://motif-ui.com/", targetBlank: false }} />);
    expect(contentActionLink).not.toHaveAttribute("target", "_blank");
  });

  it("should render the icon given in the 'icon' property of the contentActionLink", () => {
    render(<Card contentActionLink={{ text: "Motif Link", href: "https://motif-ui.com/", icon: "arrow_forward" }} />);
    expect(screen.getByText("arrow_forward")).toBeInTheDocument();
  });

  it("should render action button in the content part and trigger the given action when actionButton prop is set", () => {
    const onClick = jest.fn();
    render(<Card contentActionButton={{ text: "action", onClick }} />);
    screen.getByText("action").click();
    expect(onClick).toHaveBeenCalled();
  });

  it("should render alternate button in the content part and trigger the given action when alternateButton prop is set", () => {
    const onClick = jest.fn();
    render(<Card contentAlternateButton={{ text: "alternate", onClick }} />);
    screen.getByText("alternate").click();
    expect(onClick).toHaveBeenCalled();
  });

  it("should render additional buttons when buttons prop is set", () => {
    render(
      <Card
        buttons={[
          <Button key="1" label="button 1" />,
          <Link key="2" label="motif link" url="https://motif-ui.com" />,
          <IconButton name="download" key="3" />,
        ]}
      />,
    );
    expect(screen.getByText("button 1")).toBeInTheDocument();
    expect(screen.getByText("motif link")).toBeInTheDocument();
    expect(screen.getByText("download")).toBeInTheDocument();
  });

  it("should render additional buttons alongside with other action buttons when they are all set", () => {
    render(
      <Card
        contentActionButton={{ text: "action", onClick: () => {} }}
        contentAlternateButton={{ text: "alternate", onClick: () => {} }}
        buttons={[<IconButton name="download" key="3" />]}
      />,
    );
    expect(screen.getByText("action")).toBeInTheDocument();
    expect(screen.getByText("alternate")).toBeInTheDocument();
    expect(screen.getByText("download")).toBeInTheDocument();
  });

  it("should render children in the content part", () => {
    render(
      <Card>
        <div>child 1</div>
        <button>child 2</button>
        <input placeholder="child 3" />
      </Card>,
    );
    expect(screen.getByText("child 1")).toBeInTheDocument();
    expect(screen.getByText("child 2")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("child 3")).toBeInTheDocument();
  });

  it("should render children with the given text props", () => {
    render(
      <Card contentText="text" contentSubtitle="subtitle" contentTitle="title">
        <div>child 1</div>
      </Card>,
    );
    expect(screen.getByText("text")).toBeInTheDocument();
    expect(screen.getByText("subtitle")).toBeInTheDocument();
    expect(screen.getByText("title")).toBeInTheDocument();
    expect(screen.getByText("child 1")).toBeInTheDocument();
  });

  it.each(["left", "center", "right", "spaceBetween", "stretch"] as CardActionButtonPosition[])(
    "should position the buttons as %s when buttonsPosition prop is given",
    buttonsPosition => {
      render(<Card contentActionButton={{ text: "action", onClick: jest.fn() }} buttonsPosition={buttonsPosition} />);
      expect(screen.getByTestId("cardActions")).toHaveClass(`actions-${buttonsPosition}`);
    },
  );

  it("should render in the variant given in the variant  prop", () => {
    variants.forEach(variant => {
      const { container, unmount } = render(<Card variant={variant} />);
      expect(container.firstElementChild).toHaveClass(variant);
      unmount();
    });
  });

  it("should give the action and alternate buttons the card's variant", () => {
    render(
      <Card
        contentActionButton={{ text: "action", onClick: jest.fn() }}
        contentAlternateButton={{ text: "alternate", onClick: jest.fn() }}
        variant="danger"
      />,
    );
    expect(screen.getByRole("button", { name: "action" })).toHaveClass("danger");
    expect(screen.getByRole("button", { name: "alternate" })).toHaveClass("danger");
  });
});
