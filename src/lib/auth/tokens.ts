import { createHash, randomBytes, randomInt } from "node:crypto";

export function generateToken(): string {
  return randomBytes(32).toString("hex");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/**
 * Generates a permanent Player ID like `PWG-482913`.
 */
export function generatePlayerId(): string {
  const num = randomInt(100000, 999999);
  return `PWG-${num}`;
}

const ADJECTIVES = [
  "Sunny",
  "Clever",
  "Bouncy",
  "Cozy",
  "Lucky",
  "Happy",
  "Swift",
  "Jolly",
];

const NOUNS = [
  "Fox",
  "Otter",
  "Panda",
  "Owl",
  "Koala",
  "Rabbit",
  "Dolphin",
  "Lynx",
];

export function generateRandomUsername(): string {
  const adj = ADJECTIVES[randomInt(0, ADJECTIVES.length)];
  const noun = NOUNS[randomInt(0, NOUNS.length)];
  const digits = randomInt(10, 999);
  return `${adj}${noun}${digits}`;
}

export function generateRandomPassword(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$";
  let result = "";
  for (let i = 0; i < 12; i++) {
    result += chars[randomInt(0, chars.length)];
  }
  return result;
}
