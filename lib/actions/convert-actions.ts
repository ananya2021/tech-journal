"use server";

import { ownerAction } from "@/lib/auth/owner-action";

export interface ConvertPrefill {
  title: string;
  description: string;
  tags: string[];
}

export const buildConvertToProjectParams = ownerAction(
  async function buildConvertToProjectParams(
    prefill: ConvertPrefill
  ): Promise<URLSearchParams> {
    const params = new URLSearchParams();
    params.set("prefillTitle", prefill.title);
    params.set("prefillDescription", prefill.description);
    params.set("prefillTags", prefill.tags.join(","));
    return params;
  }
);

export const buildConvertToJournalParams = ownerAction(
  async function buildConvertToJournalParams(
    prefill: ConvertPrefill
  ): Promise<URLSearchParams> {
    const params = new URLSearchParams();
    params.set("prefillTitle", prefill.title);
    params.set("prefillExcerpt", prefill.description);
    params.set("prefillTags", prefill.tags.join(","));
    return params;
  }
);
