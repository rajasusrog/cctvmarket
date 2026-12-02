import { getProduct, products, type Product } from "@/lib/catalog";
import { DEMO_RULES } from "@/lib/copy";
import { gstAmount } from "@/lib/pricing";

export { DEMO_RULES };

export type Line = { slug: string; qty: number };

export type IssueLevel = "conflict" | "needs-confirmation" | "ok";

export type Issue = { level: IssueLevel; code: string; message: string };

export type CheckStatus = "verified" | "conflict" | "needs-confirmation";

export function explodeLines(lines: Line[]) {
  const merged = new Map<string, number>();
  const unknown: string[] = [];
  for (const line of lines) {
    const qty = Math.round(Number(line.qty));
    if (!Number.isFinite(qty) || qty < 1) continue;
    const product = getProduct(line.slug);
    if (!product) {
      unknown.push(line.slug);
      continue;
    }
    const parts = product.kitIncludes?.length
      ? product.kitIncludes.map((part) => ({ slug: part.slug, qty: part.qty * qty }))
      : [{ slug: product.slug, qty }];
    for (const part of parts) {
      const item = getProduct(part.slug);
      if (!item) {
        unknown.push(part.slug);
        continue;
      }
      merged.set(part.slug, (merged.get(part.slug) ?? 0) + part.qty);
    }
  }
  return {
    unknown,
    lines: [...merged.entries()].map(([slug, qty]) => ({ slug, qty, product: getProduct(slug) as Product })),
  };
}

export function checkCompatibility(input: Line[]): { status: CheckStatus; issues: Issue[] } {
  const { unknown, lines } = explodeLines(input);
  const issues: Issue[] = [];
  for (const slug of unknown) {
    issues.push({ level: "needs-confirmation", code: "unknown", message: `Unknown item ${slug}.` });
  }

  const cameras = lines.filter((line) => line.product.category === "cameras");
  const recorders = lines.filter((line) => line.product.category === "recorders");
  const supplies = lines.filter((line) => line.product.category === "power");
  const switches = lines.filter((line) => line.product.category === "poe");

  if (!cameras.length) {
    issues.push({ level: "needs-confirmation", code: "no-camera", message: "No camera is in the selection yet." });
  }
  if (!recorders.length) {
    issues.push({ level: "needs-confirmation", code: "no-recorder", message: "No recorder is in the selection yet." });
  }
  if (recorders.length > 1) {
    issues.push({
      level: "needs-confirmation",
      code: "many-recorders",
      message: "More than one recorder is selected. Channel and PoE checks use the first recorder only.",
    });
  }

  const recorder = recorders[0]?.product;
  const ipQty = cameras.filter((line) => line.product.tech === "ip").reduce((sum, line) => sum + line.qty, 0);
  const analogQty = cameras.filter((line) => line.product.tech === "analog-hd").reduce((sum, line) => sum + line.qty, 0);
  const cameraQty = ipQty + analogQty;

  if (ipQty && analogQty) {
    issues.push({
      level: "conflict",
      code: "mixed-tech",
      message: "The selection mixes IP and analog HD cameras. Demo rules do not treat one recorder as a match for both.",
    });
  }
  if (recorder && ipQty && recorder.tech === "analog-hd") {
    issues.push({
      level: "conflict",
      code: "ip-on-dvr",
      message: `${ipQty} IP camera${ipQty === 1 ? "" : "s"} cannot use ${recorder.model}. That recorder is listed as analog HD. Demo rules mark IP cameras and DVRs as incompatible.`,
    });
  }
  if (recorder && analogQty && recorder.tech === "ip") {
    issues.push({
      level: "conflict",
      code: "analog-on-nvr",
      message: `${analogQty} analog HD camera${analogQty === 1 ? "" : "s"} cannot use ${recorder.model}. That recorder is listed as an NVR for IP cameras.`,
    });
  }
  if (recorder?.channels && cameraQty > recorder.channels) {
    issues.push({
      level: "conflict",
      code: "channels",
      message: `${cameraQty} cameras is above ${recorder.model}'s sample-card channel count of ${recorder.channels}.`,
    });
  }
  if (recorder?.maxCameraMp) {
    for (const camera of cameras) {
      if (camera.product.cameraMp && camera.product.cameraMp > recorder.maxCameraMp) {
        issues.push({
          level: "conflict",
          code: "resolution",
          message: `${camera.product.model} lists ${camera.product.cameraMp} MP. ${recorder.model} lists a maximum of ${recorder.maxCameraMp} MP. Demo rules mark that as a conflict.`,
        });
      }
    }
  }
  if (ipQty && recorder?.tech === "ip") {
    const ports = (recorder.poePorts || 0) + switches.reduce((sum, line) => sum + line.product.poePorts * line.qty, 0);
    if (ports < ipQty) {
      issues.push({
        level: "needs-confirmation",
        code: "poe-ports",
        message: `PoE ports on ${recorder.model}${switches.length ? " plus the selected switch" : ""} total ${ports}. PoE cameras total ${ipQty}. Add a PoE switch, or confirm another power method. Wattage is not on the sample cards, and the demo list has no injector.`,
      });
    }
  }
  if (analogQty && supplies.length === 0) {
    issues.push({
      level: "needs-confirmation",
      code: "analog-power",
      message: "Analog HD cameras in this list need a separate power supply. None is selected, so this stays unconfirmed.",
    });
  }

  const hasBlock = issues.some((issue) => issue.level === "conflict" || issue.level === "needs-confirmation");
  if (recorder && cameras.length && !hasBlock) {
    issues.push({
      level: "ok",
      code: "match",
      message: "Under the demo rules, this camera and recorder combination matches. This is not a manufacturer approval.",
    });
  }

  const status: CheckStatus = issues.some((issue) => issue.level === "conflict")
    ? "conflict"
    : issues.some((issue) => issue.level === "needs-confirmation")
      ? "needs-confirmation"
      : "verified";

  return { status, issues };
}

