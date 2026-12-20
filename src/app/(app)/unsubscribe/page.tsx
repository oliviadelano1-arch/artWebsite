import Link from "next/link";

export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  const { email } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-4">
      <div className="w-full max-w-md rounded-2xl border p-8 text-center shadow-sm">
        <h1 className="text-2xl font-bold text-zinc-900">Unsubscribed</h1>
        <p className="mt-3 text-sm text-zinc-600">
          {email ? (
            <>
              <strong>{email}</strong> has been removed from future promotional
              emails.
            </>
          ) : (
            "You have been removed from future promotional emails."
          )}
        </p>
        <p className="mt-2 text-xs text-zinc-400">
          You will still receive essential updates regarding active orders.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-full bg-zinc-900 px-6 py-2.5 text-sm font-medium text-white hover:bg-zinc-800"
        >
          Back to Gallery
        </Link>
      </div>
    </main>
  );
}