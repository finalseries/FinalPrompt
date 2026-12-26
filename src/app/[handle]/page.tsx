import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Stage } from "@/components/stage/stage";
import { getLibrary } from "@/lib/library";
import { text } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return getLibrary().people.map(({ handle }) => ({ handle }));
}

export async function generateMetadata({ params }: PageProps<"/[handle]">): Promise<Metadata> {
  const { handle } = await params;
  const count = getLibrary().prompts.filter((prompt) => prompt.handle === handle).length;
  return { title: `@${handle}`, description: text.promptsOf(handle, count) };
}

export default async function PersonPage({ params }: PageProps<"/[handle]">) {
  const { handle } = await params;
  const { people, prompts } = getLibrary();
  const person = people.find((other) => other.handle === handle) ?? notFound();
  return <Stage key={handle} person={person} people={people} prompts={prompts} />;
}
