"use client";

import { AntdRegistry } from "@ant-design/nextjs-registry";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { App as AntdApp, ConfigProvider } from "antd";
import { useState } from "react";

import { brandTheme } from "@/constants/brand";
import { reactQueryConfig } from "@/lib/react-query";

export const RootProvider = ({ children }: { children: React.ReactNode }) => {
  const [queryClient] = useState(() => new QueryClient(reactQueryConfig));

  return (
    <QueryClientProvider client={queryClient}>
      {/* `layer` puts antd's CSS in @layer antd (ordered in globals.css) so
          Tailwind utilities win over antd's global resets, e.g. on <a>. */}
      <AntdRegistry layer>
        <ConfigProvider theme={brandTheme}>
          <AntdApp notification={{ maxCount: 3 }}>{children}</AntdApp>
        </ConfigProvider>
      </AntdRegistry>
    </QueryClientProvider>
  );
};
