import { fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useRef } from "react";
import { OverlaySurface, SurfaceContext, SurfaceProvider, useSurface } from "./SurfaceContext";
import Dropdown from "../../components/Dropdown";
import Select from "../../components/Select";
import Tooltip from "../../components/Tooltip";
import Popover from "../../components/Popover";
import Carousel from "../../components/Carousel";
import NavBar from "../../components/NavBar";
import MenuList from "../../components/MenuList";
import InputDate from "../../components/InputDate";
import Button from "../../components/Button";
import Modal from "../../components/Modal";

const Probe = () => <span data-testid="probe">{useSurface() ?? "none"}</span>;

describe("SurfaceContext", () => {
  it("should have no surface outside a provider", () => {
    render(<Probe />);
    expect(screen.getByTestId("probe")).toHaveTextContent("none");
  });

  it("should give the nearest surface, and keep the outer one when a provider has none", () => {
    render(
      <SurfaceProvider surface="opposite">
        <SurfaceProvider>
          <Probe />
        </SurfaceProvider>
        <SurfaceProvider surface="light">
          <Probe />
        </SurfaceProvider>
      </SurfaceProvider>,
    );
    const [inherited, nearest] = screen.getAllByTestId("probe");
    expect(inherited).toHaveTextContent("opposite");
    expect(nearest).toHaveTextContent("light");
  });

  it("should render an overlay alone without a surface, and in a box-less wrapper with one", () => {
    const { container, rerender } = render(
      <OverlaySurface>
        <div data-testid="overlay" />
      </OverlaySurface>,
    );
    expect(container.firstElementChild).toBe(screen.getByTestId("overlay"));

    rerender(
      <SurfaceContext value="opposite">
        <OverlaySurface>
          <div data-testid="overlay" />
        </OverlaySurface>
      </SurfaceContext>,
    );
    const wrapper = screen.getByTestId("overlay").parentElement;
    expect(wrapper).toHaveAttribute("data-mtf-surface", "opposite");
    expect(wrapper).toHaveStyle({ display: "contents" });
  });

  describe("providers", () => {
    it("should provide opposite from an opposite NavBar", () => {
      render(<NavBar variant="opposite" logoSlot={<Probe />} />);
      expect(screen.getByTestId("probe")).toHaveTextContent("opposite");
    });

    it("should provide opposite from an opposite MenuList", () => {
      render(<MenuList variant="opposite" items={[{ label: "Home", icon: "home" }]} footer={<Probe />} />);
      expect(screen.getByTestId("probe")).toHaveTextContent("opposite");
    });

    it("should provide the content's scheme from a Carousel", () => {
      render(
        <Carousel colorScheme="light">
          <Carousel.Item>
            <Probe />
          </Carousel.Item>
        </Carousel>,
      );
      expect(screen.getByTestId("probe")).toHaveTextContent("dark");
    });

    it("should provide opposite from an inverseColors Popover, and pass the outer surface through otherwise", () => {
      const WithPopover = ({ inverseColors }: { inverseColors?: boolean }) => {
        const anchorRef = useRef<HTMLButtonElement>(null);
        return (
          <>
            <button ref={anchorRef}>anchor</button>
            <Popover anchorRef={anchorRef} open inverseColors={inverseColors}>
              <Probe />
            </Popover>
          </>
        );
      };
      const { rerender } = render(<WithPopover inverseColors />);
      expect(screen.getByTestId("probe")).toHaveTextContent("opposite");

      rerender(
        <SurfaceContext value="light">
          <WithPopover />
        </SurfaceContext>,
      );
      expect(screen.getByTestId("probe")).toHaveTextContent("light");
    });
  });

  it("should give a page-level overlay's content the page's mode, not the surface around it", () => {
    render(
      <Carousel colorScheme="light">
        <Carousel.Item>
          <Modal open title="Modal">
            <Select data={[{ label: "One", value: "1" }]} />
            <Tooltip text="Help">
              <Button label="Anchor" />
            </Tooltip>
          </Modal>
        </Carousel.Item>
      </Carousel>,
    );
    fireEvent.click(screen.getByRole("combobox"));
    expect(screen.getByRole("listbox")).not.toHaveAttribute("data-mtf-surface");
    fireEvent.mouseEnter(screen.getByRole("button", { name: "Anchor" }));
    expect(screen.getByTestId("tooltipItem")).not.toHaveAttribute("data-mtf-surface");
  });

  describe("overlays repeat the surface on their root", () => {
    const inOpposite = (ui: React.ReactNode) => render(<SurfaceContext value="opposite">{ui}</SurfaceContext>);

    it("should set it on the Dropdown menu, and nothing without a surface", () => {
      const { unmount } = render(<Dropdown label="Menu" items={[{ label: "Home" }]} />);
      fireEvent.click(screen.getByText("Menu"));
      expect(screen.getByTestId("dropdown-menu")).not.toHaveAttribute("data-mtf-surface");
      unmount();

      inOpposite(<Dropdown label="Menu" items={[{ label: "Home" }]} />);
      fireEvent.click(screen.getByText("Menu"));
      expect(screen.getByTestId("dropdown-menu")).toHaveAttribute("data-mtf-surface", "opposite");
    });

    it("should set it on the Select list", () => {
      inOpposite(<Select data={[{ label: "One", value: "1" }]} />);
      fireEvent.click(screen.getByRole("combobox"));
      expect(screen.getByRole("listbox").parentElement).toHaveAttribute("data-mtf-surface", "opposite");
    });

    it("should set it on the Tooltip", () => {
      inOpposite(
        <Tooltip text="Help">
          <Button label="Anchor" />
        </Tooltip>,
      );
      fireEvent.mouseEnter(screen.getByRole("button"));
      expect(screen.getByTestId("tooltipItem")).toHaveAttribute("data-mtf-surface", "opposite");
    });

    it("should wrap a picker in the surface", async () => {
      const { container } = inOpposite(<InputDate />);
      await userEvent.click(container.querySelector("input")!);
      expect(screen.getByTestId("Picker").closest("[data-mtf-surface]")).toHaveAttribute("data-mtf-surface", "opposite");
    });
  });
});
