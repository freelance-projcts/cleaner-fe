"use client";

import { Form, Input, Modal } from "antd";
import { useEffect } from "react";

import type { User } from "@/lib/api/users";
import { confirmRules, PASSWORD_RULES } from "@/lib/validation";

type ResetPasswordModalProps = {
  /** The user whose password is being reset; null hides the modal. */
  user: User | null;
  onClose: () => void;
  onSubmit: (newPassword: string) => void;
  submitting?: boolean;
};

export const ResetPasswordModal = ({ user, onClose, onSubmit, submitting }: ResetPasswordModalProps) => {
  const [form] = Form.useForm<{ newPassword: string; confirmPassword: string }>();

  useEffect(() => {
    if (user) form.resetFields();
  }, [user, form]);

  return (
    <Modal
      title={`Reset password for ${user?.name ?? ""}`}
      open={user !== null}
      onCancel={onClose}
      onOk={form.submit}
      okText="Reset password"
      confirmLoading={submitting}
      centered
      destroyOnHidden
    >
      <p className="mb-5 text-sm text-zinc-500">
        They will be signed out on every device and must use the new password next time.
      </p>
      <Form form={form} layout="vertical" requiredMark={false} onFinish={(v) => onSubmit(v.newPassword)}>
        <Form.Item name="newPassword" label="New password" rules={PASSWORD_RULES}>
          <Input.Password autoComplete="new-password" autoFocus />
        </Form.Item>
        <Form.Item
          name="confirmPassword"
          label="Confirm new password"
          dependencies={["newPassword"]}
          rules={confirmRules("newPassword")}
        >
          <Input.Password autoComplete="new-password" />
        </Form.Item>
      </Form>
    </Modal>
  );
};
