import { describe, it, expect } from "vitest";
import { getGreeting } from "./utils";

function at(hh: number, mm: number) {
  const d = new Date(2026, 0, 15);
  d.setHours(hh, mm, 0, 0);
  return d;
}

describe("getGreeting", () => {
  it.each([
    [3, 59, "Selamat malam"],
    [4, 0, "Selamat pagi"],
    [10, 0, "Selamat pagi"],
    [10, 1, "Selamat siang"],
    [15, 0, "Selamat siang"],
    [15, 1, "Selamat sore"],
    [18, 0, "Selamat sore"],
    [18, 1, "Selamat malam"],
    [0, 0, "Selamat malam"],
    [23, 59, "Selamat malam"],
  ])("%02d:%02d -> %s", (hh, mm, expected) => {
    expect(getGreeting(at(hh, mm))).toBe(expected);
  });
});
