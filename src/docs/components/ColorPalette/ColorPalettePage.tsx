import "./ColorPalette.scss";
import { capitalizeFirstLetter } from "src/utils/utils";
import { blackAndWhiteData, ColorItemType, ColorSectionProps, DARK_TEXT_STEPS, PALETTE_COLORS, paletteData } from "./helper";

const ColorItem = ({ tone, cssVar }: ColorItemType) => {
  const textColor = DARK_TEXT_STEPS.includes(tone) ? "#121826" : "#ffffff";

  return (
    <span className="color-swatch" style={{ backgroundColor: `var(${cssVar})`, color: textColor }}>
      {tone}
    </span>
  );
};

const ColorSection = ({ title, data }: ColorSectionProps) => {
  return (
    <section className="color-section">
      <h2>{title}</h2>
      <div className="color-grid">
        {data.map(item => (
          <ColorItem key={item.tone} {...item} />
        ))}
      </div>
    </section>
  );
};

const ColorTableRow = ({ item }: { item: ColorItemType }) => {
  return (
    <tr>
      <td>
        <div className="color-table-swatch" style={{ backgroundColor: `var(${item.cssVar})` }} />
      </td>
      <td>
        <code>{item.token}</code>
      </td>
      <td>
        <code>{item.cssVar}</code>
      </td>
    </tr>
  );
};

const ColorTable = ({ data }: ColorSectionProps) => {
  return (
    <section className="color-section">
      <table className="color-table">
        <thead>
          <tr>
            <th>Swatch</th>
            <th>Figma</th>
            <th>CSS Var</th>
          </tr>
        </thead>
        <tbody>
          {data.map(item => (
            <ColorTableRow key={item.tone} item={item} />
          ))}
        </tbody>
      </table>
    </section>
  );
};

export const ColorPalettePage = () => (
  <div className="color-page">
    {PALETTE_COLORS.map(color => {
      const data = paletteData(color);
      return (
        <div key={color}>
          <ColorSection title={capitalizeFirstLetter(color)} data={data} />
          <ColorTable data={data} />
        </div>
      );
    })}
    <div>
      <ColorSection title="Black and white" data={blackAndWhiteData()} />
      <ColorTable data={blackAndWhiteData()} />
    </div>
  </div>
);
