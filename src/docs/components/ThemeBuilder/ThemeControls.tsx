import { ReactNode, useRef, useState } from "react";
import styles from "./ThemeControls.module.scss";
import {
  GOOGLE_FONTS,
  HEX,
  PANEL_CLASS,
  PRESETS,
  download,
  fileName,
  fontFamilyFor,
  fromPreset,
  googleFontUrl,
  picked,
  text,
  toSeedFile,
} from "./builder";
import type { ThemeBuilderState } from "./useThemeBuilder";
import { SHADOWS } from "../ThemeCards/ThemeCards";
import { INTENTS } from "../../../scripts/tokens/buildTokens.ts";
import { validateTheme } from "../../../scripts/tokens/validate.ts";
import type { Theme } from "../../../scripts/tokens/types.ts";
import Alert from "@/components/Alert";
import Button from "@/components/Button";
import Icon from "@/components/Icon";
import InputText from "@/components/InputText";
import Modal from "@/components/Modal";
import Popover from "@/components/Popover";
import Radio from "@/components/Radio";
import RadioGroup from "@/components/RadioGroup";
import Select from "@/components/Select";
import Slider from "@/components/Slider";
import Text from "@/components/Text";
import Textarea from "@/components/Textarea";

type Props = { builder: ThemeBuilderState };
type ModalProps = Props & { open: boolean; onClose: () => void };

const Section = ({ title, children }: { title?: string; children: ReactNode }) => (
  <section className={styles.section}>
    {title && <Text type="heading" size="xs" marginless text={title} />}
    {children}
  </section>
);

const ColorField = ({
  name,
  value,
  onChange,
  placeholder,
}: {
  name: string;
  value?: string;
  onChange: (value?: string) => void;
  placeholder?: string;
}) => (
  <div className={styles.color}>
    <input
      type="color"
      aria-label={name}
      value={value && HEX.test(value) ? value : "#ffffff"}
      onChange={event => onChange(event.target.value)}
    />
    <Text size="sm" marginless text={name} />
    <InputText
      size="sm"
      value={value ?? ""}
      placeholder={placeholder}
      error={!!value && !HEX.test(value)}
      onChange={next => onChange(text(next) || (placeholder ? undefined : ""))}
    />
  </div>
);

const SliderField = ({
  label,
  value,
  ...slider
}: {
  label: string;
  value: number;
  start: number;
  end: number;
  step: number;
  onChange: (value: number) => void;
}) => (
  <div className={styles.slider}>
    <div className={styles.sliderLabel}>
      <Text size="sm" weight="medium" marginless text={label} />
      <Text size="sm" tone="soft" marginless text={`${value}px`} />
    </div>
    <Slider
      start={slider.start}
      end={slider.end}
      step={slider.step}
      value={value}
      hideTooltip
      onChange={next => slider.onChange(Number(next))}
    />
  </div>
);

const ColorControls = ({ builder: { draft, set, setColor } }: Props) => (
  <Section title="Colors">
    {INTENTS.map(key => (
      <ColorField key={key} name={key} value={draft.colors[key]} onChange={value => setColor(key, value ?? "")} />
    ))}
    <div className={styles.divider}>
      <Text size="xs" tone="soft" uppercase marginless text="Optional" />
    </div>
    <ColorField name="background" value={draft.background} placeholder="auto" onChange={value => set({ background: value })} />
    <ColorField name="text" value={draft.text} placeholder="auto" onChange={value => set({ text: value })} />
  </Section>
);

const FontControls = ({ builder: { set, fontName, googleFont } }: Props) => {
  const [other, setOther] = useState("");
  const known = GOOGLE_FONTS.some(font => font.name === fontName) || fontName === "system-ui";
  return (
    <Section title="Font">
      <Select
        key={known ? "list" : fontName}
        filterable
        data={[{ label: "System font", value: "System font" }, ...GOOGLE_FONTS.map(({ name }) => ({ label: name, value: name }))]}
        value={fontName === "system-ui" ? "System font" : known ? fontName : undefined}
        placeholder={known ? "Choose a font" : fontName}
        onChange={value => picked(value) && set({ fontFamily: fontFamilyFor(picked(value)) })}
      />
      <div className={styles.inline}>
        <InputText size="sm" value={other} placeholder="Any Google Font, e.g. Fraunces" onChange={value => setOther(text(value))} />
        <Button
          label="Use"
          size="sm"
          variant="neutral"
          shape="outline"
          disabled={!other.trim()}
          onClick={() => set({ fontFamily: fontFamilyFor(other.trim()) })}
        />
      </div>
      {googleFont && <Text size="xs" tone="soft" marginless text={`${googleFont} loads from Google Fonts.`} />}
    </Section>
  );
};

