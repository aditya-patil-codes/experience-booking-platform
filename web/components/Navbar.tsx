"use client";

import { Suspense, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { CalendarDays, ChevronDown, Compass, Heart, LayoutDashboard, LogOut, Search, X } from "lucide-react";
import { toast } from "sonner";
import { useMe, useLogout } from "@/lib/auth";
import { useBookmarks } from "@/lib/bookmarks";
import { cn } from "@/lib/cn";
import { ButtonLink } from "@/components/ui/Button";
import type { User } from "@/lib/types";

export function Navbar() {
  const me = useMe();

  // Sticky header shrink: once the page scrolls, the bar gets shorter and slightly see-through.
  const { scrollY } = useScroll();
  const [compact, setCompact] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setCompact(y > 12));

  return (
    <header
      className={cn(
        "sticky top-0 z-40 transition-[background-color,box-shadow] duration-300",
        compact
          ? "bg-paper/85 shadow-[0_1px_0_var(--color-line)] backdrop-blur-md"
          : "bg-paper",
      )}
    >
      <nav
        aria-label="Main"
        className={cn(
          "relative mx-auto flex max-w-6xl items-center gap-3 px-5 transition-[height] duration-300 ease-out-soft sm:gap-7",
          compact ? "h-14" : "h-20",
        )}
      >
        <Link
          href="/"
          rel="home"
          className={cn(
            "origin-left font-display text-2xl font-extrabold tracking-tight transition-transform duration-300 ease-out-soft",
            compact && "scale-90",
          )}
        >
          Wonderly
        </Link>

        <div className="hidden items-center gap-6 sm:flex">
          {/* usePathname waits for the real URL on pages like /experiences/[id], so it needs
              Suspense. While prerendering, the same links show without the current page mark. */}
          <Suspense fallback={<NavLinks user={me.data} pathname={null} />}>
            <ActiveNavLinks />
          </Suspense>
        </div>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <NavSearch />
          {me.isPending ? (
            // Same size as the avatar, so nothing jumps when the user loads.
            <span className="size-10 rounded-full bg-sand" aria-hidden />
          ) : me.data ? (
            <AccountMenu user={me.data} />
          ) : (
            <>
              <Link href="/login" className="nav-link text-sm font-medium">
                Log in
              </Link>
              <ButtonLink href="/register" size="sm" className="max-sm:hidden">
                Sign up
              </ButtonLink>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

// Reads the user itself: it sits behind Suspense, so it wakes up later than the navbar.
function ActiveNavLinks() {
  const me = useMe();
  return <NavLinks user={me.data} pathname={usePathname()} />;
}

function NavLinks({ user, pathname }: { user: User | null | undefined; pathname: string | null }) {
  return (
    <>
      <NavLink href="/experiences" pathname={pathname}>
        Explore
      </NavLink>
      {user?.role === "CUSTOMER" && (
        <>
          <NavLink href="/bookings" pathname={pathname}>
            My bookings
          </NavLink>
          <NavLink href="/saved" pathname={pathname}>
            Saved
            <SavedCount />
          </NavLink>
        </>
      )}
      {user?.role === "HOST" && (
        <NavLink href="/host" pathname={pathname}>
          Dashboard
        </NavLink>
      )}
    </>
  );
}

// Badge pop: the number jumps a little when you save something.
function SavedCount() {
  const count = useBookmarks().data?.length ?? 0;
  if (count === 0) return null;
  return (
    <motion.span
      key={count}
      initial={{ scale: 0.6 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", bounce: 0.6, duration: 0.5 }}
      className="ml-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-xs font-semibold text-white tabular-nums"
    >
      {count}
    </motion.span>
  );
}

type NavLinkProps = { href: string; pathname: string | null; children: React.ReactNode };

function NavLink({ href, pathname, children }: NavLinkProps) {
  const active = pathname !== null && (pathname === href || pathname.startsWith(`${href}/`));
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn("nav-link text-[0.95rem] font-medium", active ? "text-ink" : "text-muted hover:text-ink")}
    >
      {children}
    </Link>
  );
}

// Search expand: a small "Search" button grows into a field in place, so the page never jumps.
// On phones there is no room next to the logo, so the open field covers the whole bar.
function NavSearch() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const close = (returnFocus: boolean) => {
    setOpen(false);
    // Put keyboard focus back where it was, so keyboard users are not lost.
    if (returnFocus) requestAnimationFrame(() => triggerRef.current?.focus());
  };

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
    router.push(q ? `/experiences?q=${encodeURIComponent(q)}` : "/experiences");
    setOpen(false);
  };

  return (
    <motion.div
      layout
      transition={{ type: "spring", bounce: 0.15, duration: 0.4 }}
      style={{ borderRadius: 999 }}
      className={cn(
        "z-10 flex h-10 items-center overflow-hidden border border-line bg-surface",
        open && "max-sm:absolute max-sm:inset-x-4",
      )}
    >
      {open ? (
        <form role="search" onSubmit={submit} className="flex w-full items-center">
          <Search className="ml-3.5 size-4 shrink-0 text-muted" aria-hidden />
          <label htmlFor="nav-search" className="sr-only">
            Search experiences
          </label>
          <input
            id="nav-search"
            name="q"
            autoFocus
            autoComplete="off"
            placeholder="Food walk, Berlin..."
            onKeyDown={(e) => e.key === "Escape" && close(true)}
            onBlur={(e) => {
              if (!e.currentTarget.value) close(false);
            }}
            className="min-w-0 flex-1 bg-transparent px-2.5 text-base outline-none placeholder:text-muted/80 sm:w-56 sm:flex-none sm:text-sm"
          />
          <button
            type="button"
            onClick={() => close(true)}
            aria-label="Close search"
            className="mr-1 flex size-8 items-center justify-center rounded-full text-muted hover:bg-sand hover:text-ink"
          >
            <X className="size-4" aria-hidden />
          </button>
        </form>
      ) : (
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Search experiences"
          className="flex h-full items-center gap-2 px-3.5 text-sm font-medium text-ink hover:bg-sand"
        >
          <Search className="size-4" aria-hidden />
          {/* Icons need labels: the word stays visible unless the screen is very narrow. */}
          <span className="hidden min-[360px]:inline">Search</span>
        </button>
      )}
    </motion.div>
  );
}

// Origin aware menu: it grows out of the avatar that opened it (see .menu-content in globals.css).
function AccountMenu({ user }: { user: User }) {
  const router = useRouter();
  const logout = useLogout();

  // mutateAsync, not mutate with callbacks: this menu disappears as soon as the user is
  // logged out, and React Query skips mutate callbacks of a component that is gone.
  const handleLogout = async () => {
    try {
      await logout.mutateAsync();
      toast("You are logged out");
      router.push("/");
    } catch {
      toast.error("Could not log out. Check your connection and try again.");
    }
  };

  const itemClasses =
    "flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-[0.95rem] outline-none data-highlighted:bg-sand";

  return (
    <Menu.Root>
      <Menu.Trigger
        className="group flex items-center gap-2 rounded-full p-0.5 pr-2 hover:bg-sand data-[state=open]:bg-sand"
        aria-label={`Account menu for ${user.name}`}
      >
        <span className="flex size-9 items-center justify-center rounded-full bg-ink text-sm font-semibold text-paper">
          {user.name.trim().charAt(0).toUpperCase()}
        </span>
        <span className="hidden max-w-32 truncate text-sm font-medium md:inline">{user.name}</span>
        <ChevronDown
          className="size-4 text-muted transition-transform duration-200 group-data-[state=open]:rotate-180"
          aria-hidden
        />
      </Menu.Trigger>

      <Menu.Portal>
        <Menu.Content
          align="end"
          sideOffset={10}
          collisionPadding={12}
          className="menu-content z-50 w-64 rounded-2xl border border-line bg-surface p-1.5 shadow-[0_18px_50px_-12px_rgb(29_27_24/0.25)]"
        >
          <div className="px-3 pt-2 pb-3">
            <p className="truncate font-medium">{user.name}</p>
            <p className="truncate text-sm text-muted">{user.email}</p>
          </div>
          <Menu.Separator className="mx-2 h-px bg-line" />

          <div className="py-1">
            <Menu.Item asChild className={cn(itemClasses, "sm:hidden")}>
              <Link href="/experiences">
                <Compass className="size-4 text-muted" aria-hidden />
                Explore
              </Link>
            </Menu.Item>
            {user.role === "CUSTOMER" ? (
              <>
                <Menu.Item asChild className={itemClasses}>
                  <Link href="/bookings">
                    <CalendarDays className="size-4 text-muted" aria-hidden />
                    My bookings
                  </Link>
                </Menu.Item>
                <Menu.Item asChild className={itemClasses}>
                  <Link href="/saved">
                    <Heart className="size-4 text-muted" aria-hidden />
                    Saved
                  </Link>
                </Menu.Item>
              </>
            ) : (
              <Menu.Item asChild className={itemClasses}>
                <Link href="/host">
                  <LayoutDashboard className="size-4 text-muted" aria-hidden />
                  Dashboard
                </Link>
              </Menu.Item>
            )}
          </div>

          {/* Log out is kept apart from the everyday links, behind a divider. */}
          <Menu.Separator className="mx-2 h-px bg-line" />
          <div className="pt-1">
            <Menu.Item
              onSelect={handleLogout}
              disabled={logout.isPending}
              className={cn(itemClasses, "text-danger data-disabled:opacity-50")}
            >
              <LogOut className="size-4" aria-hidden />
              {logout.isPending ? "Logging out..." : "Log out"}
            </Menu.Item>
          </div>
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}
