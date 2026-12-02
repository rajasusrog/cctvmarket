export type Tech = "ip" | "analog-hd";

export type CategoryId =
  | "cameras"
  | "recorders"
  | "kits"
  | "storage"
  | "poe"
  | "power"
  | "cables"
  | "accessories";

export type ApplicationId = "home" | "shop" | "apartment" | "parking" | "gate";

export type Product = {
  slug: string;
  model: string;
  name: string;
  category: CategoryId;
  priceInr: number;
  gstRate: number;
  demoQty: number;
  summary: string;
  box: string[];
  tech: Tech | null;
  poe: boolean;
  poePorts: number;
  channels: number | null;
  maxCameraMp: number | null;
  cameraMp: number | null;
  bitrateMbps: number | null;
  capacityTb: number | null;
  night: string | null;
  fov: string | null;
  weather: string | null;
  audio: string | null;
  warranty: string | null;
  applications: ApplicationId[];
  keywords: string[];
  kitIncludes?: { slug: string; qty: number }[];
};

export const GST_RATE = 0.18;

const NIGHT = "Sample card lists infrared LEDs. No measured night range is published here.";
const FOV_102 = "Sample card lists 102° diagonal. Not measured for this site.";
const FOV_90 = "Sample card lists 90° diagonal. Not measured for this site.";
const IP67 = "Sample card says IP67. No test certificate is published here.";
const IP66 = "Sample card says IP66. No test certificate is published here.";
const INDOOR = "Sample card lists indoor use. No outdoor rating is published here.";
const MIC = "Sample card lists a built-in microphone.";
const NO_AUDIO = "No audio is listed on the sample card.";
const PLACES: ApplicationId[] = ["home", "shop", "apartment", "parking", "gate"];

type Draft = Partial<Product> & Pick<Product, "slug" | "model" | "name" | "category" | "priceInr" | "summary" | "box" | "keywords">;

function item(draft: Draft): Product {
  return {
    gstRate: GST_RATE,
    demoQty: 12,
    tech: null,
    poe: false,
    poePorts: 0,
    channels: null,
    maxCameraMp: null,
    cameraMp: null,
    bitrateMbps: null,
    capacityTb: null,
    night: null,
    fov: null,
    weather: null,
    audio: null,
    warranty: null,
    applications: [],
    ...draft,
  };
}

