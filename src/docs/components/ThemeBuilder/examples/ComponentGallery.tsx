import { ReactNode, useRef, useState } from "react";
import styles from "./examples.module.scss";
import Accordion from "@/components/Accordion";
import Alert from "@/components/Alert";
import AlertModal from "@/components/AlertModal";
import Avatar from "@/components/Avatar";
import Badge from "@/components/Badge";
import Breadcrumb from "@/components/Breadcrumb";
import Button from "@/components/Button";
import ButtonGroup from "@/components/ButtonGroup";
import Checkbox from "@/components/Checkbox";
import Chip from "@/components/Chip";
import Divider from "@/components/Divider";
import Drawer from "@/components/Drawer";
import Dropdown from "@/components/Dropdown";
import IconButton from "@/components/IconButton";
import InputDate from "@/components/InputDate";
import InputDateRange from "@/components/InputDateRange";
import InputNumber from "@/components/InputNumber";
import InputPassword from "@/components/InputPassword";
import InputText from "@/components/InputText";
import InputTime from "@/components/InputTime";
import Link from "@/components/Link";
import ListView from "@/components/ListView";
import Modal from "@/components/Modal";
import Pagination from "@/components/Pagination";
import PinCode from "@/components/PinCode";
import Popover from "@/components/Popover";
import Panel from "@/components/Panel";
import ProgressBar from "@/components/ProgressBar";
import ProgressCircle from "@/components/ProgressCircle";
import Radio from "@/components/Radio";
import RadioGroup from "@/components/RadioGroup";
import Select from "@/components/Select";
import Skeleton from "@/components/Skeleton";
import Slider from "@/components/Slider";
import SliderRange from "@/components/SliderRange";
import Switch from "@/components/Switch";
import Tab from "@/components/Tab";
import Text from "@/components/Text";
import Timeline from "@/components/Timeline";
import Textarea from "@/components/Textarea";
import Tooltip from "@/components/Tooltip";
import UploadDragger from "@/components/Upload/UploadDragger";
import { useToast } from "@/components/Toast";

const BRAND = ["primary", "secondary", "accent", "neutral"] as const;
const STATUS = ["info", "success", "warning", "danger"] as const;

const TOASTS = {
  info: { title: "New version", icon: "info", text: "Motif UI 1.0 is out. Reload the page to get the latest components." },
  success: { title: "Order shipped", icon: "check_circle", text: "Order #1042 is on its way and arrives on Thursday." },
  warning: { title: "Storage almost full", icon: "warning", text: "You have used 92% of your space. Remove old files or upgrade." },
  danger: { title: "Payment failed", icon: "error", text: "The card was declined. Check the details and try again." },
} as const;

const Card = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className={styles.card}>
    <Text type="heading" size="xs" marginless text={title} />
    {children}
  </section>
);

