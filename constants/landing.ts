// Content for the public site. The service list and wording are starting
// copy for the client to confirm; the photos are free-to-use Pexels images
// (pexels.com/license) to be swapped for Sahaja's own when available.

const PEXELS_QUERY = "?auto=compress&cs=tinysrgb&w=1880";
const pexels = (id: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg${PEXELS_QUERY}`;

export const IMAGES = {
  heroTeam: { src: pexels(6195125), alt: "Cleaning team in orange uniforms with their equipment" },
  facade: { src: pexels(33728684), alt: "Cleaner working on the glass facade of a high-rise" },
  floor: { src: pexels(6197106), alt: "Close view of a floor being mopped" },
  hospitality: { src: pexels(3769711), alt: "Cleaner mopping a cafe floor before opening" },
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

export const PROCESS_STEPS = [
  {
    title: "Walk the site",
    body: "We visit, measure the space and note every surface, schedule and safety need before quoting.",
  },
  {
    title: "Plan the shifts",
    body: "A written cleaning plan sets tasks, frequency and staffing for each area of your premises.",
  },
  {
    title: "Deploy the team",
    body: "Trained, uniformed staff from our nearest branch start on the agreed date with their own equipment.",
  },
  {
    title: "Supervise and report",
    body: "Supervisors check the work on site and keep you updated, so standards stay where you set them.",
  },
] as const;
