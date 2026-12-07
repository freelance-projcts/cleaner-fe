"use client";

import { ArrowLeftOutlined, LockOutlined, MailOutlined } from "@ant-design/icons";
import { useQueryClient } from "@tanstack/react-query";
import { App, Button, Form, Input } from "antd";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { AuthShell } from "@/components/auth/auth-shell";
import ROUTES from "@/constants/routes";
import { login } from "@/lib/api/auth";
import { errorMessage } from "@/lib/format";
import { CURRENT_USER_QUERY_KEY, useCurrentUser } from "@/lib/hooks/use-current-user";

type LoginValues = {
  email: string;
  password: string;
};

const LoginFeature = () => {
  const { message } = App.useApp();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [form] = Form.useForm<LoginValues>();
  const [submitting, setSubmitting] = useState(false);
  const { data: profile } = useCurrentUser();

  // Already signed in (e.g. opened /login from a bookmark): go straight in.
  useEffect(() => {
    if (profile?.user) router.replace(ROUTES.DASHBOARD);
  }, [profile, router]);

  const onFinish = async (values: LoginValues) => {
    setSubmitting(true);
    try {
      const session = await login({ email: values.email.trim(), password: values.password });
      // Drop anything cached under a previous session, then seed the new one.
      queryClient.clear();
      queryClient.setQueryData(CURRENT_USER_QUERY_KEY, {
        user: session.user,
        permissions: session.permissions,
      });
      message.success(`Welcome back, ${session.user.name.split(" ")[0]}.`);
      router.push(ROUTES.DASHBOARD);
    } catch (err) {
      message.error(errorMessage(err, "Invalid email or password."));
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Staff sign in"
      subtitle="Use the email and password your administrator gave you."
      footer={
        <Link href={ROUTES.HOME} className="inline-flex items-center gap-2 font-medium !text-zinc-500 hover:!text-zinc-900">
          <ArrowLeftOutlined /> Back to website
        </Link>
      }
    >
      <Form form={form} layout="vertical" requiredMark={false} onFinish={onFinish} size="large">
        <Form.Item
          name="email"
          label="Email"
          rules={[
            { required: true, message: "Email is required." },
            { type: "email", message: "Enter a valid email address." },
          ]}
        >
          <Input
            variant="underlined"
            prefix={<MailOutlined className="text-zinc-400" />}
            placeholder="you@sahaja.lk"
            autoComplete="email"
            inputMode="email"
            autoFocus
          />
        </Form.Item>

        <Form.Item
          name="password"
          label="Password"
          rules={[{ required: true, message: "Password is required." }]}
        >
          <Input.Password
            variant="underlined"
            prefix={<LockOutlined className="text-zinc-400" />}
            placeholder="Your password"
            autoComplete="current-password"
          />
        </Form.Item>

        <p className="-mt-2 mb-6 text-sm text-zinc-500">
          Forgot your password? Ask an administrator to reset it.
        </p>

        <Button type="primary" htmlType="submit" shape="round" block loading={submitting}>
          Sign in
        </Button>
      </Form>
    </AuthShell>
  );
};

export default LoginFeature;
