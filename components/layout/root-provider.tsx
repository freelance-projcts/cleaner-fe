"use client";

import { AntdRegistry } from "@ant-design/nextjs-registry";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { App as AntdApp, ConfigProvider } from "antd";
import { useMemo, useState } from "react";

import { brandTheme } from "@/constants/brand";
import { FontSizeProvider, useFontSize } from "@/lib/font-size";
import { reactQueryConfig } from "@/lib/react-query";

/** antd sizes are in px, so scale its font and control heights with the user's text size. */
const ThemedConfig = ({ children }: { children: React.ReactNode }) => {
  const { scale } = useFontSize();
  const theme = useMemo(
    () => ({
      ...brandTheme,
      token: {
        ...brandTheme.token,
        fontSize: Math.round(brandTheme.token.fontSize * scale),
        controlHeight: Math.round(32 * scale),
        controlHeightSM: Math.round(24 * scale),
        controlHeightLG: Math.round(brandTheme.token.controlHeightLG * scale),
      },
    }),
    [scale]
  );

  return <ConfigProvider theme={theme}>{children}</ConfigProvider>;
};

export const RootProvider = ({ children }: { children: React.ReactNode }) => {
  const [queryClient] = useState(() => new QueryClient(reactQueryConfig));

  return (
    <QueryClientProvider client={queryClient}>
      {/* `layer` puts antd's CSS in @layer antd (ordered in globals.css) so
          Tailwind utilities win over antd's global resets, e.g. on <a>. */}
      <AntdRegistry layer>
        <FontSizeProvider>
          <ThemedConfig>
            <AntdApp notification={{ maxCount: 3 }}>{children}</AntdApp>
          </ThemedConfig>
        </FontSizeProvider>
      </AntdRegistry>
    </QueryClientProvider>
  );
};
