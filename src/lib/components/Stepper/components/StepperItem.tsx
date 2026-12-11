import { KeyboardEvent, PropsWithChildren, useCallback, useContext, useLayoutEffect, useRef } from "react";
import Icon from "../../Icon";
import GlobalIconWrapper from "../../Motif/GlobalIconWrapper/GlobalIconWrapper";
import styles from "../Stepper.module.scss";
import { StepperContext } from "@/components/Stepper/StepperContext.tsx";
import { StepperItemInternalProps } from "../types";
import { sanitizeModuleClasses } from "src/utils/cssUtils.ts";

const StepperItem = (props: PropsWithChildren<StepperItemInternalProps>) => {
  const { index, title, icon = "motif_ui", variant: itemVariant, error, disabled } = props;
  const {
    activeStep,
    visitedSteps,
    variant: contextVariant,
    stepType,
    itemOrientation,
    onStepClick,
    goToStep,
  } = useContext(StepperContext)!;

  const variant = itemVariant ?? contextVariant;
  const status = error
    ? "error"
    : index === activeStep
      ? "active"
      : disabled
        ? "disabled"
        : index < activeStep
          ? "completed"
          : visitedSteps.includes(index)
            ? "visited"
            : "upcoming";
  const clickable = status === "completed" || status === "visited";
  const reached = index <= activeStep || visitedSteps.includes(index);

  const itemRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    status === "active" && itemRef.current?.scrollIntoView({ inline: "nearest", block: "nearest", behavior: "smooth" });
  }, [status]);

  const handleClick = useCallback(() => {
    goToStep(index);
    onStepClick?.(index);
  }, [goToStep, onStepClick, index]);

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    e.key === " " && e.preventDefault();
    e.key === "Enter" && handleClick();
  };
  const handleKeyUp = (e: KeyboardEvent<HTMLDivElement>) => e.key === " " && handleClick();

  const itemClasses = sanitizeModuleClasses(styles, "stepItem", variant, status, clickable && "clickable", reached && "reached");
  const stepHeaderClass = sanitizeModuleClasses(styles, "stepHeader", `item-${itemOrientation}`);

  const renderStep = () =>
    stepType === "dot" ? (
      status === "completed" || status === "error" ? (
        <Icon name={status === "completed" ? "check" : "error"} className={styles.dotStatusIcon} />
      ) : (
        <span className={styles.stepIndicator} />
      )
    ) : (
      <span className={styles.stepIndicator}>
        {stepType !== "text" && (status === "completed" || status === "error") ? (
          <Icon className={styles.stepIcon} name={status === "completed" ? "check" : "priority_high"} />
        ) : stepType === "icon" ? (
          <GlobalIconWrapper icon={icon} className={styles.stepIcon} />
        ) : (
          stepType === "number" && <span className={styles.stepNumber}>{index + 1}</span>
        )}
      </span>
    );

  return (
    <div className={itemClasses}>
      <div
        ref={itemRef}
        className={stepHeaderClass}
        {...(status === "active" && { "aria-current": "step" as const })}
        {...(clickable && { role: "button", tabIndex: 0, onClick: handleClick, onKeyDown: handleKeyDown, onKeyUp: handleKeyUp })}
      >
        {stepType !== "text" && renderStep()}
        <span className={styles.title}>{title}</span>
      </div>
    </div>
  );
};

export default StepperItem;
