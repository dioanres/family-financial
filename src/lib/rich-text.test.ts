import { describe, expect, it } from "vitest";
import { isRichText, plainToEditorHtml, richTextLength, richTextToPlain } from "./rich-text";

describe("richTextToPlain", () => {
  it("mengubah HTML editor menjadi teks dengan baris baru", () => {
    expect(richTextToPlain("<p>Halo</p><ul><li>satu</li><li>dua</li></ul>")).toBe("Halo\nsatu\ndua");
  });

  it("mempertahankan teks biasa apa adanya", () => {
    expect(richTextToPlain("  arisan keluarga  ")).toBe("arisan keluarga");
  });

  it("mendekode entitas HTML umum", () => {
    expect(richTextToPlain("<p>A &amp; B &lt;3</p>")).toBe("A & B <3");
  });
});

describe("richTextLength", () => {
  it("menghitung panjang teks, bukan panjang tag", () => {
    expect(richTextLength("<p><strong>abc</strong></p>")).toBe(3);
    expect(richTextLength("<p></p>")).toBe(0);
  });
});

describe("isRichText", () => {
  it("membedakan HTML dari teks biasa", () => {
    expect(isRichText("<p>x</p>")).toBe(true);
    expect(isRichText("arisan 5 < 10 orang")).toBe(false);
    expect(isRichText("<b>teks lama</b>")).toBe(false);
  });
});

describe("plainToEditorHtml", () => {
  it("membungkus tiap baris dengan paragraf dan meng-escape HTML", () => {
    expect(plainToEditorHtml("baris 1\n<b>baris 2</b>")).toBe("<p>baris 1</p><p>&lt;b&gt;baris 2&lt;/b&gt;</p>");
  });

  it("tidak mengubah HTML yang sudah ada", () => {
    expect(plainToEditorHtml("<p>x</p>")).toBe("<p>x</p>");
  });
});
