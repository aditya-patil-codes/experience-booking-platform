"use client";

import { StateMessage } from "@/components/StateMessage";
import { ButtonLink } from "@/components/ui/Button";
import { useMe } from "@/lib/auth";
import { loginHref } from "@/lib/nextPath";

type Props = { next: string; loading: React.ReactNode; children: React.ReactNode };

// Shows the page only to hosts. This is for a friendly message, not for safety:
// the API checks the role again on every request.
export function HostGate({ next, loading, children }: Props) {
  const me = useMe();
  if (me.isPending) return loading;
  if (!me.data) {
    return (
      <StateMessage title="Log in as a host" text="Your experiences, dates and bookings are behind your login.">
        <ButtonLink href={loginHref(next)}>Log in</ButtonLink>
      </StateMessage>
    );
  }
  if (me.data.role !== "HOST") {
    return (
      <StateMessage
        title="This page is for hosts"
        text="You are logged in as a customer. To list your own experiences, create a separate host account."
      >
        <ButtonLink href="/experiences">Explore experiences</ButtonLink>
      </StateMessage>
    );
  }
  return children;
}
