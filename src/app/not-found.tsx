import Link from "next/link";
import { text } from "@/lib/site";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col justify-center gap-5 px-[6vw]">
      <h1 className="text-5xl font-bold tracking-tight">{text.notFound}</h1>
      <Link href="/" className="link w-fit">
        {text.notFoundBack}
      </Link>
    </main>
  );
}
