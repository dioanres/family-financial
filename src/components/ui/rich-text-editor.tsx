"use client";

import { useEffect } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Bold, Italic, List, ListOrdered } from "lucide-react";
import { plainToEditorHtml, richTextLength } from "@/lib/rich-text";

interface RichTextEditorProps {
  id?: string;
  value: string;
  onChange: (html: string) => void;
  maxLength?: number;
  placeholder?: string;
}

// Editor WYSIWYG sederhana: tebal, miring, dan daftar. Nilai yang dikirim berupa HTML.
export function RichTextEditor({ id, value, onChange, maxLength, placeholder }: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: false,
        blockquote: false,
        codeBlock: false,
        code: false,
        horizontalRule: false,
        strike: false,
      }),
    ],
    content: plainToEditorHtml(value),
    immediatelyRender: false,
    editorProps: {
      attributes: {
        id: id ?? "",
        "aria-label": placeholder ?? "Deskripsi",
        class: "min-h-[96px] px-3 py-2 text-sm leading-relaxed focus:outline-none [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-1 [&_ul]:list-disc [&_ul]:pl-5",
      },
    },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
  });

  // Sinkronkan nilai dari luar (mis. form dikosongkan setelah disimpan).
  useEffect(() => {
    if (!editor) return;
    const current = editor.isEmpty ? "" : editor.getHTML();
    if (value === current) return;
    if (value === "" && editor.isEmpty) return;
    editor.commands.setContent(plainToEditorHtml(value), false);
  }, [editor, value]);

  if (!editor) return <div className="min-h-[140px] rounded-lg border bg-background" aria-hidden="true" />;

  const length = richTextLength(value);
  const toolbarButton = (active: boolean) =>
    `grid size-9 place-items-center rounded-lg border text-muted-foreground hover:bg-accent ${active ? "bg-accent text-primary" : "bg-background"}`;

  return (
    <div className="overflow-hidden rounded-lg border bg-background focus-within:ring-2 focus-within:ring-ring">
      <div role="toolbar" aria-label="Format teks" className="flex flex-wrap gap-1 border-b p-1.5">
        <button type="button" aria-label="Tebal" aria-pressed={editor.isActive("bold")} onClick={() => editor.chain().focus().toggleBold().run()} className={toolbarButton(editor.isActive("bold"))}>
          <Bold size={16} />
        </button>
        <button type="button" aria-label="Miring" aria-pressed={editor.isActive("italic")} onClick={() => editor.chain().focus().toggleItalic().run()} className={toolbarButton(editor.isActive("italic"))}>
          <Italic size={16} />
        </button>
        <button type="button" aria-label="Daftar bullet" aria-pressed={editor.isActive("bulletList")} onClick={() => editor.chain().focus().toggleBulletList().run()} className={toolbarButton(editor.isActive("bulletList"))}>
          <List size={16} />
        </button>
        <button type="button" aria-label="Daftar bernomor" aria-pressed={editor.isActive("orderedList")} onClick={() => editor.chain().focus().toggleOrderedList().run()} className={toolbarButton(editor.isActive("orderedList"))}>
          <ListOrdered size={16} />
        </button>
      </div>
      <EditorContent editor={editor} />
      {maxLength !== undefined && (
        <p className={`px-3 pb-2 text-right text-xs tabular-nums ${length > maxLength ? "text-destructive" : "text-muted-foreground"}`}>
          {length}/{maxLength}
        </p>
      )}
    </div>
  );
}
