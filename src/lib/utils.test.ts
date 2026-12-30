import { describe, it, expect } from "vitest";
import { getGreeting } from "./utils";

// Jam dinyatakan dalam WIB (UTC+7), apa pun zona waktu mesin tempat test berjalan.
function wib(hh: number, mm: number) {
  return new Date(Date.UTC(2026, 0, 15, hh - 7, mm));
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
  ])("%02d:%02d WIB -> %s", (hh, mm, expected) => {
    expect(getGreeting(wib(hh, mm))).toBe(expected);
  });

  it("memakai WIB walau jam UTC menunjukkan siang (11:22 UTC = 18:22 WIB)", () => {
    expect(getGreeting(new Date(Date.UTC(2026, 11, 30, 11, 22)))).toBe("Selamat malam");
  });
});
