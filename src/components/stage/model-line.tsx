import { ArrowRightIcon } from "lucide-react";
import { cn } from "cn";
import type { LabModels } from "@/lib/models";
import { text } from "@/lib/site";

function Model({ then, now }: { then: string; now: string }) {
  if (then === now) return <span className="whitespace-nowrap">{then}</span>;
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap">
      <span className="text-muted-foreground">{then}</span>
      <ArrowRightIcon role="img" aria-label={text.replacedBy} className="size-3 text-muted-foreground" />
      <span className="text-accent">{now}</span>
    </span>
  );
}

/** The leading model of each lab on the day of the post, and its successor if there is one by now. */
export function ModelLine({ labs, className }: { labs: LabModels[]; className?: string }) {
  return (
    <ul aria-label={text.modelsThen} className={cn("flex flex-wrap gap-x-5 gap-y-1", className)}>
      <li aria-hidden className="-mr-2 text-muted-foreground">{text.then}</li>
      {labs.map(({ lab, models }) => models[0] && <li key={lab}><Model {...models[0]} /></li>)}
    </ul>
  );
}

/** Every model line of each lab on that day. */
export function ModelTable({ labs }: { labs: LabModels[] }) {
  return (
    <section>
      <h4 className="font-semibold">{text.modelsThen}</h4>
      <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-5 xl:grid-cols-4">
        {labs.map(({ lab, source, models }) => (
          <div key={lab}>
            <dt>
              <a href={source} target="_blank" rel="noreferrer" className="link text-muted-foreground">
                {lab}
              </a>
            </dt>
            {models.map((model) => (
              <dd key={model.then} className="mt-1">
                <Model {...model} />
              </dd>
            ))}
          </div>
        ))}
      </dl>
    </section>
  );
}
