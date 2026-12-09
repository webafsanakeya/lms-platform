import type { ElementType, ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";

type StyledProps = {
  node?: unknown;
  className?: string;
  children?: ReactNode;
};

// react-markdown also passes a `node` prop; keep it out of the DOM
function el(tag: string, base: string) {
  const Tag = tag as ElementType;
  return function Styled({ node, className, ...rest }: StyledProps) {
    void node;
    return <Tag className={[base, className].filter(Boolean).join(" ")} {...rest} />;
  };
}

// Lesson text is written by instructors, so it is treated as untrusted input:
// react-markdown escapes raw HTML (no scripts), and images are not allowed.
export function Markdown({ children }: { children: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm, remarkBreaks]}
      disallowedElements={["img"]}
      components={{
        h1: el("h2", "mt-8 mb-3 font-display text-2xl font-extrabold"),
        h2: el("h2", "mt-8 mb-3 font-display text-2xl font-extrabold"),
        h3: el("h3", "mt-6 mb-2 text-xl font-bold"),
        p: el("p", "my-4 leading-7"),
        ul: el("ul", "my-4 list-disc space-y-1 pl-6"),
        ol: el("ol", "my-4 list-decimal space-y-1 pl-6"),
        blockquote: el(
          "blockquote",
          "my-4 border-l-4 border-ink bg-brand-yellow/30 px-4 py-2",
        ),
        pre: el(
          "pre",
          "my-4 overflow-x-auto border-2 border-ink bg-ink p-4 text-sm text-white [&>code]:bg-transparent [&>code]:p-0",
        ),
        code: el(
          "code",
          "rounded bg-black/10 px-1.5 py-0.5 font-mono text-[0.9em]",
        ),
        th: el("th", "border-2 border-ink bg-brand-yellow px-3 py-2 text-left"),
        td: el("td", "border-2 border-ink px-3 py-2"),
        a: ({ href, children }) => (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold underline"
          >
            {children}
          </a>
        ),
        table: ({ children }) => (
          <div className="my-4 overflow-x-auto">
            <table className="w-full border-2 border-ink text-sm">{children}</table>
          </div>
        ),
      }}
    >
      {children}
    </ReactMarkdown>
  );
}