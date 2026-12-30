import { useEffect, useRef } from "react";
import Text from "@/components/Text";
import Grid from "@/components/Grid";
import Form, { Validations } from "@/components/Form";
import { FormRefType } from "@/components/Form/types";
import InputText from "@/components/InputText";
import DatePicker from "@/components/DatePicker";
import TimePicker from "@/components/TimePicker";
import Stepper from "@/components/Stepper";
import Table from "@/components/Table";
import UploadDragger from "@/components/Upload/UploadDragger";
import ImageUpload from "@/components/Upload/ImageUpload";
import Button from "@/components/Button";
import Divider from "@/components/Divider";
import { useMotifContext } from "src/lib/motif/context/MotifProvider";
import { locales, Locale } from "src/i18n/locales";
import { generateMockTableData } from "../../data/table";

const uploadRequest = { url: "https://httpbun.com/post", method: "POST" } as const;
const tableData = generateMockTableData(1);
const tableColumns = [
  { title: "Name", dataKey: "name" },
  { title: "Surname", dataKey: "surname" },
  { title: "City", dataKey: "address.city" },
];
const pickerDate = new Date(2001, 1, 18);
const pickerTime = { hours: 6, minutes: 3, seconds: 1 };

const LocaleShowcase = () => {
  const { locale, setLocale } = useMotifContext();
  const formRef = useRef<FormRefType>(null);

  useEffect(() => {
    formRef.current?.requestSubmit();
  }, [locale]);

  return (
    <Grid padding="none">
      <Grid.Row colsAuto justifyCols="end" gap="xxs">
        {(Object.keys(locales) as Locale[]).map(key => (
          <Grid.Col key={key}>
            <Button
              label={key.toUpperCase()}
              size="sm"
              variant={key === locale ? "primary" : "neutral"}
              shape={key === locale ? "solid" : "outline"}
              onClick={() => setLocale(key)}
            />
          </Grid.Col>
        ))}
      </Grid.Row>
      <Grid.Row>
        <Grid.Col size={12}>
          <Divider size="sm" />
        </Grid.Col>
      </Grid.Row>
      <Grid.Row>
        <Grid.Col lg={6} size={12}>
          <Text type="heading" size="sm" text="Form" />
          <Form size="sm" ref={formRef} onSubmit={() => {}} enableClearButton>
            <Form.Field name="name" label="Name" validations={[Validations.Required]}>
              <InputText />
            </Form.Field>
            <Form.Field name="email" label="E-Mail" validations={[Validations.Required, Validations.EMAIL]}>
              <InputText />
            </Form.Field>
            <Form.Field name="files" label="Upload" validations={[Validations.RequiredUploadedFile]}>
              <UploadDragger size="sm" uploadRequest={uploadRequest} deleteRequest={uploadRequest} maxFile={3} />
            </Form.Field>
          </Form>
        </Grid.Col>
        <Grid.Col lg={6} size={12}>
          <Grid padding="none">
            <Grid.Row>
              <Grid.Col size={12}>
                <Text type="heading" size="sm" text="Stepper" />
                <Stepper defaultActiveStep={1}>
                  <Stepper.Item title="Account" icon="person">
                    Account
                  </Stepper.Item>
                  <Stepper.Item title="Payment" icon="credit_card">
                    Payment
                  </Stepper.Item>
                  <Stepper.Item title="Review" icon="check_circle">
                    Review
                  </Stepper.Item>
                </Stepper>
              </Grid.Col>
            </Grid.Row>
            <Grid.Row>
              <Grid.Col size={12}>
                <Text type="heading" size="sm" text="Table" />
                <Table columns={tableColumns} data={tableData} filterableTable fluid />
              </Grid.Col>
            </Grid.Row>
          </Grid>
        </Grid.Col>
      </Grid.Row>
      <Grid.Row colsAuto justifyCols="apart">
        <Grid.Col>
          <Text type="heading" size="sm" text="Date Picker" />
          <DatePicker size="sm" variant="bordered" value={pickerDate} />
        </Grid.Col>
        <Grid.Col>
          <Text type="heading" size="sm" text="Time Picker" />
          <TimePicker size="sm" variant="bordered" secondsEnabled value={pickerTime} />
        </Grid.Col>
        <Grid.Col>
          <Text type="heading" size="sm" text="Image Upload" />
          <ImageUpload size="sm" uploadRequest={uploadRequest} deleteRequest={uploadRequest} />
        </Grid.Col>
      </Grid.Row>
    </Grid>
  );
};

export default LocaleShowcase;
