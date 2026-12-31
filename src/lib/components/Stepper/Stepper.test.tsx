import "@testing-library/jest-dom";
import { act, cleanup, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { t, runSnapshotDefaultsAndStandardPropsTest } from "src/utils/testUtils";
import Stepper from "./Stepper";
import useStepper from "./hooks/useStepper";
import { StepperItemProps, StepperProps } from "@/components/Stepper/types.ts";
import { PropsWithRef, StandardPropsWithRef, Variant } from "src/lib/types.ts";

const NEXT = t("g.next");
const PREV = t("g.previous");
const FINISH = t("g.finish");
const stepContent = (step: number) => `Content ${step}`;

const renderExt = (props: PropsWithRef<StepperProps, HTMLDivElement> = {}, itemProps?: StepperItemProps[]) => {
  const items = itemProps?.length ? itemProps : [{ title: "Step 1" }, { title: "Step 2" }, { title: "Step 3" }];

  const renderResult = render(
    <Stepper {...props}>
      {items.map((item, i) => (
        <Stepper.Item key={i} {...item}>{`Content ${i + 1}`}</Stepper.Item>
      ))}
    </Stepper>,
  );

  const getRoot = () => renderResult.container.firstElementChild as HTMLElement;
  const getStepItems = () => renderResult.container.querySelectorAll(".stepItem");

  return {
    getRoot,
    getStepItems,
    ...renderResult,
  };
};

const renderItems = (count: number, disabled: number[] = []) =>
  Array.from({ length: count }, (_, i) => (
    <Stepper.Item key={i} title={`Step ${i + 1}`} disabled={disabled.includes(i)}>
      {stepContent(i + 1)}
    </Stepper.Item>
  ));

const ControlledStepper = ({ initial, count = 3, disabled }: { initial: number; count?: number; disabled?: number[] }) => {
  const state = useStepper(initial);
  return (
    <>
      <span data-testid="hook-step">{state.activeStep}</span>
      <Stepper state={state}>{renderItems(count, disabled)}</Stepper>
    </>
  );
};

const scrollIntoViewMock = jest.fn();
Element.prototype.scrollIntoView = scrollIntoViewMock;
const scrollByMock = jest.fn();
Element.prototype.scrollBy = scrollByMock;

// The list shows x 0–100; every step header sits at x 150–200, past its right edge
const mockStepRects = () =>
  jest.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const [left, right] = this.classList.contains("stepList") ? [0, 100] : this.classList.contains("stepHeader") ? [150, 200] : [0, 0];
    return { left, right, top: 0, bottom: 40, width: right - left, height: 40, x: left, y: 0, toJSON: () => ({}) };
  });

