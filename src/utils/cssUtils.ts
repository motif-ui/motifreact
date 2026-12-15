/**
 * Utility function for handling CSS class names of the root element of a component
 * using CSS modules in a React application.
 *
 * This function help in sanitizing and combining class names based on module styles,
 * custom classes, and additional properties to prevent generating undefined class names.
 *
 * @param cssModule - CSS module object
 * @param globalClass - A custom class name to be added.
 * @param propsValues - An array of property values that may include strings, booleans, undefined or array of these types. False or undefined values will be ignored.
 *
 * @return A sanitized string of class names, ensuring no undefined or empty values are included.
 *
 * @example
 * import styles from "./MyComponent.module.scss";
 * const { className, shape, size, pill, icon, iconPosition } = props;
 * const classNames = sanitizeModuleRootClasses(styles, className,
 *         shape,
 *         size,
 *         pill && "pill",
 *         icon && iconPosition && \`icon-\${iconPosition}\`,
 * );
 * */
export const sanitizeModuleRootClasses = (
  cssModule: Readonly<Record<string, string>>,
  globalClass: string | undefined,
  propsValues?: (string | false | undefined | (string | false | undefined)[])[],
) =>
  [
    ...new Set([
      cssModule.Root,
      ...(propsValues || [])
        .flat()
        .filter((key): key is string => !!key && !!cssModule[key])
        .map(key => cssModule[key]),
      ...(globalClass?.split(" ").filter(Boolean) ?? []),
    ]),
  ]
    .join(" ")
    .trim() || undefined;

/**
 * This utility function helps in sanitizing and combining class names based on CSS module styles to prevent generating
 * undefined class names.
 *
 * @param cssModule - CSS module object
 * @param moduleKeys - An array of class names.
 *
 * @return A sanitized string of class names, ensuring no undefined or empty values are included.
 *
 * @example
 * import styles from "./MyComponent.module.scss";
 * const classNames = sanitizeModuleClasses(styles,
 *         "shape",
 *         "size",
 *         true && "pill",
 *         icon && iconPosition && \`icon-\${iconPosition}\`,
 * );
 * */
export const sanitizeModuleClasses = (
  cssModule: Readonly<Record<string, string>>,
  ...moduleKeys: (string | false | undefined | (string | false | undefined)[])[]
) =>
  moduleKeys
    .flat()
    .filter((key): key is string => !!key && !!cssModule[key])
    .map(key => cssModule[key])
    .join(" ")
    .trim() || undefined;

/**
 * This utility function helps in sanitizing and combining class names based on CSS module styles to prevent generating
 * undefined class names. Differs from sanitizeModuleClasses with additional options parameter
 *
 * @param cssModule - CSS module object
 * @param moduleKeys - An array of class names.
 * @param options - Additional options.
 * @param options.externalClasses - An array of external class name strings (each entry may contain multiple space-separated classes) to include.
 *
 * @return A sanitized string of class names, ensuring no undefined or empty values are included.
 *
 * @example
 * import styles from "./MyComponent.module.scss";
 * const classNames = sanitizeModuleClassesWithOptions(styles,
 *         { externalClasses: ["externalClass", "ext2 ext3"] },
 *         "shape",
 *         "size",
 *         true && "pill",
 *         icon && iconPosition && \`icon-\${iconPosition}\`,
 * );
 * */
export const sanitizeModuleClassesWithOptions = (
  cssModule: Readonly<Record<string, string>>,
  options: { externalClasses?: (string | undefined)[] },
  ...moduleKeys: (string | false | undefined | (string | false | undefined)[])[]
) =>
  [
    ...new Set([
      ...moduleKeys
        .flat()
        .filter((key): key is string => !!key && !!cssModule[key])
        .map(key => cssModule[key]),
      ...(options.externalClasses?.flatMap(cls => cls?.split(" ").filter(Boolean) ?? []) ?? []),
    ]),
  ]
    .join(" ")
    .trim() || undefined;
