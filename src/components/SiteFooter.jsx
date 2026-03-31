export default function SiteFooter() {
  return (
    <footer className="bg-graphite px-6 py-10 text-warm sm:px-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-serif text-2xl">Studio Wnętrz</p>
          <p className="mt-2 text-sm text-stone-300">Warszawa | hello@studio-wnetrz.pl | +48 600 000 000</p>
        </div>
        <nav aria-label="Social media" className="flex gap-5 text-sm text-stone-300">
          <a className="hover:text-white" href="#" aria-label="Instagram">
            Instagram
          </a>
          <a className="hover:text-white" href="#" aria-label="Pinterest">
            Pinterest
          </a>
          <a className="hover:text-white" href="#" aria-label="Facebook">
            Facebook
          </a>
        </nav>
      </div>
    </footer>
  );
}
