import { REPO_URL, text } from "@/lib/site";

export default function Home() {
  return (
    <div className="flex h-full flex-col justify-center px-10 lg:px-16">
      <h1 className="text-4xl leading-tight font-bold tracking-tight text-balance lg:text-5xl lg:leading-tight">
        {text.introTitle}
      </h1>
      <p className="mt-4 text-lg text-muted-foreground">{text.introBody}</p>
      <a
        href={`${REPO_URL}/blob/main/AGENTS.md`}
        target="_blank"
        rel="noreferrer"
        className="mt-8 w-fit rounded-sm text-sm underline decoration-border underline-offset-4 outline-none hover:decoration-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {text.contribute}
      </a>
    </div>
  );
}
