"use client";

import { Button, Drawer, Form, Input } from "antd";
import { useEffect } from "react";

import type { Branch, BranchInput } from "@/lib/api/branches";
import { MOBILE_PATTERN } from "@/lib/domain";

type BranchDrawerProps = {
  open: boolean;
  /** The branch being edited, or null when adding a new one. */
  branch: Branch | null;
  onClose: () => void;
  onSubmit: (values: BranchInput) => void;
  submitting?: boolean;
};

export const BranchDrawer = ({ open, branch, onClose, onSubmit, submitting }: BranchDrawerProps) => {
  const [form] = Form.useForm<BranchInput>();
  const isEdit = branch !== null;

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    form.setFieldsValue({
      name: branch?.name ?? "",
      city: branch?.city ?? "",
      address: branch?.address ?? "",
      contactNumber: branch?.contactNumber ?? "",
      email: branch?.email ?? "",
    });
  }, [open, branch, form]);

  return (
    <Drawer
      title={isEdit ? "Edit branch" : "Add branch"}
      size={460}
      open={open}
      onClose={onClose}
      destroyOnHidden
      footer={
        // Left-aligned so the hosting badge in the bottom-right corner can't cover the buttons.
        <div className="flex justify-start gap-2">
          <Button type="primary" loading={submitting} onClick={form.submit}>
            {isEdit ? "Save changes" : "Add branch"}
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
            name: values.name.trim(),
            city: values.city.trim(),
            address: values.address.trim(),
            // Empty string clears the optional contact details on the backend.
            contactNumber: values.contactNumber?.trim() ?? "",
            email: values.email?.trim() ?? "",
          })
        }
      >
        <Form.Item
          name="name"
          label="Branch name"
          rules={[
            { required: true, whitespace: true, message: "Branch name is required." },
            { max: 100, message: "Branch name must be 100 characters or fewer." },
          ]}
        >
          <Input placeholder="Pannala Head Office" autoFocus={!isEdit} />
        </Form.Item>

        <Form.Item
          name="city"
          label="City"
          rules={[
            { required: true, whitespace: true, message: "City is required." },
            { max: 100, message: "City must be 100 characters or fewer." },
          ]}
        >
          <Input placeholder="Pannala" />
        </Form.Item>

        <Form.Item
          name="address"
          label="Address"
          rules={[
            { required: true, whitespace: true, message: "Address is required." },
            { max: 300, message: "Address must be 300 characters or fewer." },
          ]}
        >
          <Input.TextArea rows={3} placeholder="No. 70, Kuliyapitiya Road, Pannala" />
        </Form.Item>

        <div className="mb-3 mt-6 border-t border-zinc-100 pt-5 text-xs font-medium text-zinc-400">
          Contact details (optional)
        </div>

        <Form.Item
          name="contactNumber"
          label="Contact number"
          rules={[{ pattern: MOBILE_PATTERN, message: "Enter a valid phone number." }]}
        >
          <Input placeholder="037 224 5241" inputMode="tel" />
        </Form.Item>

        <Form.Item name="email" label="Email" rules={[{ type: "email", message: "Enter a valid email address." }]}>
          <Input placeholder="pannala@sahaja.lk" inputMode="email" />
        </Form.Item>
      </Form>
    </Drawer>
  );
};
