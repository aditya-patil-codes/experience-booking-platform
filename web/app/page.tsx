import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl p-8">
      <h1 className="text-4xl font-bold">Wonderly</h1>
      <p className="mt-4 text-lg text-gray-600">
        Book small group tours and classes from local hosts.
      </p>
      <Link
        href="/experiences"
        className="mt-6 inline-block rounded bg-black px-4 py-2 text-white"
      >
        Browse experiences
      </Link>
    </main>
  );
}