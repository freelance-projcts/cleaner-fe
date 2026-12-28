"use client";

import { Alert, Button, Drawer, Form, Input, Select, Switch } from "antd";
import { useEffect } from "react";

import type { User, UserCreateInput } from "@/lib/api/users";
import { MOBILE_PATTERN } from "@/lib/domain";
import { confirmRules, PASSWORD_RULES } from "@/lib/validation";

type UserFormValues = {
  name: string;
  email: string;
  mobileNumber?: string;
  roleId: string;
  isActive: boolean;
  password?: string;
  confirmPassword?: string;
};

type UserDrawerProps = {
  open: boolean;
  /** The user being edited, or null when adding a new one. */
  user: User | null;
  /** True when editing your own account: role and status are locked. */
  isSelf: boolean;
  roleOptions: { label: string; value: string }[];
  rolesLoading: boolean;
  onClose: () => void;
  /** `password` is only sent when creating. */
  onSubmit: (values: UserCreateInput) => void;
  submitting?: boolean;
};

export const UserDrawer = ({
  open,
  user,
  isSelf,
  roleOptions,
  rolesLoading,
  onClose,
  onSubmit,
  submitting,
}: UserDrawerProps) => {
  const [form] = Form.useForm<UserFormValues>();
  const isEdit = user !== null;
  // Keep the user's current role selectable even when it isn't assignable by
  // you (e.g. a super admin seen by an admin), so the field never shows a raw id.
  const options =
    user && !roleOptions.some((option) => option.value === user.role.id)
      ? [...roleOptions, { label: user.role.name, value: user.role.id }]
      : roleOptions;

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    form.setFieldsValue({
      name: user?.name ?? "",
      email: user?.email ?? "",
      mobileNumber: user?.mobileNumber ?? "",
      roleId: user?.role.id,
      isActive: user?.isActive ?? true,
    });
  }, [open, user, form]);

  const handleFinish = (values: UserFormValues) =>
    onSubmit({
      name: values.name.trim(),
      email: values.email.trim().toLowerCase(),
      mobileNumber: values.mobileNumber?.trim() ?? "",
      roleId: values.roleId,
      isActive: values.isActive,
      password: values.password ?? "",
    });

  return (
    <Drawer
      title={isEdit ? "Edit user" : "Add user"}
      size={480}
      open={open}
      onClose={onClose}
      destroyOnHidden
      footer={
        // Left-aligned so the hosting badge in the bottom-right corner can't cover the buttons.
        <div className="flex justify-start gap-2">
          <Button type="primary" loading={submitting} onClick={form.submit}>
            {isEdit ? "Save changes" : "Add user"}
          </Button>
          <Button onClick={onClose}>Cancel</Button>
        </div>
      }
    >
      {isSelf ? (
        <Alert
          className="!mb-5"
          type="info"
          showIcon
          title="This is your account"
          description="You can't change your own role or deactivate yourself."
        />
      ) : null}

      <Form form={form} layout="vertical" requiredMark={false} onFinish={handleFinish}>
        <Form.Item
          name="name"
          label="Full name"
          rules={[
            { required: true, whitespace: true, message: "Name is required." },
            { min: 2, message: "Name must be at least 2 characters." },
            { max: 100, message: "Name must be 100 characters or fewer." },
          ]}
        >
          <Input placeholder="Nimal Fernando" autoFocus={!isEdit} />
        </Form.Item>

        <Form.Item
          name="email"
          label="Email"
          rules={[
            { required: true, message: "Email is required." },
            { type: "email", message: "Enter a valid email address." },
          ]}
        >
          <Input placeholder="nimal@sahaja.lk" inputMode="email" autoComplete="off" />
        </Form.Item>

        <Form.Item
          name="mobileNumber"
          label="Mobile number (optional)"
          rules={[{ pattern: MOBILE_PATTERN, message: "Enter a valid mobile number." }]}
        >
          <Input placeholder="077 123 4567" inputMode="tel" />
        </Form.Item>

        <Form.Item name="roleId" label="Role" rules={[{ required: true, message: "Choose a role." }]}>
          <Select placeholder="Select a role" options={options} loading={rolesLoading} disabled={isSelf} />
        </Form.Item>

        <Form.Item name="isActive" label="Account active" valuePropName="checked">
          <Switch disabled={isSelf} />
        </Form.Item>

        {!isEdit ? (
          <>
            <Form.Item
              name="password"
              label="Password"
              rules={PASSWORD_RULES}
              extra="At least 8 characters with a letter and a number. Share it with the user securely."
            >
              <Input.Password autoComplete="new-password" />
            </Form.Item>
            <Form.Item
              name="confirmPassword"
              label="Confirm password"
              dependencies={["password"]}
              rules={confirmRules("password")}
            >
              <Input.Password autoComplete="new-password" />
            </Form.Item>
          </>
        ) : null}
      </Form>
    </Drawer>
  );
};
