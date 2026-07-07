import * as React from "react";
import { cn } from "@/lib/utils";
import type { SectionWrapperProps } from "@/types";

const Section = React.forwardRef<HTMLElement, SectionWrapperProps>(
  ({ children, className, id }, ref) => {
    return (
      <section
        ref={ref}
        id={id}
        className={cn("py-20 sm:py-28", className)}
      >
        {children}
      </section>
    );
  }
);
Section.displayName = "Section";

export { Section };