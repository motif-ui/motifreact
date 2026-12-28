"use client";

import styles from "./Select.module.scss";
import GlobalIconWrapper from "../Motif/GlobalIconWrapper/GlobalIconWrapper";
import type { MouseEvent } from "react";
import { Fragment, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { SelectGroupItem, SelectItem, SelectProps } from "./types";
import SelectLi from "@/components/Select/SelectLi";
import SelectedItem from "@/components/Select/components/SelectedItem";
import NativeSelect from "@/components/Select/components/NativeSelect";
import { filterItems, flattenItems, getFilterableValue } from "@/components/Select/helper";
import { useRegisterFormField } from "@/components/Form/context/useRegisterFormField";
import useDeepCompareEffect from "use-deep-compare-effect";
import { PropsWithRef } from "../../types";
import { MotifIcon } from "@/components/Motif/Icon";
import usePropsWithThemeDefaults from "../../motif/hooks/usePropsWithThemeDefaults";
import { sanitizeModuleClasses, sanitizeModuleRootClasses } from "../../../utils/cssUtils";
import ProgressCircle from "@/components/ProgressCircle";
import { hasOwn, isNotAvailable } from "../../../utils/utils";
import { useMotifContext } from "src/lib/motif/context/MotifProvider";
import useAnchoredOverlay from "../../hooks/useAnchoredOverlay";
import useMediaQuery, { mediaQueries } from "../../hooks/useMediaQuery";
import { useSurface } from "../../motif/context/SurfaceContext";

const loaderSizeMap = {
  xs: "xs",
  sm: "sm",
  md: "sm",
  lg: "sm",
} as const;

const Select = (p: PropsWithRef<SelectProps, HTMLDivElement>) => {
  const { t, locale } = useMotifContext();
  const props = usePropsWithThemeDefaults("Select", p);
  const surface = useSurface();
  const touch = useMediaQuery(mediaQueries.touch);
  const native = props.native && touch;
  const filterable = !native && props.filterable;
  const {
    data = [],
    icon,
    placeholder = t("g.selectPlease"),
    multiple,
    loading,
    className,
    style,
    value = multiple ? [] : undefined,
    onChange,
    ref: outerRef,
    overlayRef,
  } = props;
  const [selectedItems, setSelectedItems] = useState<SelectItem[]>();
  const { size, error, readOnly, success, disabled, onFormFieldValueUpdate, name } = useRegisterFormField({
    props,
    defaultValue: multiple ? [] : undefined,
    valueStateSetter: setSelectedItems,
  });

  const anchorRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(outerRef, () => anchorRef.current!, []);
  const expandable = !disabled && !readOnly && !loading;

  const {
    open: expanded,
    attached,
    style: dropdownStyle,
    placement,
    overlayRef: dropdownRef,
    insideProps,
    toggle,
    hide,
  } = useAnchoredOverlay<HTMLUListElement>({
    anchorRef,
    overlayRef,
    placement: "bottomLeft",
    tabBridge: true,
    closeOnOutsideClick: true,
    closeOnEscape: true,
    inactive: !expandable || native,
  });
  const dropUp = placement.startsWith("top");

  const [query, setQuery] = useState<string>("");
  const [dataFiltered, setDataFiltered] = useState<(SelectItem | SelectGroupItem)[]>([]);

  const updateSelectedItems = useCallback(
    (items?: SelectItem[]) => {
      setSelectedItems(items);
      const val = multiple ? items : items?.[0];
      onChange?.(val);
      onFormFieldValueUpdate?.(val);
    },
    [multiple, onChange, onFormFieldValueUpdate],
  );

  const changeHandler = useCallback(
    (item: SelectItem) => {
      const isAlreadySelected = selectedItems?.some(s => s.value === item.value);
      const updatedSelectedItems = multiple
        ? isAlreadySelected
          ? selectedItems?.filter(s => s.value !== item.value)
          : [...(selectedItems || []), item]
        : isAlreadySelected
          ? []
          : [item];

      updateSelectedItems(updatedSelectedItems);

      filterable && setQuery(multiple || !updatedSelectedItems?.length ? "" : getFilterableValue(item));
      !multiple && hide();
    },
    [filterable, multiple, selectedItems, updateSelectedItems, hide],
  );

  useDeepCompareEffect(() => {
    if (!isNotAvailable(value)) {
      const flatData = flattenItems(data);
      if (multiple) {
        const val = (value as SelectItem[]).map(v => (hasOwn(v, "value") ? v.value : v));
        const itemsToSet = flatData.filter(item => val.some(v => v == item.value));
        setSelectedItems(itemsToSet);
        onFormFieldValueUpdate?.(itemsToSet);
      } else {
        const val = hasOwn(value, "value") ? (value as SelectItem).value : value;
        const itemsToSet = flatData.filter(item => item.value == val);
        setSelectedItems(itemsToSet);
        onFormFieldValueUpdate?.(itemsToSet[0]);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, multiple, value]);

  useEffect(
    // Filters data when query changes
    () => {
      filterable && setDataFiltered(query ? filterItems(data, query, locale) : data);
    },
    [data, query, filterable, locale],
  );

  useEffect(() => {
    expanded ? setDataFiltered(data) : setQuery(multiple || !selectedItems?.length ? "" : getFilterableValue(selectedItems[0]));
  }, [data, expanded, multiple, selectedItems]);

  const inputOnClickHandler = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      if (!expandable) return;
      if (filterable) {
        const input = e.currentTarget.getElementsByTagName("input")[0];
        expanded ? requestAnimationFrame(() => input.blur()) : input.select();
      }
      toggle();
    },
    [expanded, expandable, filterable, toggle],
  );

  const renderInputButton = () => {
    const comboboxProps = !native && {
      role: "combobox",
      "aria-haspopup": "listbox" as const,
      "aria-expanded": expanded,
      "aria-controls": name,
      "aria-readonly": readOnly,
      "aria-disabled": disabled,
      onClick: inputOnClickHandler,
      ...(!disabled && { tabIndex: 0 }),
    };

    return (
      <div ref={anchorRef} className={classNames} style={style} data-testid="selectItem" data-mtf-component="select" {...comboboxProps}>
        {icon && <GlobalIconWrapper icon={icon} className={styles.iconLeft} size={size} />}
        <div className={styles.inputTextAndItemsContainer}>
          {multiple &&
            filterable &&
            selectedItems?.map(item => (
              <SelectedItem
                key={item.value}
                item={item}
                size={size}
                removeHandler={changeHandler}
                disabled={disabled || readOnly || loading}
              />
            ))}
          <input
            disabled={disabled}
            className={styles.inputText}
            placeholder={placeholder}
            onChange={e => setQuery(e.target.value)}
            value={filterable ? query : selectedItems?.map(getFilterableValue).join(", ") || ""}
            readOnly={readOnly || !filterable}
            {...(native && { tabIndex: -1, "aria-hidden": true })}
          />
        </div>
        <div className={styles.rightContainer}>
          {loading ? (
            <ProgressCircle size={loaderSizeMap[size]} indeterminate variant="primary" className={styles.loader} />
          ) : (
            <MotifIcon name="arrow_drop_down" className={`${styles.iconRight} ${styles.arrowDown}`} size={size} />
          )}
        </div>
        {native && (
          <NativeSelect
            data={data}
            values={selectedItems?.map(item => item.value) ?? []}
            multiple={multiple}
            placeholder={placeholder}
            name={name}
            disabled={disabled || loading}
            readOnly={readOnly}
            error={error}
            onChange={updateSelectedItems}
          />
        )}
      </div>
    );
  };

  const renderGroupLabel = (groupItem: SelectGroupItem) => (
    <Fragment key={groupItem.groupKey}>
      <li className={styles.optionGroup}>
        <label>{groupItem.groupLabel}</label>
      </li>
      {groupItem.items.map(item => (
        <SelectLi
          key={item.value}
          item={item}
          size={size}
          isSelected={!!selectedItems?.some(s => s.value === item.value)}
          onChange={changeHandler}
        />
      ))}
    </Fragment>
  );

  const classNames = sanitizeModuleRootClasses(styles, className, [
    size,
    native && "native",
    expanded && "expanded",
    expanded && dropUp && "dropUp",
    loading && "loading",
    disabled || loading ? "disabled" : error ? "error" : success && "success",
    !disabled && !loading && readOnly && "readOnly",
  ]);
  return (
    <>
      {renderInputButton()}
      {attached &&
        createPortal(
          <ul
            ref={dropdownRef}
            className={sanitizeModuleClasses(styles, "dropdown", size, dropUp && "dropUp")}
            style={dropdownStyle}
            role="listbox"
            id={name}
            data-mtf-surface={surface}
            {...insideProps}
          >
            {dataFiltered.length ? (
              dataFiltered.map(item =>
                "groupLabel" in item ? (
                  renderGroupLabel(item)
                ) : (
                  <SelectLi
                    size={size}
                    key={item.value}
                    item={item}
                    isSelected={!!selectedItems?.some(s => s.value === item.value)}
                    onChange={changeHandler}
                  />
                ),
              )
            ) : (
              <li className={styles.noData}>
                <label>{t("g.noData")}</label>
              </li>
            )}
          </ul>,
          document.body,
        )}
    </>
  );
};

Select.displayName = "Select";
export default Select;
