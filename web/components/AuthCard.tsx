import Link from "next/link";

type Props = {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: { text: string; linkText: string; href: string };
};

// The shared frame for the login and register pages.
export function AuthCard({ title, subtitle, children, footer }: Props) {
  return (
    <main className="flex flex-1 items-start justify-center px-5 pt-10 pb-20 sm:pt-16">
      <div className="w-full max-w-md">
        <h1 className="text-4xl font-bold">{title}</h1>
        <p className="mt-2 text-muted">{subtitle}</p>

        <div className="mt-8 rounded-3xl border border-line bg-surface p-6 shadow-[0_1px_2px_rgb(29_27_24/0.04)] sm:p-8">
          {children}
        </div>

        <p className="mt-6 text-center text-sm text-muted">
          {footer.text}{" "}
          <Link href={footer.href} className="font-medium text-ink underline underline-offset-4">
            {footer.linkText}
          </Link>
        </p>
      </div>
    </main>
  );
}
