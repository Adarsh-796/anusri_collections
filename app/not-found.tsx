import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid flex-1 place-content-center gap-4 px-gutter py-section text-center">
      <p className="text-sm font-semibold text-link">404</p>
      <h1 className="font-heading text-3xl">Page not found</h1>
      <Link href="/" className="justify-self-center text-link underline underline-offset-4">
        Return home
      </Link>
    </main>
  );
}