export function kitGaps(input: Line[]) {
  const { lines } = explodeLines(input);
  const gaps: string[] = [];
  const cameras = lines.filter((line) => line.product.category === "cameras");
  const recorders = lines.filter((line) => line.product.category === "recorders");
  const storage = lines.filter((line) => line.product.category === "storage");
  const cables = lines.filter((line) => line.product.category === "cables");
  if (!cameras.length) gaps.push("No camera is selected.");
  if (!recorders.length) gaps.push("No recorder is selected.");
  if (recorders.length && !storage.length) {
    gaps.push("No storage drive is selected. The sample recorders ship with an empty bay.");
  }
  if (cameras.length && !cables.length) {
    gaps.push("No cable is selected. Any length in the catalogue is a placeholder, not a measurement.");
  }
  gaps.push("Installation is not a line and has no price. This demo does not state a service area.");
  return gaps;
}

export function goodsTotal(input: Line[]) {
  const { lines } = explodeLines(input);
  const exGst = lines.reduce((sum, line) => sum + line.product.priceInr * line.qty, 0);
  const gst = lines.reduce((sum, line) => sum + gstAmount(line.product.priceInr * line.qty, line.product.gstRate), 0);
  return { exGst, gst, incGst: exGst + gst };
}

export type RetentionInput = {
  cameras: number;
  bitrateMbps: number;
  hoursPerDay: number;
  driveTb: number;
  usableFraction: number;
};

export function clampRetention(input: RetentionInput): RetentionInput {
  return {
    cameras: Math.min(64, Math.max(0, Math.round(input.cameras))),
    bitrateMbps: Math.min(20, Math.max(0.5, Number(input.bitrateMbps) || 0.5)),
    hoursPerDay: Math.min(24, Math.max(1, Number(input.hoursPerDay) || 1)),
    driveTb: Math.min(20, Math.max(0, Number(input.driveTb) || 0)),
    usableFraction: Math.min(1, Math.max(0.5, Number(input.usableFraction) || 0.9)),
  };
}

export function estimateRetention(input: RetentionInput) {
  const value = clampRetention(input);
  const gbPerCameraDay = (value.bitrateMbps * 3600 * value.hoursPerDay) / 8 / 1024;
  const gbPerDay = gbPerCameraDay * value.cameras;
  const usableGb = value.driveTb * 1024 * value.usableFraction;
  const days = gbPerDay > 0 ? usableGb / gbPerDay : 0;
  const driveTbFor30 = gbPerDay > 0 ? (gbPerDay * 30) / value.usableFraction / 1024 : 0;
  return { ...value, gbPerDay, usableGb, days, driveTbFor30 };
}

export function retentionAssumptions(input: RetentionInput) {
  const value = clampRetention(input);
  return [
    "Continuous recording. Motion-only recording is not estimated.",
    `${value.cameras} camera${value.cameras === 1 ? "" : "s"} at ${value.bitrateMbps} Mbps each. Bitrate is an assumption you can change. It is not a measurement from a camera.`,
    `${value.hoursPerDay} recording hours per day.`,
    `Usable capacity is ${Math.round(value.usableFraction * 100)}% of the drive. The rest is treated as unavailable to recording.`,
    "1 TB is treated as 1024 GB in this sum.",
    "The figure is a planning estimate. It is not a promise of how many days a recorder will keep.",
  ];
}

export function formatDays(days: number) {
  if (!Number.isFinite(days) || days <= 0) return "No estimate yet";
  if (days >= 10) return `${Math.round(days)} days`;
  return `${days.toFixed(1)} days`;
}

export type SceneId = "shop-entrance" | "parking" | "home-gate";

