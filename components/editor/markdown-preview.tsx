"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import type { Components } from "react-markdown";
import "katex/dist/katex.min.css";

import { isExternalHref, safeHref } from "@/lib/safe-href";

const previewComponents: Components = {
  h1: (props) => (
    <h1 className="mb-5 mt-0 font-serif text-4xl text-foreground" {...props} />
  ),
  h2: (props) => (
    <h2 className="mb-4 mt-12 font-serif text-3xl text-foreground" {...props} />
  ),
  h3: (props) => (
    <h3 className="mb-3 mt-10 font-serif text-2xl text-foreground" {...props} />
  ),
  h4: (props) => (
    <h4 className="mb-3 mt-8 font-serif text-xl text-foreground" {...props} />
  ),
  p: (props) => (
    <p className="mb-6 text-lg leading-relaxed text-foreground/90" {...props} />
  ),
  ul: (props) => (
    <ul
      className="mb-6 ml-6 list-disc space-y-2 text-lg leading-relaxed text-foreground/90"
      {...props}
    />
  ),
  ol: (props) => (
    <ol
      className="mb-6 ml-6 list-decimal space-y-2 text-lg leading-relaxed text-foreground/90"
      {...props}
    />
  ),
  li: (props) => <li className="pl-1" {...props} />,
  strong: (props) => (
    <strong className="font-semibold text-foreground" {...props} />
  ),
  em: (props) => <em className="italic text-foreground/90" {...props} />,
  del: (props) => (
    <del className="text-muted-foreground line-through" {...props} />
  ),
  a: ({ href, children, ...props }) => {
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
  blockquote: (props) => (
    <blockquote
      className="my-8 border-l-2 border-accent-lavender/60 pl-6 font-serif text-xl italic text-foreground/80"
      {...props}
    />
  ),
  code: ({ children, ...props }) => (
    <code
      className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground"
      {...props}
    >
      {children}
    </code>
  ),
  pre: (props) => (
    <pre
      className="mb-6 overflow-x-auto rounded-xl border border-border bg-[#1E1E1E] p-5 font-mono text-sm leading-relaxed text-[#F5F0EB]"
      {...props}
    />
  ),
  img: ({ alt, ...props }) => (
    <span className="my-8 block overflow-hidden rounded-2xl border border-border">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="w-full" alt={alt ?? ""} {...props} />
    </span>
  ),
  hr: () => <hr className="my-12 border-border" />,
  table: (props) => (
    <div className="my-8 overflow-x-auto rounded-xl border border-border">
      <table className="w-full border-collapse text-left text-sm" {...props} />
    </div>
  ),
  thead: (props) => <thead className="bg-muted" {...props} />,
  th: (props) => (
    <th
      className="border-b border-border px-4 py-3 font-medium text-foreground"
      {...props}
    />
  ),
  td: (props) => (
    <td className="border-b border-border px-4 py-3 text-foreground/90" {...props} />
  ),
  input: (props) => (
    <input className="mr-2 h-3.5 w-3.5 accent-foreground" disabled {...props} />
  ),
};

export function MarkdownPreview({ content }: { content: string }) {
  if (!content.trim()) {
    return (
      <p className="text-sm italic text-muted-foreground">
        Nothing to preview yet. Start writing to see it here.
      </p>
    );
  }

  return (
    <div className="mx-auto max-w-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={previewComponents}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}