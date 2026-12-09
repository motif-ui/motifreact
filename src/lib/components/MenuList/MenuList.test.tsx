import { fireEvent, render, screen } from "@testing-library/react";
import MenuList from "./MenuList";
import Button from "@/components/Button";
import { runIconPropTest, runSnapshotDefaultsAndStandardPropsTest } from "../../../utils/testUtils";
import { StandardPropsWithRef } from "../../../lib/types";
import { userEvent } from "@testing-library/user-event";
import { Size3 } from "../../types";
import { MainMenuItemProps } from "@/components/MenuList/types";

describe("MenuList", () => {
  const user = userEvent.setup();
  const items: MainMenuItemProps[] = [{ label: "Home", icon: "home" }];
  const subMenuItems: MainMenuItemProps[] = [
    {
      label: "SubMenu",
      icon: "folder",
      chip: { label: "chip1", variant: "danger" },
      items: [{ label: "SubMenu 1", chip: { label: "chip2", variant: "warning" } }],
    },
  ];

  runSnapshotDefaultsAndStandardPropsTest((props: StandardPropsWithRef<HTMLDivElement>) => render(<MenuList items={items} {...props} />), {
    // type: solid
    assertDefaults: ({ container }) => expect(container.firstElementChild).toHaveClass("solid"),
  });

  it("should display logo given in logo prop", () => {
    const logo = "testLogo.png";
    render(<MenuList items={items} logo={logo} />);

    const img = screen.queryByRole("img") as HTMLImageElement;
    expect(img).toBeInTheDocument();
    expect(img.src).toContain(logo);
  });

  it("should display footer content given in footer prop", () => {
    render(<MenuList items={items} footer={<Button label="Footer Action" />} />);

    expect(screen.getByRole("button", { name: "Footer Action" })).toBeInTheDocument();
  });

  it("should render a divider under the mainMenu item whose 'divider' property is true", () => {
    const dividerItems: MainMenuItemProps[] = [
      { ...items[0], divider: true },
      { label: "About", icon: "info" },
    ];
    render(<MenuList items={dividerItems} />);

    expect(screen.getByText("Home").closest("li")).toHaveClass("withDivider");
    expect(screen.getByText("About").closest("li")).not.toHaveClass("withDivider");
  });

  it("should render a divider under the subMenu item whose 'divider' property is true", async () => {
    const dividerSubItems: MainMenuItemProps[] = [
      {
        label: "SubMenu",
        icon: "folder",
        items: [{ label: "SubMenu 1", divider: true }, { label: "SubMenu 2" }],
      },
    ];
    render(<MenuList items={dividerSubItems} />);
    await user.click(screen.getByText("SubMenu"));

    expect(screen.getByText("SubMenu 1").closest("li")).toHaveClass("withDivider");
    expect(screen.getByText("SubMenu 2").closest("li")).not.toHaveClass("withDivider");
  });

  it("should display menu item as given type in type prop", () => {
    const { rerender, container } = render(<MenuList items={items} type="solid" />);

    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveClass("solid");

    rerender(<MenuList items={items} type="textOnly" />);
    expect(root).toHaveClass("textOnly");

    rerender(<MenuList items={items} type="underline" />);
    expect(root).toHaveClass("underline");
  });

  it("should take the surface given in the variant prop, opposite flipping the color scheme", () => {
    const { rerender, container } = render(<MenuList items={items} />);
    const root = container.firstElementChild as HTMLElement;
    (["primary", "secondary", "accent"] as const).forEach(variant => {
      rerender(<MenuList items={items} variant={variant} />);
      expect(root).toHaveClass(variant);
      expect(root).not.toHaveAttribute("data-mtf-surface");
    });

    rerender(<MenuList items={items} variant="opposite" />);
    expect(root).toHaveAttribute("data-mtf-surface", "opposite");
  });

  it("should make an item without a link a button reachable with the keyboard, firing its action on Enter and Space", () => {
    const action = jest.fn();
    render(<MenuList items={[{ label: "Run", icon: "home", action }]} />);
    const item = screen.getByRole("button", { name: /Run/ });
    expect(item).toHaveAttribute("tabIndex", "0");

    fireEvent.keyDown(item, { key: "Enter" });
    fireEvent.keyDown(item, { key: " " });
    expect(action).toHaveBeenCalledTimes(1);
    fireEvent.keyUp(item, { key: " " });
    expect(action).toHaveBeenCalledTimes(2);
  });

  it("should expose the state of an item: open submenu, active page and disabled", async () => {
    render(
      <MenuList
        items={[
          { label: "Home", icon: "home", href: "/", active: true },
          { label: "Off", icon: "info", href: "/off", disabled: true },
          ...subMenuItems,
        ]}
      />,
    );
    expect(screen.getByText("Home").closest("a")).toHaveAttribute("aria-current", "page");
    const off = screen.getByText("Off").closest("a");
    expect(off).toHaveAttribute("aria-disabled", "true");
    expect(off).not.toHaveAttribute("href");

    const subMenu = screen.getByRole("button", { name: /SubMenu/ });
    expect(subMenu).toHaveAttribute("aria-expanded", "false");
    await user.click(subMenu);
    expect(subMenu).toHaveAttribute("aria-expanded", "true");
  });

  it("should close the open submenus when collapsed and open only the active one again when expanded", async () => {
    const withActive: MainMenuItemProps[] = [
      { label: "Parent", icon: "home", items: [{ label: "Child", href: "#", active: true }] },
      { label: "Other", icon: "info", items: [{ label: "Other child", href: "#" }] },
    ];
    render(<MenuList items={withActive} enableCollapseButton />);
    expect(screen.getByText("Child")).toBeInTheDocument();
    await user.click(screen.getByText("Other"));
    expect(screen.getByText("Other child")).toBeInTheDocument();

    await user.click(screen.getByTestId("menuListCollapseButton"));
    expect(screen.queryByText("Child")).not.toBeInTheDocument();
    expect(screen.queryByText("Other child")).not.toBeInTheDocument();

    await user.click(screen.getByTestId("menuListCollapseButton"));
    expect(screen.getByText("Child")).toBeInTheDocument();
    expect(screen.queryByText("Other child")).not.toBeInTheDocument();
  });

  it("should name the collapse button by what it does", async () => {
    render(<MenuList items={items} enableCollapseButton />);
    const button = screen.getByTestId("menuListCollapseButton");
    expect(button).toHaveAttribute("aria-label", "Collapse menu");
    expect(button).toHaveAttribute("aria-expanded", "true");
    await user.click(button);
    expect(button).toHaveAttribute("aria-label", "Expand menu");
    expect(button).toHaveAttribute("aria-expanded", "false");
  });

  it("should be rendered as collapsed when collapsed prop is true", () => {
    const { container, rerender } = render(<MenuList items={items} collapsed />);
    const menuListContainer = container.firstElementChild;
    expect(menuListContainer).toHaveClass("collapsed");

    rerender(<MenuList items={items} collapsed={false} />);
    expect(menuListContainer).not.toHaveClass("collapsed");
  });

  it("should be rendered as collapsed or not depending on the defaultCollapsed prop and changing the prop should not effect collapsing state anymore", () => {
    const render1 = render(<MenuList items={items} defaultCollapsed />);
    expect(render1.container.firstElementChild).toHaveClass("collapsed");
    render1.rerender(<MenuList items={items} defaultCollapsed={false} />);
    expect(render1.container.firstElementChild).toHaveClass("collapsed");

    const render2 = render(<MenuList items={items} />);
    expect(render2.container.firstElementChild).not.toHaveClass("collapsed");
    render2.rerender(<MenuList items={items} defaultCollapsed={false} />);
    expect(render2.container.firstElementChild).not.toHaveClass("collapsed");
  });

  it("should not reflect defaultCollapsed prop value when collapsed prop is given", () => {
    const firstRender = render(<MenuList items={items} collapsed={false} defaultCollapsed />);
    expect(firstRender.container.firstElementChild).not.toHaveClass("collapsed");

    const secondRender = render(<MenuList items={items} collapsed defaultCollapsed={false} />);
    expect(secondRender.container.firstElementChild).toHaveClass("collapsed");
  });

  it("should render collapse button when enableCollapseButton prop is true", () => {
    render(<MenuList items={items} enableCollapseButton />);
    expect(screen.queryByTestId("menuListCollapseButton")).toBeInTheDocument();
  });

  it("should collapse menu when collapse button is clicked", async () => {
    const { container } = render(<MenuList items={items} enableCollapseButton />);
    const menuListContainer = container.firstElementChild;
    const collapseButton = screen.queryByTestId("menuListCollapseButton");

    expect(menuListContainer).not.toHaveClass("collapsed");
    await user.click(collapseButton!);
    expect(menuListContainer).toHaveClass("collapsed");
  });

  it("should display mainMenu item's label given in the 'label' property of the mainMenu item", () => {
    render(<MenuList items={items} />);
    expect(screen.queryByText("Home")).toBeInTheDocument();
  });

  it("should display subMenu item's label given in the 'label' property of the subMenu item", async () => {
    render(<MenuList items={subMenuItems} />);

    await user.click(screen.queryByText("SubMenu") as Element);
    expect(screen.queryByText("SubMenu 1")).toBeInTheDocument();
  });

  it("should render chip with the given text and variant in chip property of the mainMenu and subMenu item", async () => {
    render(<MenuList items={subMenuItems} />);

    const chipMain = screen.queryByText("chip1");
    expect(chipMain).toBeInTheDocument();
    expect(chipMain?.parentElement).toHaveClass("danger");
    await user.click(screen.queryByText("SubMenu") as Element);

    const chipSub = screen.queryByText("chip2");
    expect(chipSub).toBeInTheDocument();
    expect(chipSub?.parentElement).toHaveClass("warning");
  });

  it("should display mainMenu item's icon given in the 'icon' property of the mainMenu item", () => {
    runIconPropTest(icon => render(<MenuList items={[{ label: "Home", icon }]} />));
  });

  it("should display mainMenu item as active when 'active' property of the mainMenu item is true", () => {
    const activeItems = [{ label: "Home", icon: "home", active: true }];
    render(<MenuList items={activeItems} />);
    expect(screen.queryByText("Home")?.parentElement).toHaveClass("active");
  });

  it("should display subMenu item as active when 'active' property of the subMenu item is true", () => {
    const activeItems = [{ label: "SubMenu", icon: "folder", items: [{ label: "SubMenu 1", active: true }] }];
    render(<MenuList items={activeItems} />);

    expect(screen.queryByText("SubMenu")?.parentElement).toHaveClass("subMenuOpen");
    expect(screen.queryByText("SubMenu 1")?.parentElement).toHaveClass("active");
  });

  it("should display mainMenu item as disabled when 'disabled' property of the mainMenu item is true", async () => {
    const handleAction = jest.fn();
    const disabledItems = [{ label: "Home", icon: "home", disabled: true, action: handleAction }];
    render(<MenuList items={disabledItems} />);

    const item = screen.queryByText("Home")?.parentElement;
    expect(item).toHaveClass("disabled");

    await user.click(item as Element);
    expect(handleAction).not.toHaveBeenCalled();
  });

  it("should display subMenu item as disabled when 'disabled' property of the subMenu item is true", async () => {
    const handleAction = jest.fn();
    const disabledItems = [{ label: "SubMenu", icon: "folder", items: [{ label: "SubMenu 1", disabled: true, action: handleAction }] }];
    render(<MenuList items={disabledItems} />);

    await user.click(screen.queryByText("SubMenu") as Element);

    const subItem = screen.queryByText("SubMenu 1")?.parentElement;
    expect(subItem).toHaveClass("disabled");

    await user.click(subItem as Element);
    expect(handleAction).not.toHaveBeenCalled();
  });

  it("should render the anchor with the correct path given in the 'href' property of the mainMenu item, also with considering the targetBlank property", () => {
    const hrefItems = [{ label: "Home", icon: "home", href: "http://test/test", targetBlank: true }];
    render(<MenuList items={hrefItems} />);

    const linkElement = screen.queryByRole("link");
    expect(linkElement).toHaveAttribute("href", "http://test/test");
    expect(linkElement).toHaveAttribute("target", "_blank");
  });

  it("should render the anchor with the correct path given in the 'href' property of the subMenu item, also with considering the targetBlank property", async () => {
    const hrefItems = [{ label: "SubMenu", icon: "folder", items: [{ label: "SubMenu 1", href: "http://test/test", targetBlank: true }] }];
    render(<MenuList items={hrefItems} />);

    await user.click(screen.queryByText("SubMenu") as Element);

    const linkElement = screen.queryByRole("link");
    expect(linkElement).toHaveAttribute("href", "http://test/test");
    expect(linkElement).toHaveAttribute("target", "_blank");
  });

  it("should trigger the event given in the 'action' property of the mainMenu item when mainMenu item is clicked", async () => {
    const handleAction = jest.fn();
    const actionItems = [{ label: "Home", icon: "home", action: handleAction }];
    render(<MenuList items={actionItems} />);

    await user.click(screen.queryByText("Home")?.parentElement as Element);
    expect(handleAction).toHaveBeenCalled();
  });

  it("should trigger the event given in the 'action' property of the subMenu item when subMenu item is clicked", async () => {
    const handleAction = jest.fn();
    const actionItems = [{ label: "SubMenu", icon: "folder", items: [{ label: "SubMenu 1", action: handleAction }] }];
    render(<MenuList items={actionItems} />);

    await user.click(screen.queryByText("SubMenu") as Element);

    await user.click(screen.queryByText("SubMenu 1")?.parentElement as Element);
    expect(handleAction).toHaveBeenCalled();
  });

  it("should display an arrow down icon when any item has sub menus", async () => {
    const controlItem = (item: HTMLElement | null | undefined, className: string, hasArrowDownIcon: boolean) => {
      const iconName = "keyboard_arrow_down";
      expect(item).toHaveClass(className);
      hasArrowDownIcon ? expect(item).toHaveTextContent(iconName) : expect(item).not.toHaveTextContent(iconName);
    };
    const menuItems = [
      { label: "Home", icon: "home" },
      { label: "SubMenu", icon: "folder", items: [{ label: "SubMenu 1" }, { label: "SubMenu 2", items: [{ label: "Nested" }] }] },
    ];

    render(<MenuList items={menuItems} />);

    controlItem(screen.queryByText("Home")?.parentElement, "mainMenuItem", false);
    controlItem(screen.queryByText("SubMenu")?.parentElement, "mainMenuItem", true);

    await user.click(screen.queryByText("SubMenu")?.parentElement as Element);

    controlItem(screen.queryByText("SubMenu 1")?.parentElement, "subMenuItem", false);
    controlItem(screen.queryByText("SubMenu 2")?.parentElement, "subMenuItem", true);
  });

  it("should not display logo and label of items when collapsed prop is true", () => {
    render(<MenuList items={items} logo="testLogo.png" collapsed />);

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.queryByText("Home")).not.toBeInTheDocument();
    expect(screen.queryByText("home")).toBeInTheDocument();
  });

  it("should toggle subMenu items when the item is clicked", async () => {
    render(<MenuList items={subMenuItems} />);

    const item = screen.queryByText("SubMenu")?.parentElement;
    expect(item).not.toHaveClass("subMenuOpen");
    expect(screen.queryByText("SubMenu 1")).not.toBeInTheDocument();

    await user.click(item as Element);

    expect(item).toHaveClass("subMenuOpen");
    expect(screen.queryByText("SubMenu 1")).toBeInTheDocument();

    await user.click(item as Element);

    expect(item).not.toHaveClass("subMenuOpen");
    expect(screen.queryByText("SubMenu 1")).not.toBeInTheDocument();
  });

  it("should close open subMenu items when clicked outside of the item only when the menu is collapsed", async () => {
    const { container, rerender } = render(<MenuList items={subMenuItems} collapsed />);

    await user.click(screen.queryByText("folder") as Element);
    const subItem = screen.queryByText("SubMenu 1");
    expect(subItem).toBeInTheDocument();

    await user.click(container);
    expect(subItem).not.toBeInTheDocument();

    rerender(<MenuList items={subMenuItems} />);

    await user.click(screen.queryByText("folder") as Element);
    const subItemReRendered = screen.queryByText("SubMenu 1");
    expect(subItemReRendered).toBeInTheDocument();

    await user.click(container);
    expect(subItemReRendered).toBeInTheDocument();
  });

  it("should open all the subMenus until the active item, on first render and should not behave the same when menu items are toggled again", async () => {
    const menuItems = [
      {
        label: "SubMenu",
        icon: "folder",
        items: [
          { label: "SubMenu 1", items: [{ label: "Nested 1" }] },
          { label: "SubMenu 2", items: [{ label: "Nested 2", active: true }] },
        ],
      },
    ];
    render(<MenuList items={menuItems} />);

    const item = screen.queryByText("SubMenu")?.parentElement;
    expect(item).toHaveClass("subMenuOpen");
    expect(screen.queryByText("SubMenu 1")?.parentElement).not.toHaveClass("subMenuOpen");
    expect(screen.queryByText("SubMenu 2")?.parentElement).toHaveClass("subMenuOpen");
    expect(screen.queryByText("Nested 2")?.parentElement).toHaveClass("active");

    await user.click(item as Element);
    expect(item).not.toHaveClass("subMenuOpen");

    await user.click(item as Element);
    expect(item).toHaveClass("subMenuOpen");
    expect(screen.queryByText("SubMenu 2")?.parentElement).not.toHaveClass("subMenuOpen");

    await user.click(screen.queryByText("SubMenu 2")?.parentElement as Element);
    expect(screen.queryByText("SubMenu 2")?.parentElement).toHaveClass("subMenuOpen");
    expect(screen.queryByText("Nested 2")?.parentElement).toHaveClass("active");
  });

  it("should render the open menu with the size given in the size prop", async () => {
    const sizes: Size3[] = ["sm", "md", "lg"];
    for (const size of sizes) {
      const { container, getByTestId, queryByText, unmount } = render(<MenuList items={items} size={size} enableCollapseButton />);
      expect(container.firstElementChild).toHaveClass(size);
      await userEvent.click(getByTestId("menuListCollapseButton"));
      expect(queryByText("Home")).not.toBeInTheDocument();
      unmount();
    }
  });
});