export const scenes: { id: SceneId; label: string; caption: string; lines: Line[] }[] = [
  {
    id: "shop-entrance",
    label: "Shop entrance",
    caption: "Illustrated shopfront. Not footage, and not a prediction of what a camera will record.",
    lines: [
      { slug: "bullet-outdoor-4mp-poe", qty: 4 },
      { slug: "nvr-4-poe", qty: 1 },
      { slug: "hdd-2tb", qty: 1 },
      { slug: "cat6-305", qty: 1 },
    ],
  },
  {
    id: "parking",
    label: "Parking area",
    caption: "Illustrated parking rows. Not footage, and not a measure of coverage.",
    lines: [
      { slug: "turret-outdoor-5mp-poe", qty: 4 },
      { slug: "nvr-4-poe", qty: 1 },
      { slug: "hdd-4tb", qty: 1 },
      { slug: "cat6-305", qty: 1 },
    ],
  },
  {
    id: "home-gate",
    label: "Home gate",
    caption: "Illustrated gate. Not footage, and not a measure of how far a lens can see.",
    lines: [
      { slug: "bullet-outdoor-4mp-poe", qty: 2 },
      { slug: "nvr-4-poe", qty: 1 },
      { slug: "hdd-2tb", qty: 1 },
      { slug: "cat6-50", qty: 1 },
    ],
  },
];

export function sceneById(id: string | undefined) {
  return scenes.find((scene) => scene.id === id);
}

export const finderBudgets = [
  { id: "under-15", label: "Under ₹15,000", ceiling: 15000 },
  { id: "15-40", label: "₹15,000 to ₹40,000", ceiling: 40000 },
  { id: "40-80", label: "₹40,000 to ₹80,000", ceiling: 80000 },
  { id: "over-80", label: "Above ₹80,000", ceiling: 150000 },
] as const;

export type FinderInput = {
  property: "home" | "shop" | "apartment" | "installer";
  goal: "entrance" | "indoor" | "perimeter" | "overview";
  cameras: 2 | 4 | 8;
  cabling: "coax" | "ethernet" | "none" | "unsure";
  budget: (typeof finderBudgets)[number]["id"];
};

export function recommendSetup(input: FinderInput) {
  const analog = input.cabling === "coax";
  const cameraSlug = analog
    ? input.goal === "indoor"
      ? "dome-indoor-2mp-analog"
      : "bullet-indoor-2mp-analog"
    : input.goal === "indoor"
      ? "dome-indoor-4mp-ip"
      : "bullet-outdoor-4mp-poe";
  const recorderSlug = analog ? (input.cameras > 4 ? "dvr-8" : "dvr-4") : input.cameras > 4 ? "nvr-8-poe" : "nvr-4-poe";
  const driveSlug = input.cameras > 4 ? "hdd-4tb" : "hdd-2tb";
  const lines: Line[] = [
    { slug: cameraSlug, qty: input.cameras },
    { slug: recorderSlug, qty: 1 },
    { slug: driveSlug, qty: 1 },
  ];
  if (analog) lines.push({ slug: input.cameras > 4 ? "psu-8" : "psu-4", qty: 1 }, { slug: "coax-90", qty: 1 });
  else lines.push({ slug: input.cameras > 2 ? "cat6-305" : "cat6-50", qty: 1 });

  const reasons: { title: string; text: string }[] = [];
  if (input.property === "installer") {
    reasons.push({
      title: "You said you already know the trade",
      text: "This is still a starter list from the sample cards. If you have a model number, use search. Nothing here is a design for a client site.",
    });
  } else if (input.property === "apartment") {
    reasons.push({
      title: "Apartment association",
      text: "The list is a starting bill only. This demo does not book a survey and does not say installation is available.",
    });
  } else if (input.property === "shop") {
    reasons.push({
      title: "Shop",
      text: "The camera count you chose is applied to one sample model. It does not decide where each camera should point.",
    });
  } else {
    reasons.push({
      title: "Home",
      text: "This is a first list for the camera count you chose, not a floor plan.",
    });
  }

  if (analog) {
    reasons.push({
      title: "Existing coax",
      text: "Analog HD cameras and a DVR are used. The 4 MP analog bullet is left out because the demo DVRs list a 2 MP maximum. The 2 MP bullet is marked indoor on its card, so do not treat it as an outdoor rating.",
    });
  } else if (input.cabling === "unsure") {
    reasons.push({
      title: "Cabling not identified",
      text: "An IP list is shown so you have something to edit. It is not a verified match until you know whether the building is coax or Ethernet. If it is coax, switch to the analog HD models and run the compatibility check.",
    });
  } else if (input.cabling === "none") {
    reasons.push({
      title: "No cable reported",
      text: "IP cameras and an NVR are used. A cable reel is included as a placeholder length, not a measured run. New cabling is not priced as installation.",
    });
  } else {
    reasons.push({
      title: "Ethernet reported",
      text: "IP cameras and an NVR are used. Analog HD models were not included.",
    });
  }

  reasons.push({
    title: "Recorder and drive",
    text: input.cameras > 4
      ? "Eight cameras need the 8-channel sample recorder. A 4 TB drive is included so the calculator has a capacity to edit."
      : "The 4-channel sample recorder covers this camera count. A 2 TB drive is included so the calculator has a capacity to edit.",
  });

  const check = checkCompatibility(lines);
  const totals = goodsTotal(lines);
  const ceiling = finderBudgets.find((band) => band.id === input.budget)?.ceiling ?? 40000;
  const openQuestions = input.cabling === "unsure"
    ? ["Cabling is unknown, so do not treat the device match as a decision until coax or Ethernet is confirmed."]
    : [];

  return { lines, reasons, check, totals, ceiling, overBudget: totals.incGst > ceiling, openQuestions };
}

