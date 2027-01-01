import Link from "next/link";

export function PulseLink() {
  return (
    <Link
      href="/stork/pulse"
      className="flex items-center justify-between rounded-2xl border border-brand-red/70 p-4 font-display text-sm leading-none tracking-[0.1em] text-brand-red transition-colors duration-200 hover:border-brand-yellow hover:text-brand-yellow focus-visible:border-brand-yellow focus-visible:text-brand-yellow focus-visible:outline-none"
    >
      THE PULSE
      <span aria-hidden="true">&#8594;</span>
    </Link>
  );
}
