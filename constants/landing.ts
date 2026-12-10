// Content for the public site. The service list and wording are starting
// copy for the client to confirm; the photos are free-to-use Pexels images
// (pexels.com/license) to be swapped for Sahaja's own when available.

const PEXELS_QUERY = "?auto=compress&cs=tinysrgb&w=1880";
const pexels = (id: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg${PEXELS_QUERY}`;

export const IMAGES = {
  heroTeam: { src: pexels(6195125), alt: "Cleaning team in orange uniforms with their equipment" },
  teamPortrait: { src: pexels(6195121), alt: "Three cleaning staff in uniform ready for a shift" },
} as const;

/** next.config.ts allows exactly this host, path and query for next/image. */
export const PEXELS_IMAGE_PATTERN = {
  protocol: "https",
  hostname: "images.pexels.com",
  pathname: "/photos/**",
  search: PEXELS_QUERY,
} as const;

export const SECTORS = [
  "Offices",
  "Factories",
  "Hospitals",
  "Schools",
  "Banks",
  "Hotels",
  "Shops",
  "Homes",
] as const;
