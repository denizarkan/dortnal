export type RichTextMark = { type: string; attrs?: Record<string, unknown> };
export type RichTextNode = { type: string; text?: string; attrs?: Record<string, unknown>; marks?: RichTextMark[]; content?: RichTextNode[] };
export type RichTextDocument = RichTextNode & { type: "doc"; content: RichTextNode[] };

export function safeRichTextLink(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 2048 || /[\u0000-\u0020\u007f]/.test(value)) return null;
  try {
    const url = new URL(value);
    return ["https:", "http:", "mailto:", "tel:"].includes(url.protocol) && !url.username && !url.password ? value : null;
  } catch { return null; }
}

export function isRichTextDocument(value: unknown): value is RichTextDocument {
  if (!value || typeof value !== "object" || (value as RichTextNode).type !== "doc" || !Array.isArray((value as RichTextNode).content)) return false;
  let nodes = 0;
  let textLength = 0;
  const blocks = new Set(["paragraph", "heading", "bulletList", "orderedList", "blockquote", "horizontalRule"]);
  const visit = (raw: unknown, depth: number, parent: string): boolean => {
    if (++nodes > 2000 || depth > 16 || !raw || typeof raw !== "object") return false;
    const node = raw as RichTextNode;
    if (parent === "doc" || parent === "blockquote") { if (!blocks.has(node.type)) return false; }
    else if (parent === "bulletList" || parent === "orderedList") { if (node.type !== "listItem") return false; }
    else if (parent === "listItem") { if (!blocks.has(node.type)) return false; }
    else if (parent === "paragraph" || parent === "heading") { if (node.type !== "text" && node.type !== "hardBreak") return false; }
    if (node.type === "text") {
      if (typeof node.text !== "string" || !node.text.length || node.content !== undefined) return false;
      textLength += node.text.length;
      if (textLength > 12000 || (node.marks !== undefined && !Array.isArray(node.marks))) return false;
      return !node.marks || (node.marks.length <= 6 && node.marks.every(mark => {
        if (!mark || typeof mark !== "object") return false;
        if (mark.type === "link") return !!safeRichTextLink(mark.attrs?.href);
        return ["bold", "italic", "underline", "strike"].includes(mark.type);
      }));
    }
    if (node.text !== undefined || node.marks !== undefined) return false;
    if (node.type === "heading" && node.attrs?.level !== 3) return false;
    if (node.type === "orderedList" && node.attrs?.start !== undefined && (!Number.isSafeInteger(node.attrs.start) || Number(node.attrs.start) < 1 || Number(node.attrs.start) > 100000)) return false;
    if (node.type === "horizontalRule" || node.type === "hardBreak") return node.content === undefined;
    if (node.content === undefined) return node.type === "paragraph" || node.type === "heading";
    return Array.isArray(node.content) && node.content.every(child => visit(child, depth + 1, node.type));
  };
  try {
    return JSON.stringify(value).length <= 120000 && (value as RichTextDocument).content.every(node => visit(node, 1, "doc")) && richTextToPlain(value as RichTextDocument).length <= 12000;
  } catch { return false; }
}

export function richTextToPlain(doc: RichTextDocument): string {
  const text = (node: RichTextNode): string => {
    if (node.type === "text") return node.text ?? "";
    if (node.type === "hardBreak") return "\n";
    const separator = node.type === "paragraph" || node.type === "heading" ? "" : "\n";
    return (node.content ?? []).map(text).join(separator);
  };
  return text(doc).trim();
}
export function plainTextToRichText(text: string): RichTextDocument {
  return { type: "doc", content: text.split(/\r?\n/).map(line => ({ type: "paragraph", ...(line ? { content: [{ type: "text", text: line }] } : {}) })) };
}