describe("Stepper", () => {
  beforeEach(() => {
    scrollIntoViewMock.mockClear();
    scrollByMock.mockClear();
  });

  runSnapshotDefaultsAndStandardPropsTest((props: StandardPropsWithRef<HTMLDivElement>) => renderExt(props), {
    assertDefaults: ({ container, getRoot }) => {
      // orientation = horizontal
      expect(getRoot()).toHaveClass("horizontal");
      // stepType = number
      expect(getRoot()).toHaveClass("number");
      // itemOrientation = vertical
      expect(getRoot()).toHaveClass("vertical-items");
      // variant = primary
      expect(container.querySelector(".active")).toHaveClass("primary");
    },
  });

  it("should render in the orientation given in orientation prop", () => {
    const { rerender, getRoot } = renderExt({ orientation: "horizontal" });
    expect(getRoot()).toHaveClass("horizontal");

    rerender(
      <Stepper orientation="vertical">
        <Stepper.Item title="Step 1">Content 1</Stepper.Item>
      </Stepper>,
    );
    expect(getRoot()).toHaveClass("vertical");
  });

  it("should the items in the orientation given in itemOrientation prop", () => {
    const { getRoot, rerender } = renderExt({ itemOrientation: "horizontal" });
    expect(getRoot()).toHaveClass("horizontal-items");

    rerender(
      <Stepper itemOrientation="vertical">
        <Stepper.Item title="Step 1">Content 1</Stepper.Item>
      </Stepper>,
    );
    expect(getRoot()).toHaveClass("vertical-items");
  });

  it("should render in the stepType given in stepType prop", () => {
    (["dot", "number", "icon", "text"] as const).forEach(stepType => {
      const { getRoot, unmount } = renderExt({ stepType });
      expect(getRoot()).toHaveClass(stepType);
      unmount();
    });
  });

  it("should render in the variant given in variant prop", () => {
    const variants: Variant[] = ["neutral", "primary", "secondary", "accent", "info", "success", "warning", "danger"];
    variants.forEach(variant => {
      const { container, unmount } = renderExt({ variant });
      expect(container.querySelector(".active")).toHaveClass(variant);
      unmount();
    });
  });

  it("should render step counter when showCount prop is true", () => {
    renderExt();
    expect(screen.queryByText("/ 3")).not.toBeInTheDocument();
    cleanup();

    renderExt({ showCount: true });
    expect(screen.getByText("/ 3")).toBeInTheDocument();
  });

  it("should render the correct initial active step using defaultActiveStep", () => {
    const { getStepItems } = renderExt({ defaultActiveStep: 1 });
    expect(getStepItems()[0]).toHaveClass("completed");
    expect(getStepItems()[1]).toHaveClass("active");
  });

  it("should scroll only the step list to bring the active step into view", () => {
    const rects = mockStepRects();
    const { container } = renderExt({ defaultActiveStep: 1 });

    expect(scrollByMock).toHaveBeenCalledWith({ left: 100, top: 0, behavior: "smooth" });
    expect(scrollByMock.mock.instances[0]).toBe(container.querySelector(".stepList"));
    expect(scrollIntoViewMock).not.toHaveBeenCalled();
    rects.mockRestore();
  });

  it("should scroll the step list to the newly active step after navigating", () => {
    const rects = mockStepRects();
    const { container } = renderExt();
    scrollByMock.mockClear();

    fireEvent.click(screen.getByText(NEXT));

    expect(scrollByMock).toHaveBeenCalledWith({ left: 100, top: 0, behavior: "smooth" });
    expect(scrollByMock.mock.instances[scrollByMock.mock.instances.length - 1]).toBe(container.querySelector(".stepList"));
    expect(scrollIntoViewMock).not.toHaveBeenCalled();
    rects.mockRestore();
  });

  it("should clamp defaultActiveStep to valid range", () => {
    const { getStepItems, unmount } = renderExt({ defaultActiveStep: -1 });
    expect(getStepItems()[0]).toHaveClass("active");
    unmount();

    const { getStepItems: getHighStepItems } = renderExt({ defaultActiveStep: 99 });
    expect(getHighStepItems()[2]).toHaveClass("active");
  });

  it("should initialize the maximum reached step with the clamped active step", () => {
    const { getStepItems } = renderExt({ defaultActiveStep: 99 });
    expect(getStepItems()[2]).not.toHaveClass("visited");
  });

  it("should render step content of the active step only", () => {
    renderExt();
    expect(screen.getByText("Content 1")).toBeInTheDocument();
    expect(screen.queryByText("Content 2")).not.toBeInTheDocument();
  });

  it("should call onStepChange with correct index when navigation occurs", () => {
    const onStepChange = jest.fn();
    renderExt({ onStepChange });
    fireEvent.click(screen.getByText(NEXT));
    expect(onStepChange).toHaveBeenCalledWith(1);
  });

  it("should call onNextClick when the next button is clicked", () => {
    const onNextClick = jest.fn();
    renderExt({ onNextClick });
    fireEvent.click(screen.getByText(NEXT));
    expect(onNextClick).toHaveBeenCalledTimes(1);
  });

  it("should not automatically navigate when onNextClick is provided", () => {
    renderExt({ onNextClick: jest.fn() });
    fireEvent.click(screen.getByText(NEXT));
    expect(screen.getByText("Content 1")).toBeInTheDocument();
    expect(screen.queryByText("Content 2")).not.toBeInTheDocument();
  });

  it("should call onPrevClick when the previous button is clicked", () => {
    const onPrevClick = jest.fn();
    renderExt({ defaultActiveStep: 1, onPrevClick });
    fireEvent.click(screen.getByText(PREV));
    expect(onPrevClick).toHaveBeenCalledTimes(1);
  });

  it("should not automatically navigate when onPrevClick is provided", () => {
    renderExt({ defaultActiveStep: 1, onPrevClick: jest.fn() });
    fireEvent.click(screen.getByText(PREV));
    expect(screen.getByText("Content 2")).toBeInTheDocument();
    expect(screen.queryByText("Content 1")).not.toBeInTheDocument();
  });

  it("should call onFinishClick when the finish button is clicked on the last step", () => {
    const onFinishClick = jest.fn();
    renderExt({ defaultActiveStep: 2, onFinishClick });
    fireEvent.click(screen.getByText(FINISH));
    expect(onFinishClick).toHaveBeenCalledTimes(1);
  });

  it("should navigate to next step when the next button is clicked", () => {
    renderExt();
    expect(screen.getByText("Content 1")).toBeInTheDocument();
    fireEvent.click(screen.getByText(NEXT));
    expect(screen.getByText("Content 2")).toBeInTheDocument();
  });

  it("should navigate to previous step when the previous button is clicked", () => {
    renderExt({ defaultActiveStep: 1 });
    expect(screen.getByText("Content 2")).toBeInTheDocument();
    fireEvent.click(screen.getByText(PREV));
    expect(screen.getByText("Content 1")).toBeInTheDocument();
  });

  it("should disable previous button on first step", () => {
    renderExt();
    expect(screen.getByText(PREV).closest("button")).toBeDisabled();
  });

  it("should show the finish button instead of the next on last step", () => {
    renderExt({ defaultActiveStep: 2 });
    expect(screen.getByText(FINISH)).toBeInTheDocument();
    expect(screen.queryByText(NEXT)).not.toBeInTheDocument();
  });

  it("should use finishButtonLabel prop to override the finish button label", () => {
    renderExt({ defaultActiveStep: 2, finishButtonLabel: "Submit" });
    expect(screen.getByText("Submit")).toBeInTheDocument();
    expect(screen.queryByText(FINISH)).not.toBeInTheDocument();
  });

  it("should show the finish button instead of the next when all remaining steps are disabled", () => {
    renderExt({}, [{ title: "Step 1" }, { title: "Step 2", disabled: true }, { title: "Step 3", disabled: true }]);
    expect(screen.getByText(FINISH)).toBeInTheDocument();
  });

  it("should skip disabled steps when navigating with the navigation buttons", () => {
    const steps = [{ title: "Step 1" }, { title: "Step 2", disabled: true }, { title: "Step 3" }];

    const { getStepItems: nextGetStepItems } = renderExt({}, steps);
    fireEvent.click(screen.getByText(NEXT));
    expect(nextGetStepItems()[2]).toHaveClass("active");

    cleanup();

    const { getStepItems: prevGetStepItems } = renderExt({ defaultActiveStep: 2 }, steps);
    fireEvent.click(screen.getByText(PREV));
    expect(prevGetStepItems()[0]).toHaveClass("active");
  });

  it("should render a disabled step in error as error", () => {
    const { getStepItems } = renderExt({}, [{ title: "Step 1" }, { title: "Step 2", error: true, disabled: true }, { title: "Step 3" }]);
    expect(getStepItems()[1]).toHaveClass("error");
    expect(getStepItems()[1]).not.toHaveClass("disabled");
  });

  it("should not mark a disabled step as completed even when active step is beyond it", () => {
    const { getStepItems } = renderExt({ defaultActiveStep: 2 }, [
      { title: "Step 1" },
      { title: "Step 2", disabled: true },
      { title: "Step 3" },
    ]);
    expect(getStepItems()[1]).not.toHaveClass("completed");
    expect(getStepItems()[1]).toHaveClass("disabled");
  });

  it("should render the steps not reached yet as upcoming", () => {
    const { getStepItems } = renderExt();
    expect(getStepItems()[0]).not.toHaveClass("upcoming");
    expect(getStepItems()[1]).toHaveClass("upcoming");
    expect(getStepItems()[2]).toHaveClass("upcoming");
  });

  it("should mark only the active step as the current step", () => {
    const { container } = renderExt({ defaultActiveStep: 1 });
    const headers = container.querySelectorAll(".stepHeader");
    expect(headers[0]).not.toHaveAttribute("aria-current");
    expect(headers[1]).toHaveAttribute("aria-current", "step");
    expect(headers[2]).not.toHaveAttribute("aria-current");
  });

  it("should render Stepper.Item as disabled when disabled prop is set true for the item", () => {
    const { getStepItems } = renderExt({}, [{ title: "Step 1", disabled: true }, { title: "Step 2" }]);
    expect(getStepItems()[0]).toHaveClass("disabled");
  });

  it("should render Stepper.Item as errored when error prop is set true for the item", () => {
    const { getStepItems } = renderExt({}, [{ title: "Step 1", error: true }, { title: "Step 2" }]);
    expect(getStepItems()[0]).toHaveClass("error");
  });

  it("should make completed steps clickable", () => {
    const onStepChange = jest.fn();
    const { getStepItems } = renderExt({ defaultActiveStep: 2, onStepChange });

    const firstStep = getStepItems()[0];

    expect(firstStep).toHaveClass("clickable");
    fireEvent.click(firstStep.querySelector(".stepHeader")!);
    expect(onStepChange).toHaveBeenCalledWith(0);
  });

  it("should make previously reached steps visited and clickable", () => {
    const onStepChange = jest.fn();
    const { getStepItems } = renderExt({ onStepChange });

    fireEvent.click(screen.getByText(NEXT));
    fireEvent.click(screen.getByText(NEXT));
    fireEvent.click(screen.getByText(PREV));

    expect(getStepItems()[1]).toHaveClass("active");
    expect(getStepItems()[2]).toHaveClass("visited", "clickable");

    fireEvent.click(getStepItems()[2].querySelector(".stepHeader")!);
    expect(onStepChange).toHaveBeenCalledWith(2);
  });

  it("should make a clickable step a button reachable with the keyboard, going to it on Enter and Space", () => {
    const onStepChange = jest.fn();
    const { container } = renderExt({ defaultActiveStep: 2, onStepChange });
    const [first, second, active] = Array.from(container.querySelectorAll(".stepHeader"));
    expect(first).toHaveAttribute("role", "button");
    expect(first).toHaveAttribute("tabIndex", "0");
    expect(active).not.toHaveAttribute("role");
    expect(active).not.toHaveAttribute("tabIndex");

    fireEvent.keyDown(second, { key: " " });
    expect(onStepChange).not.toHaveBeenCalled();
    fireEvent.keyUp(second, { key: " " });
    expect(onStepChange).toHaveBeenLastCalledWith(1);

    fireEvent.keyDown(first, { key: "Enter" });
    expect(onStepChange).toHaveBeenLastCalledWith(0);
  });

  it("should not make disabled steps clickable", () => {
    const { getStepItems } = renderExt({ defaultActiveStep: 2 }, [
      { title: "Step 1" },
      { title: "Step 2", disabled: true },
      { title: "Step 3" },
    ]);
    expect(getStepItems()[1]).not.toHaveClass("clickable");
  });

  it("should call onStepClick when a completed step header is clicked", () => {
    const onStepClick = jest.fn();
    const { container } = renderExt({ defaultActiveStep: 2, onStepClick });
    fireEvent.click(container.querySelectorAll(".stepHeader")[0]);
    expect(onStepClick).toHaveBeenCalledWith(0);
  });

  it("should use the useStepper state when controlled with the state prop", () => {
    const { result } = renderHook(() => useStepper(1));
    const { container } = render(
      <Stepper state={result.current}>
        <Stepper.Item title="Step 1">Content 1</Stepper.Item>
        <Stepper.Item title="Step 2">Content 2</Stepper.Item>
        <Stepper.Item title="Step 3">Content 3</Stepper.Item>
      </Stepper>,
    );
    const stepItems = container.querySelectorAll(".stepItem");
    expect(stepItems[1]).toHaveClass("active");
  });

  it("should update the useStepper state when navigating in controlled usage", () => {
    const { result } = renderHook(() => useStepper());
    render(
      <Stepper state={result.current}>
        <Stepper.Item title="Step 1">Content 1</Stepper.Item>
        <Stepper.Item title="Step 2">Content 2</Stepper.Item>
      </Stepper>,
    );
    fireEvent.click(screen.getByText(NEXT));
    expect(result.current.activeStep).toBe(1);
  });

  it("should auto-correct a controlled active step that lands on a disabled step", async () => {
    const { result } = renderHook(() => useStepper(1));
    render(
      <Stepper state={result.current}>
        <Stepper.Item title="Step 1">Content 1</Stepper.Item>
        <Stepper.Item title="Step 2" disabled>
          Content 2
        </Stepper.Item>
        <Stepper.Item title="Step 3">Content 3</Stepper.Item>
      </Stepper>,
    );
    await act(async () => {});
    expect(result.current.activeStep).toBe(2);
  });

  it("should move a controlled Stepper to the next enabled step when the active step becomes disabled", () => {
    const { rerender } = render(<ControlledStepper initial={1} />);
    rerender(<ControlledStepper initial={1} disabled={[1]} />);
    expect(screen.getByText(stepContent(3))).toBeInTheDocument();
    expect(screen.getByTestId("hook-step").textContent).toBe("2");
  });

  it("should move a controlled Stepper to the last step when the step count shrinks", () => {
    const { rerender } = render(<ControlledStepper initial={3} count={4} />);
    rerender(<ControlledStepper initial={3} count={2} />);
    expect(screen.getByText(stepContent(2))).toBeInTheDocument();
    expect(screen.getByTestId("hook-step").textContent).toBe("1");
  });

  it("should move an uncontrolled Stepper to the last step and drop out of range visited steps when the step count shrinks", () => {
    const { container, rerender } = render(<Stepper defaultActiveStep={3}>{renderItems(4)}</Stepper>);
    rerender(<Stepper defaultActiveStep={3}>{renderItems(2)}</Stepper>);
    expect(screen.getByText(stepContent(2))).toBeInTheDocument();

    rerender(<Stepper defaultActiveStep={3}>{renderItems(4)}</Stepper>);
    const stepItems = container.querySelectorAll(".stepItem");
    expect(stepItems[1]).toHaveClass("active");
    expect(stepItems[3]).not.toHaveClass("visited");
  });

  it("should start on the next enabled step without visiting a disabled defaultActiveStep", () => {
    const { container, rerender } = render(<Stepper defaultActiveStep={1}>{renderItems(3, [1])}</Stepper>);
    expect(screen.getByText(stepContent(3))).toBeInTheDocument();

    fireEvent.click(screen.getByText(PREV));
    rerender(<Stepper defaultActiveStep={1}>{renderItems(3)}</Stepper>);
    const stepItems = container.querySelectorAll(".stepItem");
    expect(stepItems[0]).toHaveClass("active");
    expect(stepItems[1]).not.toHaveClass("visited");
    expect(stepItems[2]).toHaveClass("visited");
  });

  it("should render the steps before defaultActiveStep as visited after going back", () => {
    const { getStepItems } = renderExt({ defaultActiveStep: 2 });
    fireEvent.click(screen.getByText("Step 1"));
    expect(getStepItems()[0]).toHaveClass("active");
    expect(getStepItems()[1]).toHaveClass("visited");
  });

  it("should render the steps skipped by a controlled jump as visited after going back", () => {
    const { result } = renderHook(() => useStepper());
    const { container, rerender } = render(<Stepper state={result.current}>{renderItems(3)}</Stepper>);
    rerender(<Stepper state={{ ...result.current, activeStep: 2 }}>{renderItems(3)}</Stepper>);
    rerender(<Stepper state={{ ...result.current, activeStep: 0 }}>{renderItems(3)}</Stepper>);
    expect(container.querySelectorAll(".stepItem")[1]).toHaveClass("visited");
  });

  it("should not render a disabled step skipped by defaultActiveStep as visited once it is enabled", () => {
    const { container, rerender } = render(<Stepper defaultActiveStep={2}>{renderItems(3, [1])}</Stepper>);
    fireEvent.click(screen.getByText(PREV));
    rerender(<Stepper defaultActiveStep={2}>{renderItems(3)}</Stepper>);
    const stepItems = container.querySelectorAll(".stepItem");
    expect(stepItems[0]).toHaveClass("active");
    expect(stepItems[1]).toHaveClass("upcoming");
  });

  it("should render no active step while all steps are disabled and recover when they are enabled", () => {
    const { container, rerender } = render(<Stepper showCount>{renderItems(3)}</Stepper>);
    rerender(<Stepper showCount>{renderItems(3, [0, 1, 2])}</Stepper>);
    expect(container.querySelector(".active")).not.toBeInTheDocument();
    expect(container.querySelector(".stepContent")).not.toBeInTheDocument();
    expect(container.querySelector(".stepCount")?.textContent).toBe("0 / 3");

    rerender(<Stepper showCount>{renderItems(3)}</Stepper>);
    expect(screen.getByText(stepContent(1))).toBeInTheDocument();
    expect(container.querySelector(".stepCount")?.textContent).toBe("1 / 3");
  });

  it("should not call onStepChange when the active step is corrected automatically", () => {
    const onStepChange = jest.fn();
    const { getStepItems } = renderExt({ defaultActiveStep: 1, onStepChange }, [
      { title: "Step 1" },
      { title: "Step 2", disabled: true },
      { title: "Step 3" },
    ]);
    expect(getStepItems()[2]).toHaveClass("active");
    expect(onStepChange).not.toHaveBeenCalled();
  });

  it("should not render navigation buttons when hideNavigation is true", () => {
    renderExt({ hideNavigation: true });
    expect(screen.queryByText(PREV)).not.toBeInTheDocument();
    expect(screen.queryByText(NEXT)).not.toBeInTheDocument();
  });
});

