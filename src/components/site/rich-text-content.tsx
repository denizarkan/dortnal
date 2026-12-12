import { Fragment, type ReactNode } from "react";
import { isRichTextDocument, safeRichTextLink, type RichTextDocument, type RichTextNode } from "@/lib/events/rich-text";

function renderNode(node: RichTextNode, key: string): ReactNode {
  if (node.type === "text") {
    let text: ReactNode = node.text ?? "";
    for (const mark of node.marks ?? []) {
      if (mark.type === "bold") text = <strong>{text}</strong>;
      if (mark.type === "italic") text = <em>{text}</em>;
      if (mark.type === "underline") text = <u>{text}</u>;
      if (mark.type === "strike") text = <s>{text}</s>;
      if (mark.type === "link") { const href = safeRichTextLink(mark.attrs?.href); if (href) text = <a href={href} rel="noopener noreferrer">{text}</a>; }
    }
    return <Fragment key={key}>{text}</Fragment>;
  }
  const content = (node.content ?? []).map((child, index) => renderNode(child, `${key}-${index}`));
  switch (node.type) {
    case "paragraph": return <p key={key}>{content}</p>;
    case "heading": return <h2 key={key}>{content}</h2>;
    case "bulletList": return <ul key={key}>{content}</ul>;
    case "orderedList": return <ol key={key} start={typeof node.attrs?.start === "number" ? node.attrs.start : 1}>{content}</ol>;
    case "listItem": return <li key={key}>{content}</li>;
    case "blockquote": return <blockquote key={key}>{content}</blockquote>;
    case "hardBreak": return <br key={key} />;
    case "horizontalRule": return <hr key={key} />;
    default: return null;
  }
}
export function RichTextContent({ document, fallback, className }: { document: RichTextDocument | null; fallback: string; className?: string }) {
  return <div className={className}>{document && isRichTextDocument(document) ? document.content.map((node, index) => renderNode(node, String(index))) : fallback}</div>;
}
