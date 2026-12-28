"use client";

import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import { Button, Drawer, Form, Input, InputNumber, Segmented, Switch, Tooltip } from "antd";
import { useEffect, useMemo } from "react";

import type { SystemConfig, SystemConfigCreateInput } from "@/lib/api/system-configs";
import { CONFIG_VALUE_TYPE_LABELS, CONFIG_VALUE_TYPES, type ConfigValueType } from "@/lib/domain";
import { EMPLOYEE_TYPES_KEY } from "@/lib/hooks/use-employee-types";

type ConfigFormValues = {
  key: string;
  displayName: string;
  valueType: ConfigValueType;
  /** Shape depends on valueType: string (STRING/JSON), number, or boolean. */
  value: string | number | boolean | null;
  /** EMPLOYEE_TYPES only - edited as a table instead of raw JSON. */
  types?: EmployeeTypeRow[];
  description?: string;
};

type EmployeeTypeRow = { code: string; name: string; basicSalary: number | null };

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

const TYPE_CODE_PATTERN = /^[A-Z][A-Z0-9_]{0,49}$/;

/** "Senior Cleaner (Night)" -> "SENIOR_CLEANER_NIGHT" - the same rule as the backend's codeFromName. */
const codeFromName = (name: string) => {
  const code = name
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return code && !/^[A-Z]/.test(code) ? `T_${code}` : code;
};

