// Sahaja Cleaning Service brand (from the client's logo: a red "S" on a light
// grey tile, with a red "SAHAJA CLEANING SERVICE" wordmark).
export const BRAND = {
  red: "#E3131B", // fills: buttons, active states, the "S" mark
  redHover: "#C80F16",
  ink: "#0C0C0F", // portal sidebar / dark surfaces
  tile: "#EDEDEF", // the logo's grey tile
} as const;

// Tinted {text, background} pairs for stat icons / avatars in the portal.
export const TINTS = [
  { color: "#E3131B", bg: "#FDE8E9" },
  { color: "#0C0C0F", bg: "#EDEDEF" },
  { color: "#0E7C66", bg: "#E3F4EF" },
  { color: "#9A5B00", bg: "#FBF0DC" },
] as const;

const FIELD_FOCUS = {
  hoverBorderColor: "#A1A1AA",
  activeBorderColor: BRAND.ink,
  activeShadow: "0 0 0 3px rgba(12, 12, 15, 0.08)",
};

// antd theme shared across the whole app (see components/layout/root-provider).
// Shape rule: portal controls and surfaces use a 10px radius; the public site
// uses pill buttons and 28px image tiles (see app/globals.css).
export const brandTheme = {
  token: {
    colorPrimary: BRAND.red,
    colorLink: BRAND.red,
    colorLinkHover: BRAND.redHover,
    colorTextBase: "#18181B",
    borderRadius: 10,
    controlHeightLG: 46,
    fontSize: 14,
    fontFamily: "var(--font-geist), system-ui, sans-serif",
  },
  components: {
    Button: { fontWeight: 600, primaryShadow: "none" },
    Table: { headerBg: "#FAFAFA", headerColor: "#52525B" },
    // Brand red is also the error colour, so focused fields use ink instead:
    // a red border should only ever mean "something is wrong here".
    Input: FIELD_FOCUS,
    InputNumber: FIELD_FOCUS,
    DatePicker: FIELD_FOCUS,
    Select: { ...FIELD_FOCUS, activeOutlineColor: FIELD_FOCUS.activeShadow },
  },
};
