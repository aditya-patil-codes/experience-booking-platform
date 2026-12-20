"use client";

import { AnimatePresence, motion } from "motion/react";
import { ExperienceCard, ExperienceCardSkeleton } from "@/components/ExperienceCard";
import { StateMessage } from "@/components/StateMessage";
import { Suggestions } from "@/components/Suggestions";
import { Button, ButtonLink } from "@/components/ui/Button";
import { useMe } from "@/lib/auth";
import { useBookmarks } from "@/lib/bookmarks";
import { loginHref } from "@/lib/nextPath";

const GRID = "mt-8 grid gap-x-6 gap-y-6 sm:gap-y-10 sm:grid-cols-2 lg:grid-cols-3";

export function SavedView() {
  const me = useMe();
  const saved = useBookmarks();

  if (!me.isPending && !me.data) {
    return (
      <StateMessage title="Log in to see what you saved" text="Your saved experiences follow you to every device.">
        <ButtonLink href={loginHref("/saved")}>Log in</ButtonLink>
      </StateMessage>
    );
  }
  if (me.data?.role === "HOST") {
    return (
      <StateMessage title="Saving is for customers" text="You are logged in as a host. Your own experiences are on your dashboard.">
        <ButtonLink href="/host">Go to your dashboard</ButtonLink>
      </StateMessage>
    );
  }
  if (saved.isError) {
    return (
      <StateMessage title="We could not load your saved experiences" text="Check your connection, then try again.">
        <Button onClick={() => saved.refetch()}>Try again</Button>
      </StateMessage>
    );
  }
  if (saved.isPending) {
    return (
      <div className={GRID}>
        {Array.from({ length: 3 }, (_, i) => (
          <ExperienceCardSkeleton key={i} />
        ))}
      </div>
    );
  }
  if (saved.data.length === 0) {
    return (
      <>
        <StateMessage title="Nothing saved yet" text="Tap the heart on an experience you like. It will wait for you here.">
          <ButtonLink href="/experiences">Find something you like</ButtonLink>
        </StateMessage>
        <Suggestions />
      </>
    );
  }

  return (
    <ul className={`relative ${GRID}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        {saved.data.map((e) => (
          <motion.li
            key={e.id}
            layout="position"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: "spring", bounce: 0, duration: 0.4 }}
          >
            <ExperienceCard experience={e} />
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
