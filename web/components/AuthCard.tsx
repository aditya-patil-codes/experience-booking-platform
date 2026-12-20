"use client";

import Link from "next/link";
import type { StaticImageData } from "next/image";
import { useRouter } from "next/navigation";
import { Photo } from "./Photo";

type Props = {
  title: string;
  subtitle: string;
  photo: StaticImageData;
  children: React.ReactNode;
  footer: { text: string; linkText: string; href: string };
};

// The shared frame for the login and register pages: the form on one side, a photo on the other.
export function AuthCard({ title, subtitle, photo, children, footer }: Props) {
  const router = useRouter();
  return (
    <main className="grid lg:min-h-[min(calc(100svh-5rem),54rem)] lg:grid-cols-2">
      <div className="flex items-center justify-center px-5 pt-8 pb-4 lg:py-12">
        <div className="w-full max-w-md">
          <h1 className="text-4xl font-bold sm:text-5xl">{title}</h1>
          <p className="mt-3 text-lg text-muted">{subtitle}</p>
          <div className="mt-9">{children}</div>
          <p className="mt-8 text-muted">
            {footer.text}{" "}
            <Link
              href={footer.href}
              onClick={(e) => {
                // Keep ?next=... when switching between log in and register.
                const normalClick = !e.metaKey && !e.ctrlKey && !e.shiftKey;
                if (window.location.search && normalClick) {
                  e.preventDefault();
                  router.push(footer.href + window.location.search);
                }
              }}
              className="font-medium text-ink underline underline-offset-4"
            >
              {footer.linkText}
            </Link>
          </p>
        </div>
      </div>
      {/* Phones go straight to the form. */}
      <div className="relative hidden lg:block">
        <Photo src={photo} alt="" preload sizes="60vw" className="rounded-bl-[2.5rem] object-cover" />
      </div>
    </main>
  );
}
