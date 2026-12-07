"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { App, Button, Form, Input, Skeleton } from "antd";
import { useEffect } from "react";

import { PageHeader, Panel } from "@/components/common/page-header";
import { changePassword, updateProfile, type ChangePasswordInput } from "@/lib/api/auth";
import { MOBILE_PATTERN } from "@/lib/domain";
import { errorMessage, formatDateTime, initials } from "@/lib/format";
import { CURRENT_USER_QUERY_KEY, useCurrentUser } from "@/lib/hooks/use-current-user";
import { confirmRules, PASSWORD_RULES } from "@/lib/validation";

type DetailsValues = { name: string; mobileNumber?: string };

export const ProfileFeature = () => {
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const { data: profile } = useCurrentUser();
  const user = profile?.user;
  const [detailsForm] = Form.useForm<DetailsValues>();
  const [passwordForm] = Form.useForm<ChangePasswordInput>();

  useEffect(() => {
    if (user) detailsForm.setFieldsValue({ name: user.name, mobileNumber: user.mobileNumber ?? "" });
  }, [user, detailsForm]);

  const detailsMutation = useMutation({
    mutationFn: (values: DetailsValues) =>
      updateProfile({ name: values.name.trim(), mobileNumber: values.mobileNumber?.trim() ?? "" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CURRENT_USER_QUERY_KEY });
      message.success("Profile updated.");
    },
    onError: (err) => message.error(errorMessage(err, "Could not update your profile.")),
  });

  const passwordMutation = useMutation({
    mutationFn: changePassword,
    onSuccess: () => {
      passwordForm.resetFields();
      message.success("Password changed. Your other devices have been signed out.");
    },
    onError: (err) => message.error(errorMessage(err, "Could not change your password.")),
  });

  if (!user) {
    return <Skeleton active paragraph={{ rows: 8 }} />;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader title="My profile" description="Your details and sign-in password." />

      {/* Identity */}
      <div className="flex flex-wrap items-center gap-5 rounded-2xl bg-ink p-6 text-white">
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-brand font-display text-xl font-bold">
          {initials(user.name)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-xl font-bold">{user.name}</p>
          <p className="text-sm text-white/60">{user.email}</p>
        </div>
        <div className="text-sm sm:text-right">
          <p className="font-medium">{user.role.name}</p>
          <p className="text-white/50">Last sign in {formatDateTime(user.lastLoginAt)}</p>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Panel>
          <h2 className="font-display text-lg font-bold text-zinc-900">Details</h2>
          <p className="mb-5 text-sm text-zinc-500">Your email and role are managed by an administrator.</p>
          <Form
            form={detailsForm}
            layout="vertical"
            requiredMark={false}
            onFinish={(values) => detailsMutation.mutate(values)}
          >
            <Form.Item
              name="name"
              label="Full name"
              rules={[
                { required: true, whitespace: true, message: "Name is required." },
                { min: 2, message: "Name must be at least 2 characters." },
                { max: 100, message: "Name must be 100 characters or fewer." },
              ]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="mobileNumber"
              label="Mobile number (optional)"
              rules={[{ pattern: MOBILE_PATTERN, message: "Enter a valid mobile number." }]}
            >
              <Input inputMode="tel" />
            </Form.Item>
            <Button type="primary" htmlType="submit" loading={detailsMutation.isPending}>
              Save details
            </Button>
          </Form>
        </Panel>

        <Panel>
          <h2 className="font-display text-lg font-bold text-zinc-900">Password</h2>
          <p className="mb-5 text-sm text-zinc-500">Changing it signs you out everywhere else.</p>
          <Form
            form={passwordForm}
            layout="vertical"
            requiredMark={false}
            onFinish={(values) => passwordMutation.mutate(values)}
          >
            <Form.Item
              name="currentPassword"
              label="Current password"
              rules={[{ required: true, message: "Enter your current password." }]}
            >
              <Input.Password autoComplete="current-password" />
            </Form.Item>
            <Form.Item name="newPassword" label="New password" rules={PASSWORD_RULES}>
              <Input.Password autoComplete="new-password" />
            </Form.Item>
            <Form.Item
              name="confirmPassword"
              label="Confirm new password"
              dependencies={["newPassword"]}
              rules={confirmRules("newPassword")}
            >
              <Input.Password autoComplete="new-password" />
            </Form.Item>
            <Button type="primary" htmlType="submit" loading={passwordMutation.isPending}>
              Change password
            </Button>
          </Form>
        </Panel>
      </div>
    </div>
  );
};