/** One card per component family, with the variants a theme changes. */
const ComponentGallery = () => {
  const [page, setPage] = useState(2);
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [alertOpen, setAlertOpen] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const popoverRef = useRef<HTMLButtonElement>(null);
  const toast = useToast();

  return (
    // The sample links lead nowhere: in the Storybook frame "#" would replace the whole page
    <div className={styles.gallery} onClick={event => (event.target as Element).closest('a[href="#"]') && event.preventDefault()}>
      <div className={styles.column}>
        <Card title="Buttons">
          {(["solid", "outline", "textonly"] as const).map(shape => (
            <div key={shape} className={styles.row}>
              {BRAND.map(variant => (
                <Button key={variant} label={variant} variant={variant} shape={shape} />
              ))}
              <Button label="disabled" shape={shape} disabled />
            </div>
          ))}
          <div className={styles.row}>
            {(["xs", "sm", "md", "lg", "xl"] as const).map(size => (
              <Button key={size} label={size} size={size} icon="add" />
            ))}
            <Button label="pill" pill />
          </div>
        </Card>

        <Card title="Icon buttons and groups">
          <div className={styles.row}>
            {BRAND.map(variant => (
              <IconButton key={variant} name="favorite" variant={variant} />
            ))}
            <IconButton name="delete" variant="danger" />
          </div>
          <ButtonGroup>
            <ButtonGroup.Item label="Day" />
            <ButtonGroup.Item label="Week" />
            <ButtonGroup.Item label="Month" />
          </ButtonGroup>
          <Dropdown
            label="Actions"
            items={[
              { header: "Order #1042" },
              { label: "Edit", icon: "edit_document" },
              { label: "Duplicate", icon: "content_copy" },
              { label: "Delete", icon: "delete", iconColor: "var(--mtf-color-danger-text)" },
            ]}
          />
        </Card>

        <Card title="Progress">
          <ProgressBar progress={72} showPercentage />
          <ProgressBar progress={40} variant="secondary" />
          <ProgressBar indeterminate variant="accent" />
          <div className={styles.row}>
            <ProgressCircle progress={72} size="lg" showPercentage />
            <ProgressCircle progress={45} size="lg" variant="secondary" />
            <ProgressCircle indeterminate size="lg" variant="accent" />
          </div>
        </Card>
      </div>
      <div className={styles.column}>
        <Card title="Text fields">
          <InputText placeholder="Full name" />
          <InputPassword placeholder="Password" toggleMask />
          <InputNumber placeholder="Quantity" />
          <InputText placeholder="Error" error />
          <InputText placeholder="Disabled" disabled />
          <Textarea placeholder="Notes" rows={2} />
          <PinCode>
            <PinCode.Item />
            <PinCode.Item />
            <PinCode.Item />
            <PinCode.Item />
          </PinCode>
        </Card>

        <Card title="Date and time">
          <InputDate placeholder="Delivery date" />
          <InputTime placeholder="Pickup time" />
          <InputDateRange placeholder="Stay" />
        </Card>

        <Card title="Selection">
          <Select
            placeholder="Country"
            data={[
              { label: "Türkiye", value: "tr" },
              { label: "Germany", value: "de" },
            ]}
          />
          <RadioGroup name="plan" orientation="horizontal" value="pro">
            <Radio label="Free" value="free" />
            <Radio label="Pro" value="pro" />
            <Radio label="Team" value="team" disabled />
          </RadioGroup>
          <div className={styles.row}>
            <Checkbox label="Remember me" checked />
            <Checkbox label="Newsletter" />
          </div>
          <Switch label="Notifications" checked />
          <Slider value={64} />
          <SliderRange value={[20, 70]} />
        </Card>
      </div>
      <div className={styles.column}>
        <Card title="Upload">
          <UploadDragger
            autoUpload={false}
            uploadRequest={{ url: "/upload", method: "POST" }}
            deleteRequest={{ url: "/upload", method: "DELETE" }}
          />
        </Card>

        <Card title="Feedback">
          <div className={styles.stack}>
            {STATUS.map(variant => (
              <Alert key={variant} variant={variant} title={variant} message={`A ${variant} message for the user.`} />
            ))}
          </div>
          <div className={styles.row}>
            {STATUS.map(variant => (
              <Button
                key={variant}
                label={`${variant} toast`}
                variant="neutral"
                shape="outline"
                size="sm"
                onClick={() => toast[variant](TOASTS[variant].text, { title: TOASTS[variant].title, icon: TOASTS[variant].icon })}
              />
            ))}
          </div>
          {toast.toasts}
        </Card>
      </div>
      <div className={styles.column}>
        <Card title="Labels">
          <div className={styles.row}>
            {[...BRAND, ...STATUS].map(variant => (
              <Chip key={variant} label={variant} variant={variant} size="sm" />
            ))}
          </div>
          <div className={styles.row}>
            {BRAND.map(variant => (
              <Chip key={variant} label={variant} variant={variant} size="sm" shape="outline" pill closable />
            ))}
          </div>
          <div className={`${styles.row} ${styles.badges}`}>
            <Badge dot variant="success" align="bottom-right">
              <Avatar letters="ML" variant="neutral" size="lg" />
            </Badge>
            <Badge icon="check" variant="success">
              <Avatar letters="AD" variant="primary" size="lg" />
            </Badge>
            <Avatar icon="person" variant="accent" size="lg" />
            <Avatar letters="JC" variant="secondary" size="lg" />
          </div>
        </Card>

        <Card title="Navigation">
          <Breadcrumb items={[{ label: "Home", path: "#" }, { label: "Orders", path: "#" }, { label: "#1042" }]} />
          <Tab
            tabs={[
              { id: "a", title: "Details" },
              { id: "b", title: "Activity" },
              { id: "c", title: "Files" },
            ]}
            defaultTabId="a"
          />
          <Tab
            type="solid"
            tabs={[
              { id: "a", title: "Day" },
              { id: "b", title: "Week" },
              { id: "c", title: "Month" },
            ]}
            defaultTabId="b"
          />
          <Pagination total={30} pageSize={10} current={page} onChange={setPage} />
          <div className={styles.row}>
            <Link label="A link" url="#" />
            <Link label="Docs" url="#" icon="arrow_forward" iconPosition="right" />
          </div>
        </Card>

        <Card title="Content">
          <Accordion.Group>
            <Accordion index={0} title="What is a theme?" text="A CSS file that gives every design token its value." />
            <Accordion index={1} title="Can I change it later?" text="Import the seeds and keep going." />
          </Accordion.Group>
          <Divider />
          <ListView enableDividers>
            <ListView.Item title="Ayşe Demir" description="Product owner" abbr="AD" />
            <ListView.Item title="John Carter" description="Engineer" abbr="JC" />
          </ListView>
        </Card>
      </div>
      <div className={styles.column}>
        <Card title="Timeline">
          <Timeline
            orientation="horizontal"
            items={[
              { title: "Ordered", content: "Mon" },
              { title: "Packed", content: "Tue" },
              { title: "Shipped", content: "Wed", disabled: true },
            ]}
          />
        </Card>

        <Card title="Loading">
          <Skeleton />
        </Card>

        <Card title="Surfaces">
          <Panel title="Default panel" bordered>
            <Text size="sm" marginless text="A panel on the page surface." />
          </Panel>
          <Panel title="Elevated panel" type="elevated">
            <Text size="sm" marginless text="Its shadow follows the elevation seed." />
          </Panel>
        </Card>

        <Card title="Overlays">
          <div className={styles.row}>
            <Button label="Open modal" onClick={() => setModalOpen(true)} />
            <Button label="Open drawer" variant="secondary" onClick={() => setDrawerOpen(true)} />
            <Button label="Open alert" variant="danger" shape="outline" onClick={() => setAlertOpen(true)} />
            <Button ref={popoverRef} label="Click me" variant="neutral" shape="outline" onClick={() => setPopoverOpen(!popoverOpen)} />
            <Tooltip text="Tooltips take the theme too">
              <Button label="Hover me" variant="neutral" shape="outline" />
            </Tooltip>
          </div>
          <Modal
            open={modalOpen}
            title="Delete order #1042?"
            onClose={() => setModalOpen(false)}
            actionButton={{ text: "Delete", onClick: () => setModalOpen(false) }}
            alternateButton={{ text: "Cancel", onClick: () => setModalOpen(false) }}
          >
            <Text marginless text="The order and its invoices are removed. This cannot be undone." />
          </Modal>
          <AlertModal
            open={alertOpen}
            variant="danger"
            icon="delete"
            title="Delete 3 orders?"
            text="They are moved to the bin for 30 days."
            onClose={() => setAlertOpen(false)}
            actionButton={{ text: "Delete", onClick: () => setAlertOpen(false) }}
            alternateButton={{ text: "Cancel", onClick: () => setAlertOpen(false) }}
          />
          <Popover
            anchorRef={popoverRef}
            open={popoverOpen}
            onClose={() => setPopoverOpen(false)}
            inverseColors
            closeOnOutsideClick
            closeOnEscape
          >
            <div className={styles.popover}>
              <Text weight="semibold" marginless text="Inverse surface" />
              <Text size="sm" marginless text="A popover in the other color mode." />
            </div>
          </Popover>
          <Drawer open={drawerOpen} title="Filter orders" position="right" closable includePadding onClose={() => setDrawerOpen(false)}>
            <div className={styles.filters}>
              <section className={styles.stack}>
                <Text weight="semibold" marginless text="Status" />
                <Checkbox label="Paid" checked />
                <Checkbox label="Pending" checked />
                <Checkbox label="Refunded" />
                <Checkbox label="Failed" />
              </section>
              <section className={styles.stack}>
                <Text weight="semibold" marginless text="Order date" />
                <InputDateRange placeholder="Any date" />
              </section>
              <section className={styles.stack}>
                <Text weight="semibold" marginless text="Customer" />
                <Select
                  filterable
                  placeholder="All customers"
                  data={[
                    { label: "Ayşe Demir", value: "ad" },
                    { label: "John Carter", value: "jc" },
                    { label: "Mei Lin", value: "ml" },
                  ]}
                />
              </section>
              <section className={styles.stack}>
                <Text weight="semibold" marginless text="Total" />
                <SliderRange value={[100, 1500]} start={0} end={2500} step={50} />
              </section>
              <section className={styles.stack}>
                <Text weight="semibold" marginless text="Delivery" />
                <RadioGroup name="drawerDelivery" orientation="vertical" value="any">
                  <Radio label="Any" value="any" />
                  <Radio label="Standard" value="standard" />
                  <Radio label="Express" value="express" />
                </RadioGroup>
              </section>
              <div className={styles.filterActions}>
                <Button label="Reset" variant="neutral" shape="textonly" onClick={() => setDrawerOpen(false)} />
                <Button label="Show 24 orders" onClick={() => setDrawerOpen(false)} />
              </div>
            </div>
          </Drawer>
        </Card>
      </div>
    </div>
  );
};

export default ComponentGallery;
