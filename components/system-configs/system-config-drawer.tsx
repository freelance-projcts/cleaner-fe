"use client";

import { Button, Drawer, Form, Input, InputNumber, Segmented, Switch } from "antd";
import { useEffect } from "react";

import type { SystemConfig, SystemConfigCreateInput } from "@/lib/api/system-configs";
import { CONFIG_VALUE_TYPE_LABELS, CONFIG_VALUE_TYPES, type ConfigValueType } from "@/lib/domain";

type ConfigFormValues = {
  key: string;
  displayName: string;
  valueType: ConfigValueType;
  /** Shape depends on valueType: string (STRING/JSON), number, or boolean. */
  value: string | number | boolean | null;
  description?: string;
};

type SystemConfigDrawerProps = {
  open: boolean;
  /** The config being edited, or null when adding a new one. */
  config: SystemConfig | null;
  onClose: () => void;
  onSubmit: (values: SystemConfigCreateInput) => void;
  submitting?: boolean;
};

const KEY_PATTERN = /^[A-Z][A-Z0-9_]{1,99}$/;

const TYPE_OPTIONS = CONFIG_VALUE_TYPES.map((value) => ({ value, label: CONFIG_VALUE_TYPE_LABELS[value] }));

/** Stored text -> the form control's value for that type. */
const toFieldValue = (type: ConfigValueType, raw: string): ConfigFormValues["value"] => {
  switch (type) {
    case "NUMBER":
      return raw.trim() === "" || Number.isNaN(Number(raw)) ? null : Number(raw);
    case "BOOLEAN":
      return raw === "true";
    case "JSON":
      try {
        return JSON.stringify(JSON.parse(raw), null, 2);
      } catch {
        return raw;
      }
    default:
      return raw;
  }
};

/** Form value -> the text the backend stores (it validates against the type too). */
const toStoredValue = (type: ConfigValueType, value: ConfigFormValues["value"]): string => {
  if (type === "BOOLEAN") return value ? "true" : "false";
  if (type === "JSON" && typeof value === "string") {
    // Compact JSON so the stored value stays small.
    return JSON.stringify(JSON.parse(value));
  }
  return value === null || value === undefined ? "" : String(value);
};

export const SystemConfigDrawer = ({ open, config, onClose, onSubmit, submitting }: SystemConfigDrawerProps) => {
  const [form] = Form.useForm<ConfigFormValues>();
  const isEdit = config !== null;
  const valueType = Form.useWatch("valueType", form) ?? "STRING";

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    const type = config?.valueType ?? "STRING";
    form.setFieldsValue({
      key: config?.key ?? "",
      displayName: config?.displayName ?? "",
      valueType: type,
      value: config ? toFieldValue(type, config.value) : "",
      description: config?.description ?? "",
    });
  }, [open, config, form]);

  // Switching type converts the current value as best it can.
  const onTypeChange = (next: ConfigValueType) => {
    const current = form.getFieldValue("value") as ConfigFormValues["value"];
    const asText = current === null || current === undefined ? "" : String(current);
    form.setFieldsValue({ value: toFieldValue(next, asText) });
  };

  const valueRules =
    valueType === "JSON"
      ? [
          { required: true, message: "Value is required." },
          {
            validator: (_: unknown, value: string) => {
              try {
                JSON.parse(value);
                return Promise.resolve();
              } catch {
                return Promise.reject(new Error("Enter valid JSON."));
              }
            },
          },
        ]
      : valueType === "NUMBER"
        ? [{ required: true, message: "Enter a number." }]
        : valueType === "STRING"
          ? [{ max: 5000, message: "Value must be 5000 characters or fewer." }]
          : [];

  return (
    <Drawer
      title={isEdit ? "Edit setting" : "Add setting"}
      size={500}
      open={open}
      onClose={onClose}
      destroyOnHidden
      footer={
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>Cancel</Button>
          <Button type="primary" loading={submitting} onClick={form.submit}>
            {isEdit ? "Save changes" : "Add setting"}
          </Button>
        </div>
      }
    >
      <Form
        form={form}
        layout="vertical"
        requiredMark={false}
        onFinish={(values) =>
          onSubmit({
            key: values.key.trim().toUpperCase(),
            displayName: values.displayName.trim(),
            valueType: values.valueType,
            value: toStoredValue(values.valueType, values.value),
            description: values.description?.trim() ?? "",
          })
        }
      >
        <Form.Item
          name="displayName"
          label="Display name"
          rules={[
            { required: true, whitespace: true, message: "Display name is required." },
            { max: 150, message: "Display name must be 150 characters or fewer." },
          ]}
        >
          <Input placeholder="Overtime rate multiplier" autoFocus={!isEdit} />
        </Form.Item>

        <Form.Item
          name="key"
          label="Key"
          normalize={(value: string) => value?.toUpperCase().replace(/\s+/g, "_")}
          extra={
            isEdit
              ? "The key is fixed once created, because the system looks settings up by it."
              : "Capitals, digits and underscores, e.g. OVERTIME_RATE. Can't be changed later."
          }
          rules={[
            { required: true, message: "Key is required." },
            { pattern: KEY_PATTERN, message: "Start with a letter; use capitals, digits and underscores (2-100)." },
          ]}
        >
          <Input placeholder="OVERTIME_RATE" disabled={isEdit} className="font-mono" />
        </Form.Item>

        <Form.Item name="valueType" label="Value type">
          <Segmented block options={TYPE_OPTIONS} onChange={(v) => onTypeChange(v as ConfigValueType)} />
        </Form.Item>

        {valueType === "BOOLEAN" ? (
          <Form.Item name="value" label="Value" valuePropName="checked">
            <Switch checkedChildren="Yes" unCheckedChildren="No" />
          </Form.Item>
        ) : valueType === "NUMBER" ? (
          <Form.Item name="value" label="Value" rules={valueRules}>
            <InputNumber className="!w-full" placeholder="1.5" />
          </Form.Item>
        ) : valueType === "JSON" ? (
          <Form.Item name="value" label="Value" rules={valueRules}>
            <Input.TextArea rows={8} className="font-mono !text-xs" placeholder='{ "weekdays": [1, 2, 3, 4, 5] }' />
          </Form.Item>
        ) : (
          <Form.Item name="value" label="Value" rules={valueRules}>
            <Input.TextArea rows={3} placeholder="Value used by the system" />
          </Form.Item>
        )}

        <Form.Item
          name="description"
          label="Description (optional)"
          rules={[{ max: 500, message: "Description must be 500 characters or fewer." }]}
        >
          <Input.TextArea rows={3} placeholder="Where this setting is used and what changing it does" />
        </Form.Item>
      </Form>
    </Drawer>
  );
};
