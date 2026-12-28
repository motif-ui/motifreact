import NavBar from "../../../lib/components/NavBar";
import Dropdown from "../../../lib/components/Dropdown";
import Select from "../../../lib/components/Select";

const ITEMS = [
  { label: "Profile", icon: "person" },
  { label: "Settings", icon: "settings" },
  { label: "Sign out", icon: "logout" },
];
const TEAMS = [
  { label: "Design", value: "design" },
  { label: "Engineering", value: "engineering" },
];

/** An opposite NavBar with overlays in it: their menus open on the bar's surface. */
// The space under the bar keeps the next heading away; an open menu still overlaps it, as it is rendered on the page
const SurfaceDemo = () => (
  <div style={{ paddingBottom: 48 }}>
    <NavBar
      variant="opposite"
      logoSlot={
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <Dropdown label="Account" items={ITEMS} shape="textOnly" />
          <Select data={TEAMS} placeholder="Team" size="sm" />
        </div>
      }
    />
  </div>
);

export default SurfaceDemo;
