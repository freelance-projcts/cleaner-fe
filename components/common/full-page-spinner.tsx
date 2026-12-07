import { Spin } from "antd";

export const FullPageSpinner = () => (
  <div className="grid min-h-dvh place-items-center bg-zinc-50">
    <Spin size="large" />
  </div>
);
