"use client";

import { Alert, Button, DatePicker, Drawer, Form, Input, Segmented, Select } from "antd";
import dayjs, { type Dayjs } from "dayjs";
import Link from "next/link";
import { useEffect, useMemo } from "react";

import ROUTES from "@/constants/routes";
import type { Employee, EmployeeInput } from "@/lib/api/employees";
import { GENDER_OPTIONS, MOBILE_PATTERN, NIC_PATTERN, type Gender } from "@/lib/domain";
import { useBranchOptions } from "@/lib/hooks/use-branches";
import { useEmployeeTypeOptions } from "@/lib/hooks/use-employee-types";

type EmployeeFormValues = {
  name: string;
  epfNo: string;
  serviceNo: string;
  nic: string;
  gender: Gender;
  employeeType?: string;
  appointDate: Dayjs;
  branchId: string;
  mobileNumber?: string;
  address?: string;
};

type EmployeeDrawerProps = {
  open: boolean;
  /** The employee being edited, or null when adding a new one. */
  employee: Employee | null;
  /** Pre-selected branch for a new employee (e.g. the page's branch filter). */
  defaultBranchId?: string;
  onClose: () => void;
  onSubmit: (values: EmployeeInput) => void;
  submitting?: boolean;
};

const toFormValues = (employee: Employee | null, defaultBranchId?: string): Partial<EmployeeFormValues> =>
  employee
    ? {
        name: employee.name,
        epfNo: employee.epfNo,
        serviceNo: employee.serviceNo,
        nic: employee.nic,
        gender: employee.gender,
        employeeType: employee.employeeType ?? undefined,
        // Stored at UTC midnight: parse the calendar part only so the picker
        // shows the same day in every timezone.
        appointDate: dayjs(employee.appointDate.slice(0, 10)),
        branchId: employee.branchId,
        mobileNumber: employee.mobileNumber ?? "",
        address: employee.address ?? "",
      }
    : { gender: "MALE", branchId: defaultBranchId };

const toInput = (values: EmployeeFormValues): EmployeeInput => ({
  name: values.name.trim(),
  epfNo: values.epfNo.trim(),
  serviceNo: values.serviceNo.trim(),
  nic: values.nic.trim().toUpperCase(),
  gender: values.gender,
  employeeType: values.employeeType ?? "",
  appointDate: values.appointDate.format("YYYY-MM-DD"),
  branchId: values.branchId,
  // Empty string clears the column on the backend.
  mobileNumber: values.mobileNumber?.trim() ?? "",
  address: values.address?.trim() ?? "",
});

