"use client";

import styles from "./InputDate.module.scss";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { InputDateProps } from "./types";
import { useRegisterFormField } from "@/components/Form/context/useRegisterFormField";
import DatePicker from "@/components/DatePicker";
import useAnchoredOverlay from "../../hooks/useAnchoredOverlay";
import { formatDate, parseDate, resolveDateFormat } from "@/components/InputDate/helper";
import { dateToPickerValue, pickerValueToDate } from "@/components/DatePicker/components/helper";
import { DatePickerValueMap, DatePickerType } from "@/components/DatePicker/types";
import { PropsWithRef } from "../../types";
import { InputValue } from "../Form/types";
import { sanitizeModuleRootClasses } from "src/utils/cssUtils.ts";
import { isNullOrEmptyString } from "../../../utils/utils";
import { mergeRefs } from "../../../utils/reactUtils";
import InputText from "@/components/Motif/InputText/InputText";
import usePropsWithThemeDefaults from "../../motif/hooks/usePropsWithThemeDefaults";
import { useDateLocale } from "src/i18n/useDateLocale.ts";
import { MotifIcon } from "../Motif/Icon";

const pickerSizeMap = {
  xs: "xs",
  sm: "xs",
  md: "sm",
  lg: "md",
} as const;

const InputDate = (p: PropsWithRef<InputDateProps, HTMLDivElement>) => {
  const props = usePropsWithThemeDefaults("InputDate", p);
  const {
    editable,
    pill,
    value,
    onChange,
    ref,
    overlayRef,
    style,
    className,
    locale: propsLocale,
    firstDayOfWeek,
    icon,
    pickerType = "date",
  } = props;
  const format = useMemo(() => resolveDateFormat(props.format, pickerType), [pickerType, props.format]);
  const locale = useDateLocale(propsLocale);

  const placeholder = useMemo(
    () => props.placeholder ?? format.order.map(o => format[`${o}Format`]).join(format.delimiter),
    [format, props.placeholder],
  );

  const [itemValue, setItemValue] = useState<Date | undefined>(() =>
    pickerValueToDate(value as DatePickerValueMap[DatePickerType] | undefined, pickerType),
  );
  const [typedValue, setTypedValue] = useState<string>(formatDate(itemValue, format, locale));
  const [isValueValid, setIsValueValid] = useState(!!value);

  const valueStateSetter = useCallback(
    (date?: Date) => {
      setItemValue(date);
      setTypedValue(formatDate(date, format, locale));
    },
    [format, locale],
  );

  const { size, error, readOnly, success, disabled, onFormFieldValueUpdate, name } = useRegisterFormField({
    props,
    defaultValue: undefined,
    valueStateSetter,
  });

  const innerRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMemo(() => mergeRefs(innerRef, ref), [ref]);

  const pickerCloseHandler = useCallback(() => !isValueValid && setTypedValue(""), [isValueValid]);

  const {
    attached,
    style: pickerStyle,
    overlayRef: pickerRef,
    show,
    hide,
  } = useAnchoredOverlay({
    anchorRef: innerRef,
    overlayRef,
    placement: "bottomLeft",
    onClose: pickerCloseHandler,
    closeOnOutsideClick: true,
    tabBridge: true,
    closeOnEscape: true,
    inactive: disabled || readOnly,
  });

  useEffect(() => {
    const date = pickerValueToDate(value as DatePickerValueMap[DatePickerType] | undefined, pickerType);
    setItemValue(date);
    setTypedValue(formatDate(date, format, locale));
    setIsValueValid(!!date);
    onFormFieldValueUpdate?.(value);
  }, [format, locale, onFormFieldValueUpdate, pickerType, value]);

  const applyChanges = useCallback(
    (date?: Date) => {
      setItemValue(date);
      const pickerValue = dateToPickerValue(date, pickerType);
      onFormFieldValueUpdate?.(pickerValue);
      onChange?.(pickerValue);
    },
    [onChange, onFormFieldValueUpdate, pickerType],
  );

  const onInputChange = useCallback(
    (value?: InputValue) => {
      const typedValue = value as string;
      setTypedValue(typedValue);

      // if there is a change in validation status
      const validatedDate = parseDate(typedValue, format, locale, pickerType);
      if (isValueValid !== !!validatedDate || (!!validatedDate && itemValue?.getTime() !== validatedDate.getTime())) {
        setIsValueValid(!!validatedDate);
        applyChanges(validatedDate);
      }
    },
    [applyChanges, format, isValueValid, itemValue, locale, pickerType],
  );

  const dateChangeHandler = useCallback(
    (pickerValue?: DatePickerValueMap[DatePickerType]) => {
      const date = pickerValueToDate(pickerValue, pickerType);
      applyChanges(date);
      setTypedValue(formatDate(date, format, locale));
      setIsValueValid(true);
      hide();
    },
    [applyChanges, format, hide, locale, pickerType],
  );

  const clearClickHandler = useCallback(() => hide(), [hide]);

  const pickerShowHandler = useCallback(() => {
    !readOnly && !disabled && show();
  }, [disabled, readOnly, show]);

  const classNames = sanitizeModuleRootClasses(styles, className);

  return (
    <>
      <InputText
        ref={mergedRef}
        className={classNames}
        style={style}
        iconLeft={isNullOrEmptyString(icon) ? undefined : (icon ?? <MotifIcon name="calendar_month" size={size} />)}
        clearable
        name={name}
        size={size}
        pill={pill}
        placeholder={placeholder}
        success={success}
        error={error}
        disabled={disabled}
        readOnly={readOnly}
        disableTyping={!editable}
        value={typedValue}
        onChange={onInputChange}
        onClick={pickerShowHandler}
        onFocus={pickerShowHandler}
        onClearClick={clearClickHandler}
      />
      {attached &&
        createPortal(
          <DatePicker
            ref={pickerRef}
            firstDayOfWeek={firstDayOfWeek}
            removeActionButtons
            variant="bordered"
            size={pickerSizeMap[size]}
            pickerType={pickerType}
            value={dateToPickerValue(itemValue, pickerType)}
            onDateChange={dateChangeHandler}
            className={styles.datePicker}
            style={pickerStyle}
            locale={locale}
          />,
          document.body,
        )}
    </>
  );
};

InputDate.displayName = "InputDate";
export default InputDate;
