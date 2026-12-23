"use client";

import styles from "./InputText.module.scss";
import { useMemo, useRef, useState } from "react";
import { useRegisterFormField } from "@/components/Form/context/useRegisterFormField";
import { PropsWithRef } from "../../types";
import { sanitizeModuleRootClasses } from "../../../utils/cssUtils";
import { InputTextProps } from "./types";
import usePropsWithThemeDefaults from "../../motif/hooks/usePropsWithThemeDefaults";
import InternalInputText from "@/components/Motif/InputText/InputText";
import { InternalInputHandle } from "@/components/Motif/InputText/types";
import { applyTextTransform } from "@/components/Motif/InputText/helper.ts";
import { useMotifContext } from "src/lib/motif/context/MotifProvider.tsx";

const InputText = (p: PropsWithRef<InputTextProps, HTMLDivElement>) => {
  const { textTransform, ...props } = usePropsWithThemeDefaults("InputText", p);
  const { locale } = useMotifContext();
  const internalInputRef = useRef<InternalInputHandle>(null);
  const valueTransformer = useMemo(
    () => textTransform && ((v: string) => applyTextTransform(v, textTransform, locale)),
    [textTransform, locale],
  );

  const [initialValue] = useState(props.value);
  const [valueChanged, setValueChanged] = useState(false);
  if (!valueChanged && props.value !== initialValue) setValueChanged(true);
  const formValue = valueChanged && valueTransformer && props.value !== undefined ? valueTransformer(props.value as string) : props.value;

  const propsFromForm = useRegisterFormField({
    props: { ...props, value: formValue },
    defaultValue: "",
    valueStateSetter: () => internalInputRef.current?.valueStateSetter(""),
  });

  const classNames = sanitizeModuleRootClasses(styles, props.className);

  return (
    <InternalInputText
      {...props}
      {...propsFromForm}
      value={props.value as string}
      valueTransformer={valueTransformer}
      imperativeRef={internalInputRef}
      className={classNames}
    />
  );
};

InputText.displayName = "InputText";
export default InputText;
