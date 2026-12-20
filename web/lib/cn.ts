// Joins class names and skips empty ones: cn("a", false && "b", "c") gives "a c".
export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}
