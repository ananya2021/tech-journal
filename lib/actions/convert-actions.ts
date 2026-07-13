"use server";

export interface ConvertPrefill {
  title: string;
  description: string;
  tags: string[];
}

export async function buildConvertToProjectParams(
  prefill: ConvertPrefill
): Promise<URLSearchParams> {
  const params = new URLSearchParams();
  params.set("prefillTitle", prefill.title);
  params.set("prefillDescription", prefill.description);
  params.set("prefillTags", prefill.tags.join(","));
  return params;
}

export async function buildConvertToJournalParams(
  prefill: ConvertPrefill
): Promise<URLSearchParams> {
  const params = new URLSearchParams();
  params.set("prefillTitle", prefill.title);
  params.set("prefillExcerpt", prefill.description);
  params.set("prefillTags", prefill.tags.join(","));
  return params;
}