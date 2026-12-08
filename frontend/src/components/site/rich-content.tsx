import sanitizeHtml from "sanitize-html";
import { cn } from "@/lib/utils";

const options: sanitizeHtml.IOptions = {
  allowedTags: [
    "p", "br", "strong", "b", "em", "i", "u", "s", "ul", "ol", "li", "a", "h2", "h3", "h4",
    "blockquote", "img", "figure", "figcaption", "hr", "code", "pre", "table", "thead", "tbody", "tr", "th", "td",
  ],
  allowedAttributes: {
    a: ["href", "target", "rel", "title"],
    img: ["src", "alt", "title", "width", "height", "class"],
    "*": ["class"],
  },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  transformTags: {
    a: (tagName, attribs) => ({
      tagName,
      attribs: attribs.target === "_blank" ? { ...attribs, rel: "noopener noreferrer" } : attribs,
    }),
  },
};

export function RichContent({ html, className }: { html?: string | null; className?: string }) {
  if (!html) return null;
  const clean = sanitizeHtml(html, options);
  return <div className={cn("prose-article", className)} dangerouslySetInnerHTML={{ __html: clean }} />;
}
