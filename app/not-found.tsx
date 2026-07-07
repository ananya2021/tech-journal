import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { PageWrapper } from "@/components/layout/page-wrapper";

export default function NotFound() {
  return (
    <PageWrapper className="items-center justify-center">
      <Container className="flex flex-col items-center py-24 text-center">
        <p className="font-mono text-sm text-muted-foreground">404</p>
        <h1 className="mt-3 font-serif text-4xl text-foreground sm:text-5xl">
          This page hasn&apos;t been written yet.
        </h1>
        <p className="mt-4 max-w-sm text-muted-foreground">
          The entry you&apos;re looking for doesn&apos;t exist in this
          notebook.
        </p>
        <Button asChild size="lg" className="mt-8">
          <Link href="/">Back to Home</Link>
        </Button>
      </Container>
    </PageWrapper>
  );
}