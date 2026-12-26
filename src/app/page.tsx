import { Stage } from "@/components/stage/stage";
import { getLibrary } from "@/lib/library";

/** The person with the newest prompt. */
export default function Home() {
  const { people, prompts } = getLibrary();
  return <Stage person={people[0]} people={people} prompts={prompts} />;
}