const raw: Product[] = [
  item({
    slug: "bullet-outdoor-4mp-poe",
    model: "CM-BLT-4POE",
    name: "Outdoor bullet camera, 4 MP PoE",
    category: "cameras",
    priceInr: 4280,
    summary: "Sample IP bullet for an entrance, a gate, or a parking row. Weather text below is the sample card, not a certificate.",
    box: ["Demo camera", "Wall bracket", "Screw pack", "Sample card"],
    tech: "ip",
    poe: true,
    cameraMp: 4,
    bitrateMbps: 4,
    night: NIGHT,
    fov: FOV_102,
    weather: IP67,
    audio: MIC,
    applications: ["shop", "parking", "gate", "home"],
    keywords: ["outdoor", "poe", "power over ethernet", "bullet", "camera", "ip", "4mp"],
  }),
  item({
    slug: "dome-outdoor-4mp-poe",
    model: "CM-DOM-4POE",
    name: "Outdoor dome camera, 4 MP PoE",
    category: "cameras",
    priceInr: 4560,
    summary: "Sample IP dome for a soffit or a shop ceiling near a door. The dome shape is not a vandal rating.",
    box: ["Demo camera", "Ceiling trim", "Screw pack", "Sample card"],
    tech: "ip",
    poe: true,
    cameraMp: 4,
    bitrateMbps: 4,
    night: NIGHT,
    fov: FOV_102,
    weather: IP67,
    audio: MIC,
    applications: ["shop", "parking", "apartment", "gate"],
    keywords: ["outdoor", "poe", "dome", "camera", "ip", "4mp"],
  }),
  item({
    slug: "turret-outdoor-5mp-poe",
    model: "CM-TRT-5POE",
    name: "Outdoor turret camera, 5 MP PoE",
    category: "cameras",
    priceInr: 6120,
    summary: "Sample 5 MP turret. Pair it only with a recorder whose sample card lists at least 5 MP.",
    box: ["Demo camera", "Mount", "Screw pack", "Sample card"],
    tech: "ip",
    poe: true,
    cameraMp: 5,
    bitrateMbps: 6,
    night: NIGHT,
    fov: FOV_90,
    weather: IP67,
    audio: NO_AUDIO,
    applications: ["parking", "gate", "shop"],
    keywords: ["outdoor", "poe", "turret", "camera", "ip", "5mp"],
  }),
  item({
    slug: "dome-indoor-4mp-ip",
    model: "CM-DOM-4IP",
    name: "Indoor dome camera, 4 MP PoE",
    category: "cameras",
    priceInr: 3990,
    summary: "Sample indoor IP dome. The card does not list an outdoor rating.",
    box: ["Demo camera", "Ceiling trim", "Sample card"],
    tech: "ip",
    poe: true,
    cameraMp: 4,
    bitrateMbps: 4,
    night: NIGHT,
    fov: FOV_102,
    weather: INDOOR,
    audio: MIC,
    applications: ["home", "shop", "apartment"],
    keywords: ["indoor", "poe", "dome", "camera", "ip", "4mp"],
  }),
  item({
    slug: "dome-indoor-2mp-analog",
    model: "CM-DOM-2AHD",
    name: "Indoor dome camera, 2 MP analog HD",
    category: "cameras",
    priceInr: 1890,
    summary: "Sample analog HD dome for a building that already has coax. It needs a DVR and a separate power supply.",
    box: ["Demo camera", "Power lead listed on the sample card", "Sample card"],
    tech: "analog-hd",
    poe: false,
    cameraMp: 2,
    bitrateMbps: 2,
    night: NIGHT,
    fov: FOV_90,
    weather: INDOOR,
    audio: NO_AUDIO,
    applications: ["home", "shop", "apartment"],
    keywords: ["indoor", "analog", "ahd", "dvr", "dome", "camera", "2mp", "coax"],
  }),
  item({
    slug: "bullet-indoor-2mp-analog",
    model: "CM-BLT-2AHD",
    name: "Indoor bullet camera, 2 MP analog HD",
    category: "cameras",
    priceInr: 1740,
    summary: "Sample 2 MP analog HD bullet. It stays inside the demo DVR maximum of 2 MP.",
    box: ["Demo camera", "Bracket", "Sample card"],
    tech: "analog-hd",
    poe: false,
    cameraMp: 2,
    bitrateMbps: 2,
    night: NIGHT,
    fov: FOV_90,
    weather: INDOOR,
    audio: NO_AUDIO,
    applications: ["home", "shop"],
    keywords: ["indoor", "analog", "ahd", "dvr", "bullet", "camera", "2mp", "coax"],
  }),
  item({
    slug: "bullet-outdoor-4mp-analog",
    model: "CM-BLT-4AHD",
    name: "Outdoor bullet camera, 4 MP analog HD",
    category: "cameras",
    priceInr: 2490,
    summary: "Sample 4 MP analog HD bullet. The demo DVRs list a 2 MP maximum, so this pair is a conflict under the demo rules.",
    box: ["Demo camera", "Bracket", "Sample card"],
    tech: "analog-hd",
    poe: false,
    cameraMp: 4,
    bitrateMbps: 4,
    night: NIGHT,
    fov: FOV_102,
    weather: IP66,
    audio: NO_AUDIO,
    applications: ["gate", "shop", "parking"],
    keywords: ["outdoor", "analog", "ahd", "dvr", "bullet", "camera", "4mp", "coax"],
  }),
  item({
    slug: "dvr-4",
    model: "CM-DVR-4",
    name: "4-channel analog HD recorder",
    category: "recorders",
    priceInr: 5450,
    demoQty: 10,
    summary: "Sample DVR for analog HD cameras. The card lists 4 channels and a 2 MP maximum. The drive bay is empty.",
    box: ["Demo recorder", "Power adapter listed on the sample card", "Empty SATA bay. Drive sold separately.", "Sample card"],
    tech: "analog-hd",
    channels: 4,
    maxCameraMp: 2,
    audio: NO_AUDIO,
    applications: PLACES,
    keywords: ["dvr", "recorder", "analog", "ahd", "4 channel", "coax"],
  }),
  item({
    slug: "dvr-8",
    model: "CM-DVR-8",
    name: "8-channel analog HD recorder",
    category: "recorders",
    priceInr: 7900,
    demoQty: 10,
    summary: "Sample 8-channel DVR. Same 2 MP maximum as the 4-channel model. The drive bay is empty.",
    box: ["Demo recorder", "Power adapter listed on the sample card", "Empty SATA bay. Drive sold separately.", "Sample card"],
    tech: "analog-hd",
    channels: 8,
    maxCameraMp: 2,
    audio: NO_AUDIO,
    applications: PLACES,
    keywords: ["dvr", "recorder", "analog", "ahd", "8 channel", "coax"],
  }),
  item({
    slug: "nvr-4-poe",
    model: "CM-NVR-4P",
    name: "4-channel PoE network recorder",
    category: "recorders",
    priceInr: 9800,
    demoQty: 10,
    summary: "Sample NVR for IP cameras. The card lists 4 channels, 4 PoE ports, and an 8 MP maximum. Wattage is not listed. The drive bay is empty.",
    box: ["Demo recorder", "Power adapter listed on the sample card", "Empty SATA bay. Drive sold separately.", "Sample card"],
    tech: "ip",
    poe: true,
    poePorts: 4,
    channels: 4,
    maxCameraMp: 8,
    audio: NO_AUDIO,
    applications: PLACES,
    keywords: ["nvr", "recorder", "ip", "poe", "power over ethernet", "4 channel"],
  }),
  item({
    slug: "nvr-8-poe",
    model: "CM-NVR-8P",
    name: "8-channel PoE network recorder",
    category: "recorders",
    priceInr: 16400,
    demoQty: 8,
    summary: "Sample 8-channel NVR with 8 PoE ports on the card. Wattage is not listed. The drive bay is empty.",
    box: ["Demo recorder", "Power adapter listed on the sample card", "Empty SATA bay. Drive sold separately.", "Sample card"],
    tech: "ip",
    poe: true,
    poePorts: 8,
    channels: 8,
    maxCameraMp: 8,
    audio: NO_AUDIO,
    applications: PLACES,
    keywords: ["nvr", "recorder", "ip", "poe", "8 channel"],
  }),
  item({
    slug: "hdd-2tb",
    model: "CM-HDD-2",
    name: "2 TB surveillance drive",
    category: "storage",
    priceInr: 4200,
    demoQty: 10,
    summary: "Sample 2 TB drive for the recording estimate. Usable space is an assumption in the calculator, not a measured format result.",
    box: ["Demo drive", "Sample card"],
    capacityTb: 2,
    keywords: ["hdd", "hard disk", "storage", "2tb", "surveillance"],
  }),
  item({
    slug: "hdd-4tb",
    model: "CM-HDD-4",
    name: "4 TB surveillance drive",
    category: "storage",
    priceInr: 7600,
    demoQty: 8,
    summary: "Sample 4 TB drive. Use the calculator if you want to change bitrate or hours.",
    box: ["Demo drive", "Sample card"],
    capacityTb: 4,
    keywords: ["hdd", "hard disk", "storage", "4tb", "surveillance"],
  }),
  item({
    slug: "poe-switch-8",
    model: "CM-SW-8P",
    name: "8-port PoE switch",
    category: "poe",
    priceInr: 5400,
    demoQty: 8,
    summary: "Sample switch for when the recorder's PoE ports are fewer than the cameras. Wattage per port is not on the card.",
    box: ["Demo switch", "Power cord listed on the sample card", "Sample card"],
    poe: true,
    poePorts: 8,
    keywords: ["poe", "switch", "power over ethernet", "network"],
  }),
  item({
    slug: "psu-4",
    model: "CM-PSU-4",
    name: "4-output power supply",
    category: "power",
    priceInr: 980,
    demoQty: 14,
    summary: "Sample supply for up to four analog HD cameras. IP cameras in this list use PoE instead.",
    box: ["Demo supply", "Sample card"],
    keywords: ["power", "psu", "12v", "analog", "adapter"],
  }),
  item({
    slug: "psu-8",
    model: "CM-PSU-8",
    name: "8-output power supply",
    category: "power",
    priceInr: 1450,
    demoQty: 10,
    summary: "Sample supply for up to eight analog HD cameras.",
    box: ["Demo supply", "Sample card"],
    keywords: ["power", "psu", "12v", "analog", "adapter"],
  }),
  item({
    slug: "cat6-50",
    model: "CM-CAT6-50",
    name: "Cat6 cable, 50 m placeholder",
    category: "cables",
    priceInr: 1450,
    demoQty: 20,
    summary: "Placeholder length for a short IP run. It is not a measurement of a building.",
    box: ["Demo reel. 50 m is the listed placeholder.", "Sample card"],
    keywords: ["cable", "cabling", "cat6", "ethernet", "poe"],
  }),
  item({
    slug: "cat6-305",
    model: "CM-CAT6-305",
    name: "Cat6 cable, 305 m placeholder",
    category: "cables",
    priceInr: 6800,
    demoQty: 12,
    summary: "Placeholder box for a larger IP run. Measure the site before treating 305 m as the bill.",
    box: ["Demo box. 305 m is the listed placeholder.", "Sample card"],
    keywords: ["cable", "cabling", "cat6", "ethernet", "poe"],
  }),
  item({
    slug: "coax-90",
    model: "CM-RG59-90",
    name: "Coax and power cable, 90 m placeholder",
    category: "cables",
    priceInr: 3200,
    demoQty: 12,
    summary: "Placeholder coax bundle for analog HD cameras. Length is not a site measurement.",
    box: ["Demo bundle. 90 m is the listed placeholder.", "Sample card"],
    keywords: ["cable", "cabling", "coax", "rg59", "analog", "dvr"],
  }),
  item({
    slug: "mount",
    model: "CM-MNT-01",
    name: "Wall mount bracket",
    category: "accessories",
    priceInr: 240,
    demoQty: 30,
    summary: "Sample metal bracket. Whether a wall can take it is an installation question, and installation is not offered here.",
    box: ["Demo bracket", "Sample card"],
    keywords: ["mount", "bracket", "accessory"],
  }),
  item({
    slug: "bnc-pack",
    model: "CM-BNC-10",
    name: "BNC connector pack",
    category: "accessories",
    priceInr: 180,
    demoQty: 0,
    summary: "Listed so the catalogue can show an item that is not available in the demo. It cannot be added to the cart.",
    box: ["Not available in the demo catalogue."],
    keywords: ["bnc", "connector", "analog", "accessory"],
  }),
  item({
    slug: "shop-kit-4",
    model: "CM-KIT-SHOP4",
    name: "Four-camera shop kit",
    category: "kits",
    priceInr: 0,
    demoQty: 6,
    summary: "Sample bundle: four outdoor 4 MP PoE bullets, a 4-channel PoE NVR, a 2 TB drive, and a 305 m cable placeholder. The price is the sum of those placeholder prices, not a discount.",
    box: ["See the included models. Cable length is a placeholder."],
    tech: "ip",
    applications: ["shop", "parking"],
    keywords: ["kit", "shop", "outdoor", "poe", "4 camera", "nvr"],
    kitIncludes: [
      { slug: "bullet-outdoor-4mp-poe", qty: 4 },
      { slug: "nvr-4-poe", qty: 1 },
      { slug: "hdd-2tb", qty: 1 },
      { slug: "cat6-305", qty: 1 },
    ],
  }),
  item({
    slug: "home-kit-2",
    model: "CM-KIT-HOME2",
    name: "Two-camera home kit",
    category: "kits",
    priceInr: 0,
    demoQty: 6,
    summary: "Sample bundle: two indoor 4 MP PoE domes, a 4-channel PoE NVR, a 2 TB drive, and a 50 m cable placeholder. The price is the sum of those placeholder prices.",
    box: ["See the included models. Cable length is a placeholder."],
    tech: "ip",
    applications: ["home", "apartment"],
    keywords: ["kit", "home", "indoor", "poe", "2 camera", "nvr"],
    kitIncludes: [
      { slug: "dome-indoor-4mp-ip", qty: 2 },
      { slug: "nvr-4-poe", qty: 1 },
      { slug: "hdd-2tb", qty: 1 },
      { slug: "cat6-50", qty: 1 },
    ],
  }),
];

