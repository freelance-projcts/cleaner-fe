"use client";

import { Alert, Button } from "antd";

import { ApiError } from "@/lib/api/client";

type QueryErrorProps = {
  title: string;
  error: unknown;
  onRetry?: () => void;
};

/** Inline error for a failed list/detail query, with a retry button. */
export const QueryError = ({ title, error, onRetry }: QueryErrorProps) => (
  <Alert
    type="error"
    showIcon
    title={title}
    description={error instanceof ApiError ? error.message : undefined}
    action={
      onRetry ? (
        <Button size="small" onClick={onRetry}>
          Retry
        </Button>
      ) : undefined
    }
  />
);
