import { compile, run } from "@mdx-js/mdx";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import * as runtime from "react/jsx-runtime";
import type { MDXComponents } from "mdx/types";
import type { ComponentType } from "react";

type MDXContentComponent = ComponentType<{ components?: MDXComponents }>;

/**
 * Compiles a raw MDX string into a renderable React component using the
 * project's own react/jsx-runtime instance. This avoids the version-skew
 * issue that occurs when next-mdx-remote deserializes elements built
 * against a different React runtime than the rest of the app tree.
 *
 * format: "md" pins parsing to plain CommonMark + GFM rules rather than
 * the more permissive MDX/JSX dialect, so standard markdown emphasis
 * markers (**bold**, __bold__, *italic*, _italic_) are always parsed as
 * emphasis nodes instead of being left as literal text or misread as
 * JSX-adjacent syntax.
 */
export async function compileMdx(source: string): Promise<MDXContentComponent> {
  const compiled = await compile(source, {
    outputFormat: "function-body",
    format: "md",
    development: false,
    remarkPlugins: [remarkGfm, remarkMath],
    rehypePlugins: [rehypeKatex],
  });

  const { default: MDXContent } = await run(String(compiled), {
    ...runtime,
    baseUrl: import.meta.url,
  });

  return MDXContent as MDXContentComponent;
}