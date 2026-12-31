// Deskripsi arisan disimpan sebagai HTML sederhana dari editor (paragraf, tebal, miring, daftar).
// Deskripsi lama berupa teks biasa tetap didukung.

export const RICH_TEXT_TAGS = ["p", "br", "strong", "em", "ul", "ol", "li"];

const ENTITIES: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&nbsp;": " " };

// Editor selalu menghasilkan HTML yang diawali paragraf atau daftar; teks lain dianggap teks biasa.
export function isRichText(value: string): boolean {
  return /^\s*<(p|ul|ol)[\s>]/i.test(value);
}

// Teks polos dari deskripsi (untuk pratinjau dan penghitungan panjang).
export function richTextToPlain(value: string): string {
  if (!isRichText(value)) return value.trim();
  return value
    .replace(/<br\s*\/?>|<\/p>|<\/li>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (m) => ENTITIES[m] ?? m)
    .trim();
}

export function richTextLength(value: string): number {
  return richTextToPlain(value).length;
}

// Mengubah teks biasa menjadi HTML paragraf agar bisa dimuat ke editor.
export function plainToEditorHtml(value: string): string {
  if (isRichText(value)) return value;
  const lines = value.split("\n");
  return lines.map((line) => `<p>${escapeHtml(line)}</p>`).join("");
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
