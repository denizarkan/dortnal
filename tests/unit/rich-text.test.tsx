import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { RichTextContent } from "../../src/components/site/rich-text-content";
import { isRichTextDocument, plainTextToRichText, richTextToPlain, safeRichTextLink, type RichTextDocument } from "../../src/lib/events/rich-text";

const document: RichTextDocument = {
  type: "doc", content: [
    { type: "heading", attrs: { level: 3 }, content: [{ type: "text", text: "Buluşma" }] },
    { type: "paragraph", content: [{ type: "text", text: "Kalın", marks: [{ type: "bold" }, { type: "underline" }] }, { type: "text", text: " ve italik", marks: [{ type: "italic" }] }] },
    { type: "bulletList", content: [{ type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Bir madde" }] }] }] },
    { type: "paragraph", content: [{ type: "text", text: "Bağlantı", marks: [{ type: "link", attrs: { href: "https://example.com/event" } }] }] },
  ],
};

describe("saved rich event descriptions", () => {
  it("validates and renders formatting and lists while keeping a plain-text representation", () => {
    expect(isRichTextDocument(document)).toBe(true);
    const html = renderToStaticMarkup(<RichTextContent document={document} fallback="" />);
    expect(html).toContain("<h2>Buluşma</h2>");
    expect(html).toContain("<u><strong>Kalın</strong></u>");
    expect(html).toContain("<em> ve italik</em>");
    expect(html).toContain("<ul><li><p>Bir madde</p></li></ul>");
    expect(html).toContain('href="https://example.com/event"');
    expect(richTextToPlain(document)).toBe("Buluşma\nKalın ve italik\nBir madde\nBağlantı");
  });
  it("preserves existing plain text and line breaks without interpreting HTML", () => {
    const text = 'İlk satır\n<img src=x onerror="alert(1)">';
    const converted = plainTextToRichText(text);
    expect(isRichTextDocument(converted)).toBe(true);
    expect(richTextToPlain(converted)).toBe(text);
    const html = renderToStaticMarkup(<RichTextContent document={converted} fallback="" />);
    expect(html).not.toContain("<img"); expect(html).toContain("&lt;img");
    expect(renderToStaticMarkup(<RichTextContent document={null} fallback={text} />)).toContain("&lt;img");
  });
  it("rejects executable links, unsupported nodes, and unsupported marks", () => {
    for (const href of ["javascript:alert(1)", "data:text/html,hello", "java\nscript:alert(1)", "https://name:password@example.com/"]) {
      expect(safeRichTextLink(href)).toBeNull();
      expect(isRichTextDocument({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Click", marks: [{ type: "link", attrs: { href } }] }] }] })).toBe(false);
    }
    expect(isRichTextDocument({ type: "doc", content: [{ type: "script", text: "alert(1)" }] })).toBe(false);
    expect(isRichTextDocument({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "x", marks: [{ type: "html" }] }] }] })).toBe(false);
    expect(safeRichTextLink("mailto:hello@example.com")).toBe("mailto:hello@example.com");
    expect(safeRichTextLink("tel:+905308511140")).toBe("tel:+905308511140");
  });
  it("does not spread content attributes into the public HTML", () => {
    const doc: RichTextDocument = { type: "doc", content: [{ type: "paragraph", attrs: { onclick: "alert(1)", style: "color:red" }, content: [{ type: "text", text: "Safe text" }] }] };
    const html = renderToStaticMarkup(<RichTextContent document={doc} fallback="" />);
    expect(html).toBe("<div><p>Safe text</p></div>");
  });
  it("rejects excessive text and nesting", () => {
    expect(isRichTextDocument(plainTextToRichText("x".repeat(12001)))).toBe(false);
    let nested = { type: "paragraph", content: [{ type: "text", text: "x" }] } as RichTextDocument["content"][number];
    for (let n = 0; n < 20; n++) nested = { type: "blockquote", content: [nested] };
    expect(isRichTextDocument({ type: "doc", content: [nested] })).toBe(false);
  });
});
