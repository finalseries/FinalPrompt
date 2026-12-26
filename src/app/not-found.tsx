import { text } from "@/lib/site";

export default function NotFound() {
  return (
    <div className="flex h-full flex-col justify-center px-10 lg:px-16">
      <h1 className="text-3xl font-bold tracking-tight">{text.notFound}</h1>
      <p className="mt-3 text-muted-foreground">{text.notFoundBody}</p>
    </div>
  );
}
