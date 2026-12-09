import type { ComponentProps } from "react";
import type { MDXComponents } from "mdx/types";

import { isExternalHref, safeHref } from "@/lib/safe-href";

/**
 * Typography/component overrides used to render compiled MDX (via
 * lib/mdx.tsx's compileMdx) across every published content type — Journal
 * entries and Projects today, Research eventually. Kept as a single shared
 * map so the reading experience stays visually consistent and so it's never
 * defined twice. This is separate from components/editor/markdown-preview.tsx,
 * which intentionally uses its own react-markdown component map for the
 * Writing Studio's live preview (see PROJECT.md Section 6).
 */
export const mdxComponents: MDXComponents = {
  h1: (props: ComponentProps<"h1">) => (
    <h1 className="mb-5 mt-0 font-serif text-4xl text-foreground" {...props} />
  ),
  h2: (props: ComponentProps<"h2">) => (
    <h2 className="mb-4 mt-12 font-serif text-3xl text-foreground" {...props} />
  ),
  h3: (props: ComponentProps<"h3">) => (
    <h3 className="mb-3 mt-10 font-serif text-2xl text-foreground" {...props} />
  ),
  h4: (props: ComponentProps<"h4">) => (
    <h4 className="mb-3 mt-8 font-serif text-xl text-foreground" {...props} />
  ),
  p: (props: ComponentProps<"p">) => (
    <p className="mb-6 text-lg leading-relaxed text-foreground/90" {...props} />
  ),
  ul: (props: ComponentProps<"ul">) => (
    <ul
      className="mb-6 ml-6 list-disc space-y-2 text-lg leading-relaxed text-foreground/90"
      {...props}
    />
  ),
  ol: (props: ComponentProps<"ol">) => (
    <ol
      className="mb-6 ml-6 list-decimal space-y-2 text-lg leading-relaxed text-foreground/90"
      {...props}
    />
  ),
  li: (props: ComponentProps<"li">) => <li className="pl-1" {...props} />,
  strong: (props: ComponentProps<"strong">) => (
    <strong className="font-semibold text-foreground" {...props} />
  ),
  em: (props: ComponentProps<"em">) => (
    <em className="italic text-foreground/90" {...props} />
  ),
  del: (props: ComponentProps<"del">) => (
    <del className="text-muted-foreground line-through" {...props} />
  ),
  a: ({ href, children, ...props }: ComponentProps<"a">) => {
    const cleanHref = safeHref(href);
    if (!cleanHref) {
      return <span className="text-foreground/80">{children}</span>;
    }
    const external = isExternalHref(cleanHref);
    return (
      <a
        {...props}
        href={cleanHref}
        className="font-medium text-foreground underline decoration-accent-lavender decoration-2 underline-offset-4 transition-colors duration-300 hover:text-accent-lavender"
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
      >
        {children}
      </a>
    );
  },
  blockquote: (props: ComponentProps<"blockquote">) => (
    <blockquote
      className="my-8 border-l-2 border-accent-lavender/60 pl-6 font-serif text-xl italic text-foreground/80"
      {...props}
    />
  ),
  code: (props: ComponentProps<"code">) => (
    <code
      className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground"
      {...props}
    />
  ),
  pre: (props: ComponentProps<"pre">) => (
    <pre
      className="mb-6 overflow-x-auto rounded-xl border border-border bg-[#1E1E1E] p-5 font-mono text-sm leading-relaxed text-[#F5F0EB]"
      {...props}
    />
  ),
  img: (props: ComponentProps<"img">) => (
    <span className="my-8 block overflow-hidden rounded-2xl border border-border">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="w-full" alt={props.alt ?? ""} {...props} />
    </span>
  ),
  hr: () => <hr className="my-12 border-border" />,
  table: (props: ComponentProps<"table">) => (
    <div className="my-8 overflow-x-auto rounded-xl border border-border">
      <table className="w-full border-collapse text-left text-sm" {...props} />
    </div>
  ),
  thead: (props: ComponentProps<"thead">) => (
    <thead className="bg-muted" {...props} />
  ),
  th: (props: ComponentProps<"th">) => (
    <th
      className="border-b border-border px-4 py-3 font-medium text-foreground"
      {...props}
    />
  ),
  td: (props: ComponentProps<"td">) => (
    <td className="border-b border-border px-4 py-3 text-foreground/90" {...props} />
  ),
  input: (props: ComponentProps<"input">) => (
    <input className="mr-2 h-3.5 w-3.5 accent-foreground" disabled {...props} />
  ),
};