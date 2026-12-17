"use client";

import { useContext, useRef, useState } from "react";
import DropdownMenu from "@/components/Motif/DropdownMenu/DropdownMenu";
import { DateRangePickerContext } from "@/components/DateRangePicker/context/DateRangePickerProvider";
import styles from "@/components/DateRangePicker/DateRangePicker.module.scss";
import { getMonthsAroundDate } from "@/components/DateRangePicker/helper";
import useAnchoredOverlay from "../../../hooks/useAnchoredOverlay";

const days = [1, 7, 30, 180, 365] as const;

const DaysDropdown = () => {
  const { locale, size, setMonths, today, setDateCouple, onDateChange, getDaysOfMonth } = useContext(DateRangePickerContext);
  const [label, setLabel] = useState(locale.choose);

  const anchorRef = useRef<HTMLButtonElement>(null);
  const overlay = useAnchoredOverlay({
    anchorRef,
    placement: "bottomRight",
    toggleOnAnchorClick: true,
    tabBridge: true,
    closeOnOutsideClick: true,
    closeOnEscape: true,
  });

  const changeHandler = (label: string, days: number) => {
    const prevDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() - days + 1);
    setMonths(getMonthsAroundDate(prevDate, getDaysOfMonth));
    setDateCouple([prevDate, today]);
    onDateChange?.([prevDate, today]);
    setLabel(label);
    overlay.hide();
  };

  return (
    <>
      <DropdownMenu.Button
        ref={anchorRef}
        size={size}
        shape="solid"
        variant="neutral"
        open={overlay.open}
        label={label}
        className={styles.rangeSelectDropdown}
      />
      <DropdownMenu overlay={overlay} size={size} spacing="callout" data-testid="daysDropdownMenu">
        {days.map(day => {
          const dayLabel = day === 1 ? locale.today : `${locale.last} ${day} ${locale.days}`;
          return <DropdownMenu.Item key={day} label={dayLabel} onClick={() => changeHandler(dayLabel, day)} />;
        })}
      </DropdownMenu>
    </>
  );
};

export default DaysDropdown;
