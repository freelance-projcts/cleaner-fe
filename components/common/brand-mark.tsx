import { COMPANY } from "@/constants/company";

type BrandMarkProps = {
  /** Tile edge in px. */
  size?: number;
  className?: string;
};

/**
 * The Sahaja "S" tile from the client's logo, set in type so it stays sharp
 * at any size. Swap for the official artwork (public/) once it's supplied.
 */
export const BrandMark = ({ size = 40, className = "" }: BrandMarkProps) => (
  <span
    aria-hidden
    className={`grid shrink-0 select-none place-items-center rounded-[24%] bg-tile font-display font-extrabold leading-none text-brand ${className}`}
    style={{ width: size, height: size, fontSize: Math.round(size * 0.66) }}
  >
    S
  </span>
);

type WordmarkProps = {
  /** "stack" puts CLEANING SERVICE under SAHAJA, like the letterhead. */
  layout?: "stack" | "inline";
  className?: string;
};

/** "SAHAJA CLEANING SERVICE" in the logo's bold red uppercase. */
export const Wordmark = ({ layout = "stack", className = "" }: WordmarkProps) =>
  layout === "inline" ? (
    <span className={`font-display font-extrabold uppercase tracking-tight text-brand ${className}`}>
      {COMPANY.name}
    </span>
  ) : (
    <span className={`flex flex-col font-display font-extrabold uppercase leading-none text-brand ${className}`}>
      <span className="text-[1.05em] tracking-tight">{COMPANY.shortName}</span>
      <span className="mt-1 text-[0.5em] tracking-[0.14em]">Cleaning Service</span>
    </span>
  );
