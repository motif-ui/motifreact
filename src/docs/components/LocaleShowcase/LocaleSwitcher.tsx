import Button from "@/components/Button";
import { useMotifContext } from "src/lib/motif/context/MotifProvider";
import { locales, Locale } from "src/i18n/locales";
import styles from "./LocaleShowcase.module.scss";

type Props = {
  onLocaleChange: (locale: Locale) => void;
};

const LocaleSwitcher = ({ onLocaleChange }: Props) => {
  const { locale } = useMotifContext();

  return (
    <div className={styles.switcher}>
      {(Object.keys(locales) as Locale[]).map(key => (
        <Button
          key={key}
          label={key.toUpperCase()}
          size="sm"
          variant={key === locale ? "primary" : "neutral"}
          shape={key === locale ? "solid" : "outline"}
          onClick={() => onLocaleChange(key)}
        />
      ))}
    </div>
  );
};

export default LocaleSwitcher;
