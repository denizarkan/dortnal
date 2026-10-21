"use client";
import { useEffect, useState } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { createTranslator } from "next-intl";
import { Bold, Italic, Underline, List, ListOrdered, Quote, Heading, Link2, Unlink, Undo2, Redo2 } from "lucide-react";
import { safeRichTextLink, type RichTextDocument } from "@/lib/events/rich-text";
import tr from "@/i18n/locales/tr.json";
import en from "@/i18n/locales/en.json";
import styles from "./admin.module.css";

export function RichTextEditor({ id, label, language, value, onChange, disabled, invalid }: {
  id: string; label: string; language: "tr" | "en"; value: RichTextDocument;
  onChange: (value: RichTextDocument) => void; disabled: boolean; invalid?: boolean;
}) {
  const t = createTranslator({ locale: language, messages: language === "tr" ? tr.Admin : en.Admin });
  const [linkError, setLinkError] = useState(false);
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [StarterKit.configure({ code: false, codeBlock: false, horizontalRule: false, heading: { levels: [3] }, link: { openOnClick: false } })],
    content: value,
    editable: !disabled,
    editorProps: { attributes: { id, role: "textbox", "aria-labelledby": `${id}-label`, "aria-multiline": "true", "aria-required": "true", lang: language, class: styles.richEditorContent } },
    onUpdate: ({ editor: current }) => onChange(current.getJSON() as RichTextDocument),
  });
  useEffect(() => { editor?.setEditable(!disabled, false); }, [editor, disabled]);
  useEffect(() => { editor?.view.dom.setAttribute("aria-invalid", invalid ? "true" : "false"); }, [editor, invalid]);
  const active = useEditorState({ editor, selector: ({ editor: current }) => ({
    bold: current?.isActive("bold") ?? false, italic: current?.isActive("italic") ?? false,
    underline: current?.isActive("underline") ?? false, bulletList: current?.isActive("bulletList") ?? false,
    orderedList: current?.isActive("orderedList") ?? false, blockquote: current?.isActive("blockquote") ?? false,
    heading: current?.isActive("heading") ?? false, link: current?.isActive("link") ?? false,
  }) });
  function editLink() {
    if (!editor) return;
    const href = window.prompt(t("richText.linkPrompt"), String(editor.getAttributes("link").href ?? "https://"));
    if (href === null) return;
    if (!href.trim()) { editor.chain().focus().extendMarkRange("link").unsetLink().run(); setLinkError(false); return; }
    const safe = safeRichTextLink(href.trim());
    if (!safe) { setLinkError(true); return; }
    setLinkError(false); editor.chain().focus().extendMarkRange("link").setLink({ href: safe }).run();
  }
  const tools = [
    { key: "bold", icon: Bold, pressed: active?.bold, action: () => editor?.chain().focus().toggleBold().run() },
    { key: "italic", icon: Italic, pressed: active?.italic, action: () => editor?.chain().focus().toggleItalic().run() },
    { key: "underline", icon: Underline, pressed: active?.underline, action: () => editor?.chain().focus().toggleUnderline().run() },
    { key: "heading", icon: Heading, pressed: active?.heading, action: () => editor?.chain().focus().toggleHeading({ level: 3 }).run() },
    { key: "bulletList", icon: List, pressed: active?.bulletList, action: () => editor?.chain().focus().toggleBulletList().run() },
    { key: "orderedList", icon: ListOrdered, pressed: active?.orderedList, action: () => editor?.chain().focus().toggleOrderedList().run() },
    { key: "quote", icon: Quote, pressed: active?.blockquote, action: () => editor?.chain().focus().toggleBlockquote().run() },
    { key: "link", icon: Link2, pressed: active?.link, action: editLink },
    { key: "unlink", icon: Unlink, action: () => editor?.chain().focus().unsetLink().run() },
    { key: "undo", icon: Undo2, action: () => editor?.chain().focus().undo().run() },
    { key: "redo", icon: Redo2, action: () => editor?.chain().focus().redo().run() },
  ] as const;
  return <div className={styles.field} lang={language}>
    <label id={`${id}-label`} htmlFor={id} onClick={() => editor?.commands.focus()}>{label}</label>
    <div className={styles.richEditor} data-invalid={invalid || undefined}>
      <div role="group" aria-label={t("richText.toolbar")} className={styles.richToolbar}>
        {tools.map(tool => <button key={tool.key} type="button" title={t(`richText.${tool.key}`)} aria-label={t(`richText.${tool.key}`)} aria-pressed={"pressed" in tool ? tool.pressed : undefined} disabled={disabled || !editor} onMouseDown={event => event.preventDefault()} onClick={tool.action}><tool.icon size={18} /></button>)}
      </div>
      <EditorContent editor={editor} />
    </div>
    {linkError && <p className={styles.error} role="alert">{t("richText.invalidLink")}</p>}
  </div>;
}
