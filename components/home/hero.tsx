"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";

import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { SITE_CONFIG } from "@/lib/constants";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: (delay: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] },
  }),
};

export function Hero() {
  return (
    <section className="relative overflow-hidden pb-20 pt-16 sm:pb-28 sm:pt-24">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-accent-lavender/30 blur-3xl" />
        <div className="absolute right-10 top-40 h-56 w-56 rounded-full bg-accent-sage/25 blur-3xl" />
        <div className="absolute left-0 top-64 h-48 w-48 rounded-full bg-accent-peach/25 blur-3xl" />
      </div>

      <Container className="flex flex-col items-center text-center">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={0}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-1.5 shadow-soft"
        >
          <Sparkles className="h-3.5 w-3.5 text-accent-lavender" strokeWidth={2} />
          <span className="text-xs font-medium text-muted-foreground">
            A personal learning operating system
          </span>
        </motion.div>

        <motion.h1
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={0.1}
          className="text-balance font-serif text-5xl leading-[1.05] text-foreground sm:text-6xl md:text-7xl"
        >
          {SITE_CONFIG.name}
        </motion.h1>

        <motion.p
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={0.2}
          className="mt-6 max-w-xl text-balance text-lg leading-relaxed text-muted-foreground"
        >
          Build. Learn. Document. Repeat. A quiet, beautiful notebook for
          everything you discover about AI, programming, research, and
          technology.
        </motion.p>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={0.3}
          className="mt-10 flex flex-col items-center gap-4 sm:flex-row"
        >
          <Button size="lg" asChild>
            <Link href="/dashboard/new">
              Start Writing
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/dashboard">Explore Journal</Link>
          </Button>
        </motion.div>
      </Container>
    </section>
  );
}