import { useEffect, useRef } from "react";
import styles from "./LocaleShowcase.module.scss";
import Text from "@/components/Text";
import Grid from "@/components/Grid";
import Form, { Validations } from "@/components/Form";
import { FormRefType } from "@/components/Form/types";
import InputText from "@/components/InputText";
import Select from "@/components/Select";
import InputFile from "@/components/InputFile";
import DatePicker from "@/components/DatePicker";
import TimePicker from "@/components/TimePicker";
import Stepper from "@/components/Stepper";
import Table from "@/components/Table";
import UploadDragger from "@/components/Upload/UploadDragger";
import ImageUpload from "@/components/Upload/ImageUpload";
import { useMotifContext } from "src/lib/motif/context/MotifProvider";
import { generateMockTableData } from "../../data/table";

const uploadRequest = { url: "https://httpbun.com/post", method: "POST" } as const;
const tableData = generateMockTableData(6);
const tableColumns = [
  { title: "Name", dataKey: "name" },
  { title: "Surname", dataKey: "surname" },
  { title: "City", dataKey: "address.city" },
];

const LocaleShowcase = () => {
  const { locale } = useMotifContext();
  const formRef = useRef<FormRefType>(null);

  useEffect(() => {
    formRef.current?.requestSubmit();
  }, [locale]);

  return (
    <div className={styles.container}>
      <Grid padding="none">
        <Grid.Row>
          <Grid.Col lg={6} size={12}>
            <Text type="heading" size="sm" text="Form & Validation" />
            <Form ref={formRef} onSubmit={() => {}} enableClearButton>
              <Form.Field name="name" label="Name" validations={[Validations.Required]}>
                <InputText />
              </Form.Field>
              <Form.Field name="email" label="E-Mail" validations={[Validations.Required, Validations.EMAIL]}>
                <InputText />
              </Form.Field>
              <Form.Field name="country" label="Country">
                <Select data={[]} />
              </Form.Field>
              <Form.Field name="file" label="File">
                <InputFile />
              </Form.Field>
            </Form>
          </Grid.Col>
          <Grid.Col lg={6} size={12}>
            <Text type="heading" size="sm" text="Table" />
            <Table
              columns={tableColumns}
              data={tableData}
              selectable
              selectionKey="name"
              defaultSelectedIds={[tableData[0].name]}
              filterableTable
              pagination={{ rowsPerPage: 3 }}
              fluid
            />
          </Grid.Col>
        </Grid.Row>
      </Grid>
      <div className={styles.items}>
        <div>
          <Text type="heading" size="sm" text="Date Picker" />
          <DatePicker variant="bordered" value={new Date(2001, 1, 18)} />
        </div>
        <div>
          <Text type="heading" size="sm" text="Time Picker" />
          <TimePicker variant="bordered" secondsEnabled value={{ hours: 6, minutes: 3, seconds: 1 }} />
        </div>
        <div className={styles.stepper}>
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
        </div>
      </div>
      <div className={styles.items}>
        <div>
          <Text type="heading" size="sm" text="Upload" />
          <UploadDragger uploadRequest={uploadRequest} deleteRequest={uploadRequest} maxFile={3} />
        </div>
        <div>
          <Text type="heading" size="sm" text="Image Upload" />
          <ImageUpload uploadRequest={uploadRequest} deleteRequest={uploadRequest} />
        </div>
      </div>
    </div>
  );
};

export default LocaleShowcase;
