import { useState, useCallback, useEffect, useRef } from "react";
import InputText from "@/components/Motif/InputText/InputText";
import styles from "../NavBar.module.scss";
import { useMotifContext } from "../../../motif/context/MotifProvider";
import useAnchoredOverlay from "../../../hooks/useAnchoredOverlay";
import DropdownMenu from "@/components/Motif/DropdownMenu/DropdownMenu";
import { sanitizeModuleClasses } from "../../../../utils/cssUtils";
import { NavBarSearchProps } from "@/components/NavBar/types.ts";

const NavBarSearch = (props: NavBarSearchProps) => {
  const { t } = useMotifContext();
  const {
    placeholder = t("g.search"),
    onPressEnter,
    pill,
    results = [],
    onResultClick,
    onButtonClick,
    onClear,
    searching,
    visibleContainerSize = "md",
  } = props;
  const [searchQuery, setSearchQuery] = useState<string>("");

  const ref = useRef<HTMLDivElement>(null);
  const [maybeShowResults, setMaybeShowResults] = useState(true);
  const overlay = useAnchoredOverlay({
    anchorRef: ref,
    placement: "bottomLeft",
    open: maybeShowResults && !!results.length,
    onClose: () => setMaybeShowResults(false),
    closeOnOutsideClick: true,
  });

  const onEnterPressed = useCallback(
    (evt: KeyboardEvent) => {
      evt.preventDefault();
      evt.key === "Enter" && onPressEnter!(searchQuery);
    },
    [onPressEnter, searchQuery],
  );

  useEffect(() => {
    const inputRef = ref.current?.querySelector("input");
    if (!inputRef || !onPressEnter) {
      return;
    }
    inputRef.addEventListener("keyup", onEnterPressed);
    return () => inputRef.removeEventListener("keyup", onEnterPressed);
  }, [onEnterPressed, onPressEnter]);

  return (
    <div className={styles.searchBox}>
      <InputText
        size="md"
        pill={pill}
        clearable
        placeholder={placeholder}
        onChange={val => setSearchQuery(val as string)}
        onClearClick={() => {
          setSearchQuery("");
          onClear?.();
        }}
        onClick={results.length && !maybeShowResults ? () => setMaybeShowResults(true) : undefined}
        ref={ref}
        buttonRight={{
          name: "search",
          onClick: () => {
            setMaybeShowResults(true);
            onButtonClick?.(searchQuery);
          },
        }}
        {...(searching && { loader: true, disabled: true })}
        className={styles.searchInput}
      />
      <DropdownMenu
        overlay={overlay}
        size="md"
        spacing="withSmallGap"
        className={sanitizeModuleClasses(styles, "searchResults", pill && "searchResultsPill", visibleContainerSize)}
        data-testid="navBarSearchResults"
      >
        {results.map(({ text, value }, idx) => (
          <DropdownMenu.Item
            key={idx}
            label={text}
            onClick={() => {
              onResultClick?.(value);
              setMaybeShowResults(false);
            }}
          />
        ))}
      </DropdownMenu>
    </div>
  );
};

export default NavBarSearch;
