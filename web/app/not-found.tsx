import { StateMessage } from "@/components/StateMessage";
import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 pt-10 sm:pt-20">
      <StateMessage
        heading="h1"
        title="This page does not exist"
        text="The link may be old or have a typo. The experiences are still here."
      >
        <ButtonLink href="/experiences">Explore experiences</ButtonLink>
        <ButtonLink href="/" variant="secondary">
          Go to the start page
        </ButtonLink>
      </StateMessage>
    </main>
  );
}