function withKitPrices(list: Product[]): Product[] {
  return list.map((product) => {
    if (!product.kitIncludes?.length) return product;
    const priceInr = product.kitIncludes.reduce((sum, line) => {
      const part = list.find((entry) => entry.slug === line.slug);
      return sum + (part ? part.priceInr * line.qty : 0);
    }, 0);
    return { ...product, priceInr };
  });
}

export const products: Product[] = withKitPrices(raw);

export const categories: { id: CategoryId; label: string; blurb: string }[] = [
  { id: "cameras", label: "Cameras", blurb: "Dome, bullet, and turret sample models." },
  { id: "recorders", label: "DVRs and NVRs", blurb: "Analog HD recorders and PoE network recorders. Channel counts are sample-card figures." },
  { id: "kits", label: "Kits", blurb: "Sample bundles. Cable length is a placeholder, and the price is the sum of the parts." },
  { id: "storage", label: "Storage", blurb: "Sample drives used by the recording-days estimate." },
  { id: "poe", label: "PoE and networking", blurb: "A sample PoE switch for when the recorder ports are not enough." },
  { id: "power", label: "Power supplies", blurb: "Sample supplies for analog HD cameras. IP cameras in this list use PoE." },
  { id: "cables", label: "Cables", blurb: "Placeholder reels. Lengths are not a measurement of your site." },
  { id: "accessories", label: "Accessories", blurb: "Brackets and connectors from the sample list." },
];

