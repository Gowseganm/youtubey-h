import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <h1 className="font-display text-3xl font-semibold mb-2">Page not found</h1>
      <p className="text-sm text-ink/60 dark:text-paper/60 mb-6">The video or page you're looking for doesn't exist or was removed.</p>
      <Link href="/" className="text-teal font-medium text-sm">Back to home</Link>
    </div>
  );
}
