export function ManageSkeleton() {
  return (
    <div aria-hidden className="animate-pulse">
      <div className="h-6 w-32 rounded-md bg-sand" />
      <div className="mt-3 h-12 w-4/5 max-w-xl rounded-xl bg-sand" />
      <div className="mt-10 h-72 rounded-3xl bg-sand" />
    </div>
  );
}