export const applications: { id: ApplicationId; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "shop", label: "Shop" },
  { id: "apartment", label: "Apartment" },
  { id: "parking", label: "Parking" },
  { id: "gate", label: "Gate" },
];

export function getProduct(slug: string) {
  return products.find((product) => product.slug === slug);
}

export function getCategory(id: string) {
  return categories.find((category) => category.id === id);
}

export function techLabel(tech: Tech | null) {
  if (tech === "ip") return "IP";
  if (tech === "analog-hd") return "Analog HD";
  return null;
}

const SYNONYMS: Record<string, string[]> = {
  poe: ["power over ethernet"],
  ethernet: ["poe", "cat6"],
  outdoor: ["bullet", "turret"],
  indoor: ["dome"],
  recorder: ["dvr", "nvr"],
  dvr: ["recorder", "analog"],
  nvr: ["recorder"],
  disk: ["hdd", "storage"],
  hdd: ["storage", "disk"],
  hard: ["hdd", "storage"],
  cable: ["cat6", "coax", "cabling"],
  cabling: ["cable", "cat6", "coax"],
  shop: ["retail"],
  camera: ["bullet", "dome", "turret"],
  analog: ["ahd", "dvr"],
  ahd: ["analog"],
  switch: ["poe"],
  storage: ["hdd"],
};

