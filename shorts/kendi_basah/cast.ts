// Kendi Basah · THE CAST: data only. 2-4 big saturated shapes each, at most one mark on the face. Invented designs.
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";

const SKIN = "#FFF3E3";
const BASE = { stripeA: "#E54826", stripeB: "#F9F0E7", bandana: "#E13525", dots: "#FBEDE6", skin: SKIN, skinShade: [0.82, 0.78, 0.94] as [number, number, number] };

export interface CastMember { id: string; style: Style3; face: Face }

/** DIA / Si Kendi Bocor: young farmer, caping (conical hat added to the kit), moss-green shirt, red-brown sarong band */
export const HERO: CastMember = {
  id: "hero",
  style: { ...BASE, width: 1.0,
    clothes: [{ t: "plain", color: "#3F8A4A" }, { t: "buttons", ang: 0, s0: 0.62, s1: 0.98, n: 3, r: 0.035, color: "#F3E7C8" }, { t: "band", s0: 0.0, s1: 0.36, color: "#B5462E" }, { t: "band", s0: 0.17, s1: 0.2, color: "#E8B04A" }],
    hat: { t: "caping", color: "#E2C27A", band: "#A9824A" }, hair: { color: "#2B1E1A", theta: 0.7 } },
  face: { eyes: "O", mouth: "smile", eyesY: 0.02 },
};

/** the RICH MERCHANT: wide body, black peci, white shirt under an open gold vest, black belt, big mustache */
export const MERCHANT: CastMember = {
  id: "merchant",
  style: { ...BASE, width: 1.3,
    clothes: [{ t: "plain", color: "#E9B83A" }, { t: "open", s0: 0.4, s1: 1.28, a0: 0.12, a1: 0.26, inner: "#F6F1E6" }, { t: "buttons", ang: 0.0, s0: 0.6, s1: 1.0, n: 3, r: 0.03, color: "#2A2A2A" },
      { t: "band", s0: 0.3, s1: 0.4, color: "#1E1A1C" }],
    hat: { t: "peci", color: "#1C1A20" }, hair: { color: "#151216", theta: 0.75 }, mark: { t: "mustache" } },
  face: { eyes: "moon", lid: 0.45, mouth: "smirk", mouthTilt: -0.1, brows: { ang: -0.12, height: 0.02 }, eyesY: 0.035 },
};

/** background trader 1 (woman): red headscarf, orange blouse */
export const TRADER1: CastMember = {
  id: "trader1",
  style: { ...BASE, width: 1.05, clothes: [{ t: "plain", color: "#E8762E" }, { t: "band", s0: 0.0, s1: 0.3, color: "#5A3FA0" }], hat: null, hair: { color: "#C8322E", theta: 0.95 } },
  face: { eyes: "arc", mouth: "smile", eyesY: 0.02 },
};

/** background trader 2 (man): blue striped shirt, grey hair */
export const TRADER2: CastMember = {
  id: "trader2",
  style: { ...BASE, stripeA: "#2F62C9", stripeB: "#F7F0E8", width: 1.05, hat: null, hair: { color: "#8C8C94", theta: 0.55 } },
  face: { eyes: "O", mouth: "line", eyesY: 0.02 },
};
