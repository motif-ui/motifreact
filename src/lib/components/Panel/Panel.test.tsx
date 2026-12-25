import { render } from "@testing-library/react";
import Panel from "@/components/Panel/Panel";
import { runIconPropTest, runSnapshotDefaultsAndStandardPropsTest } from "../../../utils/testUtils";
import { StandardPropsWithRef } from "../../../lib/types";
describe("Panel", () => {
  runSnapshotDefaultsAndStandardPropsTest((props: StandardPropsWithRef<HTMLDivElement>) => render(<Panel title="title" {...props} />), {
    assertDefaults: ({ container, getByText }) => {
      // type: default
      expect(container.firstElementChild).toHaveClass("default");
      // titleSize: md
      expect(getByText("title").closest(".header")).toHaveClass("md");
    },
  });

  it("should render a border around when bordered is true", () => {
    const { container } = render(<Panel title="title" bordered />);
    expect(container.firstElementChild).toHaveClass("bordered");
  });

  it("should render the given title prop", () => {
    const { getByText } = render(<Panel title="Custom Title" />);
    expect(getByText("Custom Title")).toBeInTheDocument();
  });

  it("should render an icon which is given in titleIcon prop", () => {
    runIconPropTest(icon => render(<Panel title="title" titleIcon={icon} />), "headerIcon");
  });

  it("should render the given subtitle prop", () => {
    const subtitle = "subtitle";
    const { getByText } = render(<Panel subtitle={subtitle} />);
    expect(getByText(subtitle)).toHaveClass("headerSubtitle");
  });

  it("should render the title section when title, subtitle, titleIcon or titleAddon is given", () => {
    const { container, rerender } = render(<Panel title="title" />);
    expect(container.querySelector(".header")).toBeInTheDocument();
    rerender(<Panel subtitle="subtitle" />);
    expect(container.querySelector(".header")).toBeInTheDocument();
    rerender(<Panel titleIcon="home" />);
    expect(container.querySelector(".header")).toBeInTheDocument();
    rerender(<Panel titleAddon={<button>addon</button>} />);
    expect(container.querySelector(".header")).toBeInTheDocument();
  });

  it("should render only the given part when title, subtitle, titleIcon or titleAddon is given alone", () => {
    const { container, rerender, queryByText } = render(<Panel title="title" />);
    expect(container.querySelector(".headerTitle")).toBeInTheDocument();

    rerender(<Panel subtitle="subtitle" />);
    expect(container.querySelector(".headerTitle")).not.toBeInTheDocument();
    expect(container.querySelector(".headerSubtitle")).toBeInTheDocument();

    rerender(<Panel titleIcon="home" />);
    expect(container.querySelector(".headerTitle")).not.toBeInTheDocument();
    expect(container.querySelector(".headerSubtitle")).not.toBeInTheDocument();
    expect(container.querySelector(".headerIcon")).toBeInTheDocument();

    rerender(<Panel titleAddon={<button>addon</button>} />);
    expect(container.querySelector(".headerTitle")).not.toBeInTheDocument();
    expect(container.querySelector(".headerSubtitle")).not.toBeInTheDocument();
    expect(container.querySelector(".headerIcon")).not.toBeInTheDocument();
    expect(queryByText("addon")).toBeInTheDocument();
  });

  it("should render a divider under the header action when enableDivider prop is true", () => {
    const { container } = render(<Panel title="title" enableDivider />);
    expect(container.querySelector(".header")).toHaveClass("divider");
  });

  it("should render any element/component given in titleAddon prop", () => {
    const { getByText } = render(<Panel titleAddon={<button>addon</button>} />);
    expect(getByText("addon").parentElement).toHaveClass("header");
  });

  it("should be rendered in the given type prop", () => {
    const { container, rerender } = render(<Panel type="solid" />);
    expect(container.firstElementChild).toHaveClass("solid");
    rerender(<Panel type="elevated" />);
    expect(container.firstElementChild).toHaveClass("elevated");
    rerender(<Panel type="default" />);
    expect(container.firstElementChild).toHaveClass("default");
  });

  it("should render the title in size given in titleSize prop", () => {
    const sizes = ["sm", "md", "lg"] as const;
    for (const size of sizes) {
      const { getByText } = render(<Panel title={size} titleSize={size} />);
      expect(getByText(size).closest(".header")).toHaveClass(size);
    }
  });

  it("should lean the content to the edges when lean is true", () => {
    const { container } = render(<Panel lean />);
    expect(container.firstElementChild).toHaveClass("lean");
  });

  it("should render the children", () => {
    const { getByText } = render(<Panel title="title">Panel Content</Panel>);
    expect(getByText("Panel Content")).toBeInTheDocument();
  });

  it("should render all the titles when title prop is given along with multiple Panel.Title components", () => {
    const { getByText } = render(
      <Panel title="title1">
        <Panel.Title title="title2" />
        <Panel.Title title="title3" />
      </Panel>,
    );
    expect(getByText("title1")).toBeInTheDocument();
    expect(getByText("title2")).toBeInTheDocument();
    expect(getByText("title3")).toBeInTheDocument();
  });

  it("should render the children, right after the title when title prop is given", () => {
    const { getByText } = render(
      <Panel title="title">
        <div>child</div>
      </Panel>,
    );
    const title = getByText("title");
    const child = getByText("child");

    expect(title).toBeInTheDocument();
    expect(child).toBeInTheDocument();

    expect(title.compareDocumentPosition(child)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });
});

describe("Panel.Title", () => {
  it("should be rendered with given title prop", () => {
    const { getByText } = render(<Panel.Title title="Panel Title" />);
    expect(getByText("Panel Title")).toBeInTheDocument();
  });

  it("should be rendered with the given size prop", () => {
    const sizes = ["sm", "md", "lg"] as const;
    for (const size of sizes) {
      const { getByText } = render(<Panel.Title title={size} size={size} />);
      expect(getByText(size).closest(".header")).toHaveClass(size);
    }
  });

  it("should render the icon given in the icon prop", () => {
    runIconPropTest(icon => render(<Panel.Title title="Panel Title" icon={icon} />), "headerIcon");
  });

  it("should render the given subtitle prop", () => {
    const subtitle = "Panel Subtitle";
    const { getByText } = render(<Panel.Title subtitle={subtitle} />);
    expect(getByText(subtitle)).toHaveClass("headerSubtitle");
  });

  it("should render a divider under the title when enableDivider prop is true", () => {
    const { container } = render(<Panel.Title enableDivider />);
    expect(container.querySelector(".header")).toHaveClass("divider");
  });

  it("should render the content given in addon prop", () => {
    const { getByText } = render(<Panel.Title addon={<button>addon</button>} />);
    expect(getByText("addon").parentElement).toHaveClass("header");
  });
});
