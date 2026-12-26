import { cn } from "cn";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

const compact = new Intl.NumberFormat("zh-Hant", { notation: "compact", maximumFractionDigits: 1 });

type Props = { value: number; /** Write 12,345 as 1.2萬. */ short?: boolean; className?: string };

/** A number whose digits roll to their new value. */
export function RollingNumber({ value, short, className }: Props) {
  if (short && value >= 10_000) return <span className={className}>{compact.format(value)}</span>;
  const characters = [...value.toLocaleString("en-US")];
  return (
    <span className={cn("tabular-nums", className)}>
      <span className="sr-only">{characters.join("")}</span>
      <span aria-hidden className="inline-flex leading-none select-none">
        {characters.map((character, index) => {
          // Counted from the right, so a digit keeps its column when the number grows longer.
          const key = characters.length - index;
          if (character === ",") return <span key={key}>,</span>;
          return (
            <span key={key} className="relative h-[1em] overflow-clip">
              <span className="invisible">0</span>
              <span
                className="absolute inset-x-0 top-0 flex flex-col items-center transition-transform duration-700 ease-out motion-reduce:transition-none"
                style={{ transform: `translateY(-${character}em)` }}
              >
                {DIGITS.map((digit) => (
                  <span key={digit} className="h-[1em]">
                    {digit}
                  </span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
