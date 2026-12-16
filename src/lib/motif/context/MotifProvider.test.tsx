import { act, render } from "@testing-library/react";
import MotifProvider, { useMotifContext } from "./MotifProvider";
import { MotifContextProps } from "../types/contextProps";

const htmlMode = () => document.documentElement.getAttribute("data-mtf-mode");

describe("MotifProvider mode", () => {
  afterEach(() => document.documentElement.removeAttribute("data-mtf-mode"));

  it("should set the mode on <html>", () => {
    render(<MotifProvider mode="dark" />);
    expect(htmlMode()).toBe("dark");
  });

  it("should keep the mode set in HTML when it has none", () => {
    document.documentElement.setAttribute("data-mtf-mode", "dark");
    render(<MotifProvider />);
    expect(htmlMode()).toBe("dark");
  });

  it("should follow its prop", () => {
    const { rerender } = render(<MotifProvider mode="dark" />);
    rerender(<MotifProvider mode="system" />);
    expect(htmlMode()).toBe("system");
  });

  it("should change the mode with setMode and expose it in the context", () => {
    const context: { current?: MotifContextProps } = {};
    const Probe = () => {
      context.current = useMotifContext();
      return null;
    };
    render(
      <MotifProvider mode="light">
        <Probe />
      </MotifProvider>,
    );
    act(() => context.current!.setMode("dark"));
    expect(htmlMode()).toBe("dark");
    expect(context.current!.mode).toBe("dark");
  });

  it("should give the page its previous mode back on unmount", () => {
    document.documentElement.setAttribute("data-mtf-mode", "light");
    const { unmount } = render(<MotifProvider mode="dark" />);
    unmount();
    expect(htmlMode()).toBe("light");
  });
});