function tokensOf(query: string) {
  return query
    .toLowerCase()
    .replace(/[^a-z0-9+\s.-]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 1 || /\d/.test(token));
}

function haystack(product: Product) {
  return [product.model, product.name, product.summary, product.category, product.keywords.join(" "), product.tech ?? ""]
    .join(" ")
    .toLowerCase();
}

function tokenHit(hay: string, token: string) {
  if (hay.includes(token)) return true;
  return (SYNONYMS[token] ?? []).some((extra) => hay.includes(extra));
}

export function searchProducts(query: string) {
  const tokens = tokensOf(query);
  if (!tokens.length) return { total: 0, items: [] as Product[] };
  const scored = products
    .map((product) => {
      const hay = haystack(product);
      if (!tokens.every((token) => tokenHit(hay, token))) return { product, score: 0 };
      const model = product.model.toLowerCase();
      const joined = tokens.join(" ");
      let score = 8;
      if (model === joined || product.slug === joined) score += 200;
      for (const token of tokens) {
        if (model.toLowerCase() === token) score += 120;
        else if (hay.includes(token)) score += 12;
      }
      return { product, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.product.model.localeCompare(b.product.model));
  return { total: scored.length, items: scored.slice(0, 24).map((entry) => entry.product) };
}

export function filterCatalog(options: { category?: string; tech?: string; application?: string; sort?: string }) {
  const list = products.filter((product) => {
    if (options.category && product.category !== options.category) return false;
    if (options.tech && product.tech !== options.tech) return false;
    if (options.application && !product.applications.includes(options.application as ApplicationId)) return false;
    return true;
  });
  const copy = [...list];
  if (options.sort === "price-asc") copy.sort((a, b) => a.priceInr - b.priceInr);
  else if (options.sort === "price-desc") copy.sort((a, b) => b.priceInr - a.priceInr);
  else if (options.sort === "model") copy.sort((a, b) => a.model.localeCompare(b.model));
  return copy;
}