export const compatibilityPresets: { id: string; label: string; lines: Line[] }[] = [
  { id: "shop", label: "Four-camera shop devices", lines: scenes[0].lines },
  {
    id: "ip-dvr",
    label: "IP camera with a DVR",
    lines: [
      { slug: "bullet-outdoor-4mp-poe", qty: 1 },
      { slug: "dvr-4", qty: 1 },
    ],
  },
  {
    id: "mp",
    label: "4 MP analog camera with a DVR",
    lines: [
      { slug: "bullet-outdoor-4mp-analog", qty: 1 },
      { slug: "dvr-4", qty: 1 },
      { slug: "psu-4", qty: 1 },
    ],
  },
  {
    id: "channels",
    label: "Eight cameras on a 4-channel NVR",
    lines: [
      { slug: "bullet-outdoor-4mp-poe", qty: 8 },
      { slug: "nvr-4-poe", qty: 1 },
    ],
  },
  {
    id: "power",
    label: "Analog cameras without a power supply",
    lines: [
      { slug: "dome-indoor-2mp-analog", qty: 2 },
      { slug: "dvr-4", qty: 1 },
    ],
  },
];

export function selectionRetention(input: Line[]) {
  const { lines } = explodeLines(input);
  const cameras = lines.filter((line) => line.product.category === "cameras");
  const drives = lines.filter((line) => line.product.capacityTb);
  const cameraCount = cameras.reduce((sum, line) => sum + line.qty, 0);
  const bitrateValues = cameras.flatMap((line) => Array.from({ length: line.qty }, () => line.product.bitrateMbps ?? 4));
  const bitrate = bitrateValues.length ? Math.max(...bitrateValues) : 4;
  const driveTb = drives.reduce((sum, line) => sum + (line.product.capacityTb ?? 0) * line.qty, 0);
  const usedFallback = cameras.some((line) => line.product.bitrateMbps == null);
  const estimate = estimateRetention({ cameras: cameraCount, bitrateMbps: bitrate, hoursPerDay: 24, driveTb, usableFraction: 0.9 });
  const notes = [
    usedFallback ? "A camera without a planning bitrate was treated as 4 Mbps." : "Bitrate is the highest planning figure on the selected camera cards, applied to every camera.",
    "Hours are set at 24 until you change them in the calculator.",
  ];
  return { estimate, notes, cameraCount, bitrate, driveTb };
}

export const compareFields: { key: keyof Product; label: string; format?: (product: Product) => string | null }[] = [
  { key: "model", label: "Model", format: (product) => product.model },
  { key: "tech", label: "Technology", format: (product) => (product.tech === "ip" ? "IP" : product.tech === "analog-hd" ? "Analog HD" : null) },
  {
    key: "cameraMp",
    label: "Resolution",
    format: (product) =>
      product.cameraMp ? `${product.cameraMp} MP on the sample card` : product.maxCameraMp ? `Recorder maximum ${product.maxCameraMp} MP on the sample card` : product.capacityTb ? `${product.capacityTb} TB sample drive` : null,
  },
  { key: "night", label: "Night imaging", format: (product) => product.night },
  { key: "fov", label: "Field of view", format: (product) => product.fov },
  { key: "weather", label: "Weather rating", format: (product) => product.weather },
  { key: "audio", label: "Audio", format: (product) => product.audio },
  { key: "warranty", label: "Warranty", format: (product) => product.warranty },
  { key: "channels", label: "Channels", format: (product) => (product.channels ? String(product.channels) : null) },
  { key: "poePorts", label: "PoE ports", format: (product) => (product.poePorts ? String(product.poePorts) : product.poe ? "Camera lists PoE" : null) },
];

export function addableProducts() {
  return products.filter((product) => product.demoQty > 0 && product.category !== "kits");
}
