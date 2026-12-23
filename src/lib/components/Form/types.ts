import { InputValidation } from "./validation/validations";
import { FileType } from "../Upload/types";
import { Size4SM } from "../../types";
import { Dispatch, FormEvent, ReactElement, SetStateAction } from "react";
import { ButtonProps } from "../Button/types";

export type FormProps<T> = {
  onSubmit?: (data: FormSubmitData<T>, event: FormEvent<HTMLFormElement>) => void;
  onClear?: () => void;
  alternateButtons?: ReactElement<ButtonProps>[];
  title?: string;
  preview?: boolean;
  externalErrors?: Partial<Record<keyof T, string>>;
} & FormDefaultableProps;

export type FormDefaultableProps = {
  size?: InputSize;
  formOrientation?: Orientation;
  labelOrientation?: Orientation;
  submitButtonLabel?: string;
  buttonPosition?: "left" | "center" | "right" | "fluid";
  enableClearButton?: boolean;
  clearButtonLabel?: string;
  resetIfValidatedOnSubmit?: boolean;
  validateOnChange?: boolean;
};

//////////////////////////////
//////// HELPER TYPES ////////
//////////////////////////////

// eslint-disable-next-line @typescript-eslint/no-redundant-type-constituents
export type InputValue = string | boolean | object | [] | FileType | File[] | number | undefined;
export type InputSize = Size4SM;
export type Orientation = "horizontal" | "vertical";
export type NameInputValue = Record<string, InputValue>;
// Common props for all input types. This should be extended or omitted for the specific input types.
export type InputCommonProps = {
  name?: string;
  value?: InputValue;
  onChange?: (value?: InputValue) => void;
  disabled?: boolean;
  readOnly?: boolean;
  success?: boolean;
  error?: boolean;
  size?: InputSize;
};

////////////////////////////////////////
////// UseRegisterFormField Types //////
////////////////////////////////////////

// The input props that are passed to the useRegisterFormField hook
type UseRegisterFormFieldInputProps = {
  props: InputCommonProps & {
    onError?: (errors: string[]) => void;
  };
  defaultValue: InputValue;
  defaultValidations?: InputValidation[];
  dontRegister?: boolean; // This is sometimes required if there is a nested input usage and the children inputs should not be registered
  nonClearable?: boolean;
  // eslint-disable-next-line
  valueStateSetter?: Dispatch<SetStateAction<any>>;
};

// The return type of the useRegisterFormField hook
type UseRegisterFormFieldReturnType = {
  size: InputSize;
  name?: string;
  disabled?: boolean;
  readOnly?: boolean;
  success?: boolean;
  error?: boolean;
  onChange?: (value?: InputValue) => void;
  onError?: (errors: string[]) => void; // Only for components that can have their own errors like upload components
  onFormFieldValueUpdate?: (value?: InputValue) => void;
  inFormField?: boolean;
};

export type UseRegisterFormFieldType = (registerProps: UseRegisterFormFieldInputProps) => UseRegisterFormFieldReturnType;

////////////////////////////////////////
/////// FormProvider/State Types ///////
////////////////////////////////////////

export type FormProviderProps = {
  size: InputSize;
  formOrientation: Orientation;
  labelOrientation: Orientation;
  validateOnChange?: boolean;
  preview?: boolean;
  externalErrors?: Partial<Record<string, string>>;
};

// Type of the form state reference
export type FormStateRefProps = {
  fields: FieldsObject;
  values: NameInputValue;
  validationRules: { [name: string]: InputValidation[] | undefined };
  isValid: boolean;
  pendingInitFields: Set<string>;
  externalErrors: Partial<Record<string, string>>;
};

// Props that are provided to the fields via FieldContext
export type FormContextType<T> = {
  notifyFormForFieldValueChange: (name: string, groupName: string | undefined, value?: InputValue) => void;
  notifyFormForFieldSelfError: (name: string, errors: string[]) => void;
  registerSingleField: (fieldInfo: ItemRegisterType, validations?: InputValidation[]) => void;
  registerGroupFieldItem: (groupInfo: ItemRegisterType, fieldInfo: ItemRegisterType, validations?: InputValidation[]) => void;
  unregisterSingleField: (name: string) => void;
  unregisterGroupFieldItem: (groupName: string, itemName: string) => void;
  size: InputSize;
  formOrientation: Orientation;
  labelOrientation: Orientation;
  validate: () => FormSubmitData<T>;
  resetValues: () => void;
  clearFieldFromPendingInit: (name: string) => void;
  getInitialExternalError: (name: string, disabled?: boolean) => string | undefined;
  preview?: boolean;
};

// The type of the data returned when the form is submitted
export type FormSubmitData<T = NameInputValue> = {
  isValid: boolean;
  values: T;
};

type FieldsObject = { [name: string]: FormFieldInfo | undefined };

// The type used to register fields/inputs to form state
export type ItemRegisterType = {
  name: string;
  value: InputValue;
  defaultValue: InputValue;
  disabled?: boolean;
  readOnly?: boolean;
  success?: boolean;
  // This is used for inputs that should not be cleared when the form is reset. For example, file inputs.
  nonClearable?: boolean;
  // This is the callback which is provided by the inputs to call when form is cleared to clear their own values.
  clearValueCallback?: () => void;
  // This is used to set the error to the field from the form context.
  errorSetter?: (error?: string) => void;
};

// The type of the fields object in FormStateProps
export type FormFieldInfo = {
  name: string;
  defaultValue: InputValue;
  disabled?: boolean;
  readOnly?: boolean;
  success?: boolean;
  nonClearable?: boolean;
  groupInputs?: FieldsObject;
  clearValueCallback?: () => void;
  errorSetter?: (error?: string) => void;
  hasInternalError?: boolean;
};

/////////////////////////////////////////
/////// FieldContext/State Types ////////
/////////////////////////////////////////

// Value provided by FormField and FormFieldGroup through FieldContext
export type FormFieldProps = {
  fieldName: string;
  groupName?: string;
  validations?: InputValidation[] | undefined;
  disabled?: boolean;
  readOnly?: boolean;
  success?: boolean;
  setFieldError?: (error?: string) => void;
  error?: boolean;
};

// Custom form ref type for the form component
export type FormRefType = {
  clearForm: () => void;
} & HTMLFormElement;
