// The same layout as the real page, so nothing jumps when it loads.
export function ExperienceSkeleton() {
  return (
    <div aria-hidden className="animate-pulse">
      <div className="h-6 w-32 rounded-md bg-sand" />
      <div className="mt-3 h-12 w-4/5 max-w-2xl rounded-xl bg-sand sm:h-16" />
      <div className="mt-5 h-7 w-3/5 max-w-md rounded-md bg-sand" />
      <div className="mt-8 grid gap-x-12 gap-y-10 lg:grid-cols-[1fr_24rem] lg:gap-x-16">
        <div className="aspect-4/3 rounded-3xl bg-sand" />
        <div className="h-[32rem] rounded-3xl bg-sand max-lg:hidden" />
      </div>
    </div>
  );
}