const SizingControls = ({ builder: { draft, set } }: Props) => (
  <Section title="Sizing">
    <SliderField label="Text size" value={draft.fontSize} start={8} end={24} step={1} onChange={fontSize => set({ fontSize })} />
    <SliderField label="Corner radius" value={draft.radius} start={0} end={16} step={1} onChange={radius => set({ radius })} />
    <SliderField label="Spacing" value={draft.space} start={2} end={12} step={0.5} onChange={space => set({ space })} />
    <SliderField
      label="Border width"
      value={draft.borderWidth ?? 1}
      start={1}
      end={6}
      step={1}
      onChange={borderWidth => set({ borderWidth })}
    />
  </Section>
);

const ShadowControls = ({ builder: { draft, set } }: Props) => (
  <Section title="Shadows">
    <RadioGroup
      name="elevation"
      orientation="horizontal"
      size="sm"
      value={String(draft.elevation ?? 1)}
      onChange={value => set({ elevation: Number(value) })}
    >
      <Radio label="Flat" value="0" />
      <Radio label="Normal" value="1" />
      <Radio label="Deep" value="2" />
    </RadioGroup>
  </Section>
);

/** Everything the seeds set, in order. */
export const SeedEditor = ({ builder }: Props) => (
  <>
    <ColorControls builder={builder} />
    <FontControls builder={builder} />
    <SizingControls builder={builder} />
    <ShadowControls builder={builder} />
  </>
);

export const ErrorNotice = ({ builder: { errors } }: Props) =>
  !!errors.length && <Alert variant="danger" title="The preview keeps the last valid theme" message={errors.join(" · ")} />;

/** A small status button: green when everything passes, otherwise the count, with the list one click away. */
export const IssuesButton = ({ builder: { errors, warnings } }: Props) => {
  const anchorRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const count = errors.length + warnings.length;
  return (
    <>
      <button
        ref={anchorRef}
        type="button"
        className={`${styles.issues} ${errors.length ? styles.error : count ? styles.warning : styles.ok}`}
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <Icon name={errors.length ? "error" : count ? "warning" : "check_circle"} />
        {count ? `${count} ${count === 1 ? "issue" : "issues"}` : "AA contrast"}
      </button>
      <Popover
        className={PANEL_CLASS}
        anchorRef={anchorRef}
        open={open}
        onClose={() => setOpen(false)}
        placeOn="bottomRight"
        closeOnOutsideClick
        closeOnEscape
      >
        {count ? (
          <ul className={styles.issueList}>
            {errors.map(error => (
              <li key={error} className={styles.error}>
                <Icon name="error" />
                <Text size="sm" marginless text={error} />
              </li>
            ))}
            {warnings.map(warning => (
              <li key={warning} className={styles.warning}>
                <Icon name="warning" />
                <Text size="sm" marginless text={`Low contrast: ${warning}`} />
              </li>
            ))}
          </ul>
        ) : (
          <div className={styles.issueList}>
            <Text size="sm" marginless text="Every text and color pair passes WCAG AA (4.5:1)." />
          </div>
        )}
      </Popover>
    </>
  );
};

/** Light and dark are two previews of the same seeds. */
export const ModeToggle = ({ builder: { dark, setDark } }: Props) => (
  <div className={styles.mode} role="group" aria-label="Preview mode">
    {(["Light", "Dark"] as const).map(mode => (
      <button key={mode} type="button" aria-pressed={dark === (mode === "Dark")} onClick={() => setDark(mode === "Dark")}>
        <Icon name={mode === "Dark" ? "visibility" : "wb_sunny"} />
        {mode}
      </button>
    ))}
  </div>
);

/** The theme's seed colors as one strip; inline, so it shows them inside the builder's own panels too. */
export const PaletteStrip = ({ builder: { draft } }: Props) => (
  <div className={styles.palette}>
    {INTENTS.map(key => (
      <span
        key={key}
        title={`${key} ${draft.colors[key]}`}
        style={{ background: HEX.test(draft.colors[key]) ? draft.colors[key] : undefined }}
      />
    ))}
  </div>
);

/** The seeds that are not colors, as label and value pairs. */
export const SpecList = ({ builder: { theme, fontName } }: Props) => (
  <dl className={styles.spec}>
    {[
      ["Font", fontName === "system-ui" ? "System" : fontName],
      ["Text", `${theme.fontSize}px`],
      ["Radius", `${theme.radius}px`],
      ["Space", `${theme.space}px`],
      ["Border", `${theme.borderWidth ?? 1}px`],
      ["Shadow", SHADOWS[theme.elevation ?? 1] || "normal"],
    ].map(([label, value]) => (
      <div key={label}>
        <dt>{label}</dt>
        <dd>{value}</dd>
      </div>
    ))}
  </dl>
);

