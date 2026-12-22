import { act, render } from "@testing-library/react";
import MotifProvider, { useMotifContext } from "./MotifProvider";
import { MotifContextProps } from "../types/contextProps";

const htmlMode = () => document.documentElement.getAttribute("data-mtf-color-mode");

describe("MotifProvider colorMode", () => {
  afterEach(() => document.documentElement.removeAttribute("data-mtf-color-mode"));

  it("should set the mode on <html>", () => {
    render(<MotifProvider colorMode="dark" />);
    expect(htmlMode()).toBe("dark");
  });

  it("should keep the mode set in HTML when it has none", () => {
    document.documentElement.setAttribute("data-mtf-color-mode", "dark");
    render(<MotifProvider />);
    expect(htmlMode()).toBe("dark");
  });

  it("should follow its prop", () => {
    const { rerender } = render(<MotifProvider colorMode="dark" />);
    rerender(<MotifProvider colorMode="system" />);
    expect(htmlMode()).toBe("system");
  });

  it("should change the mode with setColorMode and expose it in the context", () => {
    const context: { current?: MotifContextProps } = {};
    const Probe = () => {
      context.current = useMotifContext();
      return null;
    };
    render(
      <MotifProvider colorMode="light">
        <Probe />
      </MotifProvider>,
    );
    act(() => context.current!.setColorMode("dark"));
    expect(htmlMode()).toBe("dark");
    expect(context.current!.colorMode).toBe("dark");
  });

  it("should give the page its previous mode back on unmount", () => {
    document.documentElement.setAttribute("data-mtf-color-mode", "light");
    const { unmount } = render(<MotifProvider colorMode="dark" />);
    unmount();
    expect(htmlMode()).toBe("light");
  });
});
