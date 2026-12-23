import styles from "./ThemeShowcase.module.scss";
import { THEMES, SHADOWS, fontName, Seeds } from "../ThemeCards/ThemeCards";
import { LOGO_MARK_URL } from "../../../utils/constants";
import Alert from "@/components/Alert";
import Avatar from "@/components/Avatar";
import Badge from "@/components/Badge";
import BusinessCard from "@/components/BusinessCard";
import Button from "@/components/Button";
import Card from "@/components/Card";
import Checkbox from "@/components/Checkbox";
import Chip from "@/components/Chip";
import DatePicker from "@/components/DatePicker";
import Form from "@/components/Form";
import InputText from "@/components/InputText";
import MenuList from "@/components/MenuList";
import NavBar from "@/components/NavBar";
import ProgressBar from "@/components/ProgressBar";
import ProgressCircle from "@/components/ProgressCircle";
import Radio from "@/components/Radio";
import RadioGroup from "@/components/RadioGroup";
import Select from "@/components/Select";
import Slider from "@/components/Slider";
import Stepper from "@/components/Stepper";
import Switch from "@/components/Switch";
import Tab from "@/components/Tab";
import Table from "@/components/Table";
import Text from "@/components/Text";
import Timeline from "@/components/Timeline";
import { Variant } from "../../../lib/types";

const COLORS = ["primary", "secondary", "accent", "neutral", "info", "success", "warning", "danger"] as const;

const STATUS: Record<string, Variant> = { Paid: "success", Pending: "warning", Refunded: "neutral", Failed: "danger" };

const ORDERS = [
  { id: "#1042", customer: "Ayşe Demir", status: "Paid", total: 1250 },
  { id: "#1041", customer: "John Carter", status: "Pending", total: 480 },
  { id: "#1040", customer: "Mei Lin", status: "Paid", total: 2310 },
  { id: "#1039", customer: "Lucas Silva", status: "Failed", total: 95 },
  { id: "#1038", customer: "Emma Novak", status: "Refunded", total: 640 },
  { id: "#1037", customer: "Omar Haddad", status: "Paid", total: 1780 },
  { id: "#1036", customer: "Sara Rossi", status: "Pending", total: 320 },
];

const MENU = [
  { label: "Dashboard", icon: "dashboard" },
  { label: "Orders", icon: "receipt_long", active: true, chip: { label: "12" } },
  { label: "Customers", icon: "group" },
  { label: "Reports", icon: "bar_chart", items: [{ label: "Sales" }, { label: "Traffic" }] },
  { label: "Settings", icon: "settings", divider: true },
];

type ThemeShowcaseProps = {
  theme?: string;
  // A theme that is not a file yet (the Theme Builder): its seeds, name and description
  seeds?: Seeds;
  name?: string;
  look?: string;
  // The Theme Builder app shows the theme's name, palette and seeds in its own header
  hideHero?: boolean;
};