describe("useStepper", () => {
  it("should initialise with defaultActiveStep", () => {
    const { result } = renderHook(() => useStepper(2));
    expect(result.current.activeStep).toBe(2);
  });

  it("should clamp negative defaultActiveStep to 0", () => {
    const { result } = renderHook(() => useStepper(-5));
    expect(result.current.activeStep).toBe(0);
  });

  it("should default to step 0 when no defaultActiveStep is given", () => {
    const { result } = renderHook(() => useStepper());
    expect(result.current.activeStep).toBe(0);
  });

  it("should update activeStep when goToStep is called", () => {
    const { result } = renderHook(() => useStepper());
    act(() => result.current.goToStep(2));
    expect(result.current.activeStep).toBe(2);
  });

  it("should not go below 0 with goToStep", () => {
    const { result } = renderHook(() => useStepper());
    act(() => result.current.goToStep(-5));
    expect(result.current.activeStep).toBe(0);
  });

  it("should increment activeStep by 1 when goToNextStep is called", () => {
    const { result } = renderHook(() => useStepper());
    act(() => result.current.goToNextStep());
    expect(result.current.activeStep).toBe(1);
  });

  it("should decrement activeStep by 1 when goToPrevStep is called", () => {
    const { result } = renderHook(() => useStepper(2));
    act(() => result.current.goToPrevStep());
    expect(result.current.activeStep).toBe(1);
  });

  it("should not go below 0 with goToPrevStep", () => {
    const { result } = renderHook(() => useStepper(0));
    act(() => result.current.goToPrevStep());
    expect(result.current.activeStep).toBe(0);
  });

  it("should store step data via setStepData and retrieve it via stepData", () => {
    const { result } = renderHook(() => useStepper());
    act(() => result.current.setStepData(0, { name: "John" }));
    expect(result.current.stepData[0]).toEqual({ name: "John" });
  });

  it("should merge step data on subsequent setStepData calls for the same step", () => {
    const { result } = renderHook(() => useStepper());
    act(() => result.current.setStepData(0, { name: "John" }));
    act(() => result.current.setStepData(0, { age: 30 }));
    expect(result.current.stepData[0]).toEqual({ name: "John", age: 30 });
  });

  it("should store data independently for different step indices", () => {
    const { result } = renderHook(() => useStepper());
    act(() => result.current.setStepData(0, { name: "John" }));
    act(() => result.current.setStepData(1, { city: "Istanbul" }));
    expect(result.current.stepData[0]).toEqual({ name: "John" });
    expect(result.current.stepData[1]).toEqual({ city: "Istanbul" });
  });

  it("should initialise with empty stepData", () => {
    const { result } = renderHook(() => useStepper());
    expect(result.current.stepData).toEqual({});
  });
});
