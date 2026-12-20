import { cn } from "@/lib/cn";

// Number odometer: each digit is a strip from 0 to 9 that rolls to the right number.
// Screen readers get the plain value instead of the strips.
export function Odometer({ value, className }: { value: string; className?: string }) {
  const chars = [...value];
  return (
    <span className={cn("inline-flex leading-none tabular-nums", className)}>
      <span className="sr-only">{value}</span>
      {chars.map((char, i) => {
        // Count from the right, so the cents stay the cents when "€90.00" becomes "€135.00".
        const key = chars.length - i;
        if (!/\d/.test(char)) {
          return (
            <span key={`c${key}`} aria-hidden>
              {char}
            </span>
          );
        }
        return (
          <span key={`d${key}`} aria-hidden className="inline-block h-[1em] overflow-hidden">
            <span
              className="flex flex-col transition-transform duration-500 ease-out-soft"
              style={{ transform: `translateY(-${char}em)` }}
            >
              {Array.from({ length: 10 }, (_, n) => (
                <span key={n} className="h-[1em] text-center">
                  {n}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}