export const EmployeeDrawer = ({
  open,
  employee,
  defaultBranchId,
  onClose,
  onSubmit,
  submitting,
}: EmployeeDrawerProps) => {
  const [form] = Form.useForm<EmployeeFormValues>();
  const isEdit = employee !== null;
  const { options: branchOptions, isLoading: branchesLoading } = useBranchOptions({ enabled: open });
  const noBranches = !branchesLoading && branchOptions.length === 0;
  const {
    options: configuredTypeOptions,
    isLoading: typesLoading,
    isError: typesError,
  } = useEmployeeTypeOptions({ enabled: open });
  const noTypes = !typesLoading && !typesError && configuredTypeOptions.length === 0;

  // Keep an employee's current type selectable even if it has since been
  // removed from the configured list, so editing other fields doesn't fail.
  const typeOptions = useMemo(() => {
    const current = employee?.employeeType;
    if (!current || configuredTypeOptions.some((o) => o.value === current)) return configuredTypeOptions;
    return [...configuredTypeOptions, { label: `${current} (no longer listed)`, value: current }];
  }, [configuredTypeOptions, employee]);

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    form.setFieldsValue(toFormValues(employee, defaultBranchId));
  }, [open, employee, defaultBranchId, form]);

  return (
    <Drawer
      title={isEdit ? "Edit employee" : "Add employee"}
      size={520}
      open={open}
      onClose={onClose}
      destroyOnHidden
      footer={
        // Left-aligned so the hosting badge in the bottom-right corner can't cover the buttons.
        <div className="flex justify-start gap-2">
          <Button type="primary" loading={submitting} disabled={noBranches || noTypes} onClick={form.submit}>
            {isEdit ? "Save changes" : "Add employee"}
          </Button>
          <Button onClick={onClose}>Cancel</Button>
        </div>
      }
    >
      {noBranches ? (
        <Alert
          className="!mb-5"
          type="warning"
          showIcon
          title="No branches yet"
          description={
            <>
              Every employee belongs to a branch. <Link href={ROUTES.BRANCHES}>Add a branch</Link> first.
            </>
          }
        />
      ) : null}

      {noTypes ? (
        <Alert
          className="!mb-5"
          type="warning"
          showIcon
          title="No employee types yet"
          description={
            <>
              Add the employee types to the <code>EMPLOYEE_TYPES</code> setting in{" "}
              <Link href={ROUTES.SYSTEM_CONFIGS}>System configs</Link> first.
            </>
          }
        />
      ) : null}

      <Form form={form} layout="vertical" requiredMark={false} onFinish={(values) => onSubmit(toInput(values))}>
        <Form.Item
          name="name"
          label="Full name"
          rules={[
            { required: true, whitespace: true, message: "Name is required." },
            { min: 2, message: "Name must be at least 2 characters." },
            { max: 150, message: "Name must be 150 characters or fewer." },
          ]}
        >
          <Input placeholder="W. A. Kumari Perera" autoFocus={!isEdit} />
        </Form.Item>

        <div className="grid gap-x-4 sm:grid-cols-2">
          <Form.Item
            name="epfNo"
            label="EPF No"
            rules={[
              { required: true, whitespace: true, message: "EPF No is required." },
              { max: 30, message: "EPF No must be 30 characters or fewer." },
            ]}
          >
            <Input placeholder="EPF-1042" />
          </Form.Item>
          <Form.Item
            name="serviceNo"
            label="Service No"
            rules={[
              { required: true, whitespace: true, message: "Service No is required." },
              { max: 30, message: "Service No must be 30 characters or fewer." },
            ]}
          >
            <Input placeholder="SVC-0318" />
          </Form.Item>
        </div>

        <div className="grid gap-x-4 sm:grid-cols-2">
          <Form.Item
            name="nic"
            label="NIC"
            normalize={(value: string) => value?.toUpperCase()}
            rules={[
              { required: true, message: "NIC is required." },
              { pattern: NIC_PATTERN, message: "Use 9 digits + V/X or 12 digits." },
            ]}
          >
            <Input placeholder="199012345678" />
          </Form.Item>
          <Form.Item
            name="appointDate"
            label="Appoint date"
            rules={[{ required: true, message: "Appoint date is required." }]}
          >
            <DatePicker className="w-full" format="DD MMM YYYY" disabledDate={(d) => d.isAfter(dayjs().add(1, "year"))} />
          </Form.Item>
        </div>

        <Form.Item name="gender" label="Gender" rules={[{ required: true, message: "Gender is required." }]}>
          <Segmented block options={GENDER_OPTIONS} />
        </Form.Item>

        <Form.Item
          name="employeeType"
          label="Employee type"
          rules={[{ required: true, message: "Employee type is required." }]}
        >
          <Select
            showSearch={{ optionFilterProp: "label" }}
            placeholder="Select an employee type"
            options={typeOptions}
            loading={typesLoading}
            notFoundContent={typesError ? "Could not load employee types." : undefined}
          />
        </Form.Item>

        <Form.Item name="branchId" label="Branch" rules={[{ required: true, message: "Branch is required." }]}>
          <Select
            showSearch={{ optionFilterProp: "label" }}
            placeholder="Select a branch"
            options={branchOptions}
            loading={branchesLoading}
          />
        </Form.Item>

        <Form.Item
          name="mobileNumber"
          label="Mobile number (optional)"
          rules={[{ pattern: MOBILE_PATTERN, message: "Enter a valid mobile number." }]}
        >
          <Input placeholder="077 123 4567" inputMode="tel" />
        </Form.Item>

        <Form.Item
          name="address"
          label="Address (optional)"
          rules={[{ max: 300, message: "Address must be 300 characters or fewer." }]}
        >
          <Input.TextArea rows={3} placeholder="No. 12, Temple Road, Kuliyapitiya" />
        </Form.Item>
      </Form>
    </Drawer>
  );
};