/** The theme name, edited in place. */
export const NameInput = ({ builder: { draft, set } }: Props) => (
  <input
    className={styles.name}
    aria-label="Theme name"
    value={draft.name}
    placeholder="my-theme"
    onChange={event => set({ name: event.target.value })}
  />
);

const useCopy = () => {
  const [copied, setCopied] = useState("");
  const copy = (label: string, content: string) =>
    void navigator.clipboard.writeText(content).then(() => {
      setCopied(label);
      setTimeout(() => setCopied(""), 1500);
    });
  return { copied, copy };
};

/** The theme file, the font and the seeds, ready to take away. */
const ThemeExport = ({ builder: { draft, css, googleFont } }: Props) => {
  const { copied, copy } = useCopy();
  const file = fileName(draft.name);
  const fontLink = googleFont && `<link rel="stylesheet" href="${googleFontUrl(googleFont)}" />`;
  return (
    <ol className={styles.steps}>
      <li>
        <Text weight="semibold" marginless text={`Get ${file}`} />
        <div className={styles.row}>
          <Button label="Download" icon="download" onClick={() => download(file, css)} />
          <Button label={copied === "css" ? "Copied" : "Copy CSS"} variant="neutral" shape="outline" onClick={() => copy("css", css)} />
        </div>
      </li>
      <li>
        <Text weight="semibold" marginless text="Import it instead of a Motif UI theme" />
        <pre className={styles.code}>{`// was: import "@motif-ui/react/themes/basic.css";\nimport "./${file}";`}</pre>
      </li>
      {fontLink && (
        <li>
          <Text weight="semibold" marginless text={`Load ${googleFont}`} />
          <Text size="sm" tone="soft" marginless text="Add it to your page's <head>, or host the font yourself." />
          <pre className={styles.code}>{fontLink}</pre>
          <Button label={copied === "font" ? "Copied" : "Copy"} variant="neutral" shape="outline" onClick={() => copy("font", fontLink)} />
        </li>
      )}
      <li>
        <Text weight="semibold" marginless text="Keep the seeds to change the theme later" />
        <Text size="sm" tone="soft" marginless text="Paste them into Import seeds to open the theme here again." />
        <pre className={styles.code}>{toSeedFile(draft)}</pre>
        <Button
          label={copied === "seeds" ? "Copied" : "Copy seeds"}
          variant="neutral"
          shape="outline"
          onClick={() => copy("seeds", toSeedFile(draft))}
        />
      </li>
    </ol>
  );
};

export const GenerateModal = ({ builder, open, onClose }: ModalProps) => (
  <Modal className={PANEL_CLASS} open={open} title="Your theme is ready" size="lg" closable onClose={onClose}>
    <ThemeExport builder={builder} />
  </Modal>
);

export const ImportModal = ({ builder: { draft, setDraft }, open, onClose }: ModalProps) => {
  const [importText, setImportText] = useState("");
  const [importErrors, setImportErrors] = useState<string[]>([]);

  const importSeeds = () => {
    try {
      const seeds = JSON.parse(importText) as Theme;
      const seedErrors = validateTheme(seeds);
      setImportErrors(seedErrors);
      if (!seedErrors.length) {
        setDraft({ ...seeds, name: draft.name });
        onClose();
      }
    } catch {
      setImportErrors(["This is not valid JSON."]);
    }
  };

  return (
    <Modal
      className={PANEL_CLASS}
      open={open}
      title="Import seeds"
      closable
      onClose={onClose}
      actionButton={{ text: "Import", onClick: importSeeds }}
      alternateButton={{ text: "Cancel", onClick: onClose }}
    >
      <Textarea
        rows={12}
        placeholder='{ "colors": { "primary": "#0083cb", … }, "radius": 4, "space": 4, "fontSize": 16 }'
        value={importText}
        onChange={value => setImportText(text(value))}
      />
      {importErrors.map(error => (
        <Alert key={error} variant="danger" message={error} />
      ))}
    </Modal>
  );
};

/** The presets as a list with their first four seed colors. */
export const PresetList = ({ builder: { setDraft } }: Props) => (
  <div className={styles.presets}>
    {PRESETS.map(({ name, seeds }) => (
      <button key={name} type="button" className={styles.preset} onClick={() => setDraft(fromPreset(name))}>
        <span className={styles.swatches}>
          {INTENTS.slice(0, 4).map(key => (
            <span key={key} style={{ background: seeds.colors[key] }} />
          ))}
        </span>
        {name}
      </button>
    ))}
  </div>
);
