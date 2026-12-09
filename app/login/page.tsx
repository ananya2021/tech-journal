import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { PageWrapper } from "@/components/layout/page-wrapper";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { LoginForm } from "@/components/auth/login-form";
import { getOwnerSession, sanitizeNextPath } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Owner Login",
  robots: {
    index: false,
    follow: false,
  },
};

interface LoginPageProps {
  searchParams: Promise<{ next?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { next } = await searchParams;
  const safeNext = sanitizeNextPath(next);

  const session = await getOwnerSession();
  if (session) {
    redirect(safeNext);
  }

  return (
    <PageWrapper>
      <Section className="pb-24 pt-16 sm:pt-24">
        <Container>
          <div className="mx-auto max-w-md">
            <Card>
              <CardHeader>
                <p className="mb-1 font-mono text-xs uppercase tracking-widest text-muted-foreground">
                  Owner Access
                </p>
                <h1 className="font-serif text-3xl leading-tight text-foreground">
                  Sign in
                </h1>
                <CardDescription>
                  Sign in with your owner password to create, edit, or publish entries.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <LoginForm nextPath={safeNext} />
              </CardContent>
            </Card>
          </div>
        </Container>
      </Section>
    </PageWrapper>
  );
}
