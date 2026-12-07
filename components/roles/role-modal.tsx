"use client";

import { Form, Input, Modal } from "antd";
import { useEffect } from "react";

import type { Role, RoleCreateInput } from "@/lib/api/roles";

type RoleModalProps = {
  open: boolean;
  /** The role being edited, or null when creating one. */
  role: Role | null;
  onClose: () => void;
  onSubmit: (values: RoleCreateInput) => void;
  submitting?: boolean;
};

const CODE_PATTERN = /^[A-Z][A-Z0-9_]{1,49}$/;

export const RoleModal = ({ open, role, onClose, onSubmit, submitting }: RoleModalProps) => {
  const [form] = Form.useForm<RoleCreateInput>();
  const isEdit = role !== null;

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    form.setFieldsValue({
      code: role?.code ?? "",
      name: role?.name ?? "",
      description: role?.description ?? "",
    });
  }, [open, role, form]);

  return (
    <Modal
      title={isEdit ? "Edit role" : "New role"}
      open={open}
      onCancel={onClose}
      onOk={form.submit}
      okText={isEdit ? "Save changes" : "Create role"}
      confirmLoading={submitting}
      centered
      destroyOnHidden
    >
      <Form
        form={form}
        layout="vertical"
        requiredMark={false}
        className="!mt-4"
        onFinish={(values) =>
          onSubmit({
            code: values.code.trim().toUpperCase(),
            name: values.name.trim(),
            description: values.description?.trim() ?? "",
          })
        }
      >
        <Form.Item
          name="name"
          label="Role name"
          rules={[
            { required: true, whitespace: true, message: "Role name is required." },
            { min: 2, message: "Role name must be at least 2 characters." },
            { max: 100, message: "Role name must be 100 characters or fewer." },
          ]}
        >
          <Input placeholder="Site Supervisor" autoFocus />
        </Form.Item>

        <Form.Item
          name="code"
          label="Code"
          normalize={(value: string) => value?.toUpperCase().replace(/\s+/g, "_")}
          extra={isEdit ? "The code can't change once the role exists." : "Capitals, digits and underscores, e.g. SITE_SUPERVISOR."}
          rules={[
            { required: true, message: "Code is required." },
            { pattern: CODE_PATTERN, message: "Start with a letter; use capitals, digits and underscores (2-50)." },
          ]}
        >
          <Input placeholder="SITE_SUPERVISOR" disabled={isEdit} className="font-mono" />
        </Form.Item>

        <Form.Item
          name="description"
          label="Description (optional)"
          rules={[{ max: 500, message: "Description must be 500 characters or fewer." }]}
        >
          <Input.TextArea rows={3} placeholder="What people with this role are responsible for" />
        </Form.Item>
      </Form>
    </Modal>
  );
};
