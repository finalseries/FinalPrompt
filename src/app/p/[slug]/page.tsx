import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PromptView } from "@/components/library/prompt-view";
import { getPrompts } from "@/lib/prompts";

export const dynamicParams = false;

export function generateStaticParams() {
  return getPrompts().map(({ slug }) => ({ slug }));
}

async function findPrompt(params: PageProps<"/p/[slug]">["params"]) {
  const { slug } = await params;
  return getPrompts().find((prompt) => prompt.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: PageProps<"/p/[slug]">): Promise<Metadata> {
  const prompt = await findPrompt(params);
  return { title: prompt.title, description: prompt.summary };
}

export default async function PromptPage({ params }: PageProps<"/p/[slug]">) {
  return <PromptView prompt={await findPrompt(params)} />;
}
