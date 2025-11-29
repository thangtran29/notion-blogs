export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-zinc-200 pt-8 dark:border-zinc-800">
      <div className="flex flex-col items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
        <p>© {new Date().getFullYear()} Anbab. All rights reserved.</p>
        <p>
          Contact:{' '}
          <a
            href="mailto:thangtran29@gmail.com"
            className="text-zinc-900 hover:underline dark:text-zinc-200"
          >
            thangtran29@gmail.com
          </a>
        </p>
      </div>
    </footer>
  );
}
