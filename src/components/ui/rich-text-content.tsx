"use client";

import { useEffect, useState } from "react";
import DOMPurify from "dompurify";
import { RICH_TEXT_TAGS, isRichText } from "@/lib/rich-text";

// Menampilkan deskripsi kaya teks. HTML hanya dibersihkan di browser (DOMPurify butuh DOM),
// lalu ditampilkan dengan tag yang diizinkan saja. Sebelum itu, tampil sebagai teks biasa.
export function RichTextContent({ value, className }: { value: string; className?: string }) {
  const [clean, setClean] = useState<string | null>(null);

  useEffect(() => {
    if (!isRichText(value)) return;
    setClean(DOMPurify.sanitize(value, { ALLOWED_TAGS: RICH_TEXT_TAGS, ALLOWED_ATTR: [] }));
  }, [value]);

  if (!isRichText(value)) {
    // Deskripsi lama berupa teks biasa: tampilkan apa adanya (React meng-escape isinya).
    return <p className={`whitespace-pre-line ${className ?? ""}`}>{value}</p>;
  }
  if (clean === null) {
    return <p className={`text-muted-foreground ${className ?? ""}`}>{richTextFallback(value)}</p>;
  }
  return (
    <div
      className={`[&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-1 [&_ul]:list-disc [&_ul]:pl-5 ${className ?? ""}`}
      dangerouslySetInnerHTML={{ __html: clean }}
    />
  );
}

// Teks polos sementara sebelum HTML dibersihkan di browser.
function richTextFallback(value: string): string {
  return value.replace(/<br\s*\/?>|<\/p>|<\/li>/gi, "\n").replace(/<[^>]+>/g, "").trim();
}