const ThemeShowcase = (props: ThemeShowcaseProps) => {
  const preset = THEMES.find(t => t.file === `${props.theme ?? "basic"}.css`) ?? THEMES[0];
  const { seeds = preset.seeds, name = preset.file.replace(".css", ""), look = preset.look } = props;
  const shadow = SHADOWS[seeds.elevation ?? 1];

  return (
    <div className={styles.showcase}>
      <div className={styles.page}>
        {!props.hideHero && (
          <section className={styles.hero}>
            <div className={styles.heroText}>
              <Text type="caption" uppercase tone="soft" marginless text="Theme" />
              <Text type="display" size="sm" marginless className={styles.themeName} text={name} />
              <Text size="lg" tone="soft" marginless text={look} />
              <div className={styles.row}>
                <Button label="Get started" />
                <Button label="Learn more" variant="neutral" shape="outline" />
                <Button label="Contact" variant="neutral" shape="textonly" />
              </div>
              <div className={styles.row}>
                <Chip size="sm" shape="outline" variant="neutral" label={fontName(seeds.fontFamily ?? "Inter")} />
                <Chip size="sm" shape="outline" variant="neutral" label={`text ${seeds.fontSize}`} />
                <Chip size="sm" shape="outline" variant="neutral" label={`radius ${seeds.radius}`} />
                <Chip size="sm" shape="outline" variant="neutral" label={`space ${seeds.space}`} />
                <Chip size="sm" shape="outline" variant="neutral" label={`border ${seeds.borderWidth ?? 1}`} />
                <Chip size="sm" shape="outline" variant="neutral" label={`shadow ${shadow || "normal"}`} />
              </div>
            </div>
            <div className={styles.palette}>
              {COLORS.map(color => (
                <div key={color} className={styles.swatch}>
                  <span className={styles[color]} />
                  <Text size="sm" weight="medium" marginless text={color} />
                </div>
              ))}
            </div>
          </section>
        )}

        <section className={styles.app}>
          <NavBar
            variant="primary"
            logoSlot={
              <span className={styles.brand}>
                <img src={LOGO_MARK_URL} alt="" />
                <span role="img" aria-label="Motif UI" />
              </span>
            }
            mainMenu={{ items: [{ label: "Store", active: true }, { label: "Help" }] }}
            search={{ placeholder: "Search orders" }}
            actionMenu={{ items: [{ icon: "notifications" }, { icon: "person" }], subMenuDirection: "left" }}
          />
          <div className={styles.appBody}>
            <div className={styles.appMenu}>
              <MenuList items={MENU} />
            </div>
            <main className={styles.appMain}>
              <div className={styles.appHeader}>
                <div>
                  <Text type="heading" size="lg" marginless text="Orders" />
                  <Text size="sm" tone="soft" marginless text="Last 30 days" />
                </div>
                <Button label="New order" icon="add" />
              </div>
              <div className={styles.stats}>
                <Card
                  outlined
                  icon="payments"
                  iconVariant="primary"
                  title="Sales"
                  contentTitle="$48,250"
                  contentText="12% more than last month"
                />
                <Card
                  outlined
                  icon="inventory"
                  iconVariant="secondary"
                  title="Orders"
                  contentTitle="1,284"
                  contentText="86 waiting to ship"
                />
                <div className={styles.goal}>
                  <ProgressCircle progress={72} size="lg" showPercentage variant="accent" />
                  <div className={styles.goalText}>
                    <Text weight="semibold" marginless text="Monthly goal" />
                    <Text size="sm" tone="soft" marginless text="$48k of $67k" />
                  </div>
                </div>
              </div>
              <Tab
                tabs={[
                  { id: "all", title: "All" },
                  { id: "pending", title: "Pending" },
                  { id: "paid", title: "Paid" },
                ]}
                defaultTabId="all"
              >
                <Tab.Panel id="all">
                  <Table
                    data={ORDERS}
                    selectable
                    selectionKey="id"
                    defaultSelectedIds={["#1041"]}
                    hoverable
                    fluid
                    pagination={{ rowsPerPage: 5, position: "right" }}
                    columns={[
                      { title: "Order", dataKey: "id" },
                      { title: "Customer", dataKey: "customer" },
                      {
                        title: "Status",
                        dataKey: "status",
                        render: (status: string) => <Chip size="sm" pill label={status} variant={STATUS[status]} />,
                      },
                      { title: "Total", dataKey: "total", render: (total: number) => `$${total.toLocaleString("en-US")}` },
                    ]}
                  />
                </Tab.Panel>
                <Tab.Panel id="pending">
                  <Alert variant="warning" message="2 orders are waiting for payment." />
                </Tab.Panel>
                <Tab.Panel id="paid">
                  <Alert variant="success" message="3 orders are paid." />
                </Tab.Panel>
              </Tab>
            </main>
          </div>
        </section>

        <section className={styles.columns}>
          <div className={styles.surface}>
            <Form title="Shipping details" submitButtonLabel="Save" enableClearButton clearButtonLabel="Cancel" onSubmit={() => {}}>
              <Form.Field name="name" label="Full name">
                <InputText placeholder="Ayşe Demir" />
              </Form.Field>
              <Form.Field name="country" label="Country">
                <Select
                  placeholder="Select a country"
                  data={[
                    { label: "Türkiye", value: "tr" },
                    { label: "Germany", value: "de" },
                    { label: "Japan", value: "jp" },
                  ]}
                />
              </Form.Field>
              <Form.Field name="delivery" label="Delivery">
                <RadioGroup name="delivery" orientation="horizontal" value="standard">
                  <Radio label="Standard" value="standard" />
                  <Radio label="Express" value="express" />
                </RadioGroup>
              </Form.Field>
              <Form.Field name="packaging" label="Packaging">
                <Slider value={40} />
              </Form.Field>
              <Form.Field name="gift">
                <Checkbox label="This is a gift" checked />
              </Form.Field>
              <Form.Field name="updates">
                <Switch label="Send me updates" checked />
              </Form.Field>
            </Form>
          </div>
          <div className={styles.stack}>
            <div className={styles.surface}>
              <Text type="heading" size="sm" marginless text="Delivery date" />
              <DatePicker className={styles.datePicker} value={new Date(2027, 0, 14)} />
            </div>
            <div className={styles.surface}>
              <Stepper defaultActiveStep={1} hideNavigation>
                <Stepper.Item title="Cart" />
                <Stepper.Item title="Shipping" />
                <Stepper.Item title="Payment" />
              </Stepper>
            </div>
          </div>
        </section>

        <section className={styles.columns}>
          <div className={styles.stack}>
            <Alert variant="info" title="New version" message="Motif UI v1 is out." closable />
            <Alert variant="success" message="Your changes are saved." />
            <Alert variant="warning" message="Your plan ends in 3 days." />
            <Alert variant="danger" message="The payment did not go through." />
            <div className={styles.surface}>
              <Text weight="semibold" marginless text="Storage" />
              <ProgressBar progress={68} showPercentage />
              <ProgressBar progress={92} variant="danger" showPercentage />
            </div>
          </div>
          <div className={styles.surface}>
            <Text type="heading" size="sm" marginless text="Activity" />
            <Timeline
              markerType="icon"
              items={[
                { title: "Order placed", content: "Today, 09:12", icon: "receipt_long" },
                { title: "Payment received", content: "Today, 09:14", icon: "payments" },
                { title: "Shipped", content: "Tomorrow", icon: "inventory", disabled: true },
              ]}
            />
          </div>
        </section>

        <section className={styles.cards}>
          <Card
            variant="primary"
            title="Team plan"
            subtitle="Billed yearly"
            avatarIcon="groups"
            contentTitle="$24 / month"
            contentText="Shared projects, roles and priority support for up to 20 people."
            contentActionButton={{ text: "Upgrade", onClick: () => {} }}
            contentAlternateButton={{ text: "Compare", onClick: () => {} }}
          />
          <Card
            elevated
            title="Mei Lin"
            subtitle="Product designer"
            avatarText="ML"
            contentText="Shipped the new checkout flow and the dark mode for the mobile app."
            contentActionLink={{ text: "View profile", href: "#", icon: "arrow_forward" }}
          />
          <div className={styles.stack}>
            <BusinessCard
              solid
              variant="primary"
              icon="fact_check"
              title="Launch faster"
              description="Ready-made components on design tokens."
            />
            <BusinessCard
              outline
              variant="accent"
              icon="palette"
              title="Make it yours"
              description="Seven themes, or your own from a few seeds."
            />
          </div>
        </section>

        <section className={styles.columns}>
          <div className={styles.surface}>
            <Text type="heading" size="sm" marginless text="Shape" />
            <div className={styles.tiles}>
              {(["sm", "md", "lg"] as const).map(size => (
                <div key={size} className={styles[`radius-${size}`]}>
                  <Text size="sm" tone="soft" marginless text={`radius-${size}`} />
                </div>
              ))}
            </div>
            <div className={styles.tiles}>
              {([1, 2, 3] as const).map(level => (
                <div key={level} className={styles[`elevation-${level}`]}>
                  <Text size="sm" tone="soft" marginless text={`elevation-${level}`} />
                </div>
              ))}
            </div>
          </div>
          <div className={styles.surface}>
            <Text type="heading" size="sm" marginless text="Team" />
            <div className={styles.row}>
              <Badge content="3" variant="danger">
                <Avatar letters="AD" variant="primary" size="lg" />
              </Badge>
              <Avatar letters="JC" variant="secondary" size="lg" />
              <Avatar icon="person" variant="accent" size="lg" />
              <Badge dot variant="success" align="bottom-right">
                <Avatar letters="ML" variant="neutral" size="lg" />
              </Badge>
            </div>
            <div className={styles.row}>
              {COLORS.map(color => (
                <Chip key={color} size="sm" label={color} variant={color} />
              ))}
            </div>
            <div className={styles.row}>
              <Button label="Save" size="sm" variant="secondary" />
              <Button label="Share" size="sm" variant="accent" icon="share" />
              <Button label="Archive" size="sm" variant="neutral" shape="outline" />
              <Button label="Delete" size="sm" variant="danger" shape="textonly" />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default ThemeShowcase;
