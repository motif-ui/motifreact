import Button from "@/components/Button";
import { useMotifContext } from "src/lib/motif/context/MotifProvider";
import { locales, Locale } from "src/i18n/locales";
import Grid from "@/components/Grid";

type Props = {
  onLocaleChange: (locale: Locale) => void;
};

const LocaleSwitcher = ({ onLocaleChange }: Props) => {
  const { locale } = useMotifContext();

  return (
    <Grid>
      <Grid.Row colsAuto gap="sm">
        {(Object.keys(locales) as Locale[]).map(key => (
          <Grid.Col key={key}>
            <Button
              label={key.toUpperCase()}
              size="sm"
              variant={key === locale ? "primary" : "neutral"}
              shape={key === locale ? "solid" : "outline"}
              onClick={() => onLocaleChange(key)}
            />
          </Grid.Col>
        ))}
      </Grid.Row>
    </Grid>
  );
};

export default LocaleSwitcher;
