import { dials } from "@/config/dials";

/** Where the blanks are bought, one tap from the sales that need them. */
export function WholesaleLink() {
  return (
    <a
      href={dials.wholesaleUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-between rounded-2xl border border-brand-red/70 p-4 font-display text-sm leading-none tracking-[0.1em] text-brand-red transition-colors duration-200 hover:border-brand-yellow hover:text-brand-yellow focus-visible:border-brand-yellow focus-visible:text-brand-yellow focus-visible:outline-none"
    >
      DIRECT WHOLESALE APPAREL
      <span aria-hidden="true">&#8599;</span>
    </a>
  );
}
