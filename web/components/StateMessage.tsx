import { cn } from "@/lib/cn";

type Props = {
  title: string;
  text: React.ReactNode;
  children?: React.ReactNode; // the next step: usually one button
  heading?: "h1" | "h2";
  className?: string;
};

// Every "nothing here", "log in first" and "something broke" message looks the same,
// and always says what to do next.
export function StateMessage({ title, text, children, heading: Heading = "h2", className }: Props) {
  return (
    <div className={cn("max-w-xl py-10", className)}>
      <Heading className="text-3xl font-bold">{title}</Heading>
      <p className="mt-3 text-lg text-muted">{text}</p>
      {children && <div className="mt-7 flex flex-wrap gap-3">{children}</div>}
    </div>
  );
}