/** Stored EMPLOYEE_TYPES JSON -> table rows (anything unexpected becomes []). */
const toTypeRows = (raw: string): EmployeeTypeRow[] => {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((t): t is Record<string, unknown> => !!t && typeof t === "object")
      .map((t) => ({
        code: String(t.code ?? ""),
        name: String(t.name ?? ""),
        basicSalary: typeof t.basicSalary === "number" ? t.basicSalary : null,
      }));
  } catch {
    return [];
  }
};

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
  const watchedKey = Form.useWatch("key", form);
  const isTypes = ((isEdit ? config.key : watchedKey) ?? "") === EMPLOYEE_TYPES_KEY;
  /** Codes already saved - fixed in the editor, since employees and salaries store them. */
  const savedCodes = useMemo(
    () => new Set(config?.key === EMPLOYEE_TYPES_KEY ? toTypeRows(config.value).map((t) => t.code) : []),
    [config],
  );

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    const type = config?.valueType ?? "STRING";
    const types = config?.key === EMPLOYEE_TYPES_KEY;
    form.setFieldsValue({
      key: config?.key ?? "",
      displayName: config?.displayName ?? "",
      valueType: types ? "JSON" : type,
      value: config && !types ? toFieldValue(type, config.value) : "",
      types: types ? toTypeRows(config.value) : [],
      description: config?.description ?? "",
    });
  }, [open, config, form]);

  // Typing EMPLOYEE_TYPES as the key of a new setting switches to the table editor.
  const onKeyChange = (raw: string) => {
    if (raw.toUpperCase().replace(/\s+/g, "_") === EMPLOYEE_TYPES_KEY) form.setFieldsValue({ valueType: "JSON" });
  };

  /** Fill an empty, unsaved code from the row's name. */
  const suggestCode = (index: number) => {
    const row = (form.getFieldValue(["types", index]) ?? {}) as Partial<EmployeeTypeRow>;
    if (!row.code && row.name) form.setFieldValue(["types", index, "code"], codeFromName(row.name));
  };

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
        // Left-aligned so the hosting badge in the bottom-right corner can't cover the buttons.
        <div className="flex justify-start gap-2">
          <Button type="primary" loading={submitting} onClick={form.submit}>
            {isEdit ? "Save changes" : "Add setting"}
          </Button>
          <Button onClick={onClose}>Cancel</Button>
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
            valueType: isTypes ? "JSON" : values.valueType,
            value: isTypes
              ? JSON.stringify(
                  (values.types ?? []).map((t) => ({
                    code: t.code.trim().toUpperCase(),
                    name: t.name.trim(),
                    basicSalary: t.basicSalary ?? null,
                  })),
                )
              : toStoredValue(values.valueType, values.value),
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
          <Input
            placeholder="OVERTIME_RATE"
            disabled={isEdit}
            className="font-mono"
            onChange={(e) => onKeyChange(e.target.value)}
          />
        </Form.Item>

        <Form.Item name="valueType" label="Value type" hidden={isTypes}>
          <Segmented block options={TYPE_OPTIONS} onChange={(v) => onTypeChange(v as ConfigValueType)} />
        </Form.Item>

        {isTypes ? (
          <Form.List
            name="types"
            rules={[
              {
                validator: async (_, rows: EmployeeTypeRow[] = []) => {
                  const codes = rows.map((r) => r?.code?.trim().toUpperCase()).filter(Boolean);
                  const names = rows.map((r) => r?.name?.trim().toLowerCase()).filter(Boolean);
                  if (new Set(codes).size !== codes.length) throw new Error("Each code can be used only once.");
                  if (new Set(names).size !== names.length) throw new Error("Each name can be used only once.");
                },
              },
            ]}
          >
            {(fields, { add, remove }, { errors }) => (
              <div className="mb-6">
                <p className="mb-1 text-sm text-zinc-800">Employee types</p>
                <p className="mb-3 text-xs text-zinc-500">
                  Name is shown in dropdowns and can be renamed any time. Code is stored on employees and salaries, so it
                  can&apos;t change once saved. Basic salary is per day; leave it empty until it&apos;s decided
                  (salaries can&apos;t be saved for that type until then).
                </p>
                <div className="space-y-2">
                  {fields.length > 0 ? (
                    <div className="grid grid-cols-[1fr_1fr_8.5rem_2rem] gap-2 text-xs font-medium text-zinc-500">
                      <span>Name</span>
                      <span>Code</span>
                      <span>Basic salary / day</span>
                      <span />
                    </div>
                  ) : null}
                  {fields.map(({ key, name }) => {
                    const code = form.getFieldValue(["types", name, "code"]) as string | undefined;
                    const saved = !!code && savedCodes.has(code);
                    return (
                      <div key={key} className="grid grid-cols-[1fr_1fr_8.5rem_2rem] items-start gap-2">
                        <Form.Item
                          name={[name, "name"]}
                          className="!mb-0"
                          rules={[
                            { required: true, whitespace: true, message: "Name is required." },
                            { max: 100, message: "100 characters max." },
                          ]}
                        >
                          <Input placeholder="Cleaner" onBlur={() => suggestCode(name)} />
                        </Form.Item>
                        <Form.Item
                          name={[name, "code"]}
                          className="!mb-0"
                          normalize={(v: string) => v?.toUpperCase().replace(/\s+/g, "_")}
                          rules={[
                            { required: true, message: "Code is required." },
                            { pattern: TYPE_CODE_PATTERN, message: "Capitals, digits, _ ; start with a letter." },
                          ]}
                        >
                          <Input
                            placeholder="CLEANER"
                            className="font-mono"
                            disabled={saved}
                            title={saved ? "Saved codes can't change - employees and salaries store them." : undefined}
                          />
                        </Form.Item>
                        <Form.Item name={[name, "basicSalary"]} className="!mb-0">
                          <InputNumber className="!w-full" min={0.01} precision={2} prefix="Rs." placeholder="Not set" />
                        </Form.Item>
                        <Tooltip
                          title={saved ? "Remove (refused if employees still have this type)" : "Remove"}
                        >
                          <Button type="text" danger icon={<DeleteOutlined />} aria-label="Remove employee type" onClick={() => remove(name)} />
                        </Tooltip>
                      </div>
                    );
                  })}
                </div>
                <Button
                  className="!mt-3"
                  type="dashed"
                  block
                  icon={<PlusOutlined />}
                  onClick={() => add({ code: "", name: "", basicSalary: null })}
                >
                  Add employee type
                </Button>
                <Form.ErrorList errors={errors} />
              </div>
            )}
          </Form.List>
        ) : valueType === "BOOLEAN" ? (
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
