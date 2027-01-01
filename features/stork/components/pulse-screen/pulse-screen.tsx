import Link from "next/link";
import { redirect } from "next/navigation";

import { hasStorkAccess } from "@/lib/stork-pass.server";

import { getPulseList, type PulseSubscriber } from "../../lib/pulse";
import { BootButton } from "../boot-button/boot-button";
import { TownCrier } from "../town-crier/town-crier";

// INVENTED copy (the title and the lines below), for the founder's review.
export async function PulseScreen() {
  if (!(await hasStorkAccess())) redirect("/stork");

  // Read only after the check above: the list is every subscriber's address.
  const people = await getPulseList();
  const active = people?.filter((person) => !person.unsubscribed).length;

  return (
    <div className="min-h-dvh bg-ink">
      <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 py-6 pb-16 text-brand-red lg:max-w-[100rem] lg:gap-6 lg:px-8">
        <header className="flex items-end justify-between gap-4">
          <h1 className="font-display text-4xl leading-none tracking-[0.03em] sm:text-5xl">
            THE PULSE/
            <wbr />
            TOWN CRIER
          </h1>
          <Link
            href="/stork"
            className="font-display text-[1.3125rem] leading-none tracking-[0.1em] hover:text-brand-yellow focus-visible:text-brand-yellow focus-visible:outline-none"
          >
            BACK
          </Link>
        </header>

        {!people ? (
          <p role="alert" className="font-body text-xs tracking-widest">
            THE LIST COULDN&apos;T BE READ. TRY AGAIN.
          </p>
        ) : (
          <>
            <TownCrier people={active ?? 0} />
            <p className="font-display text-2xl leading-none tracking-[0.03em] tabular-nums">
              {active} {active === 1 ? "PERSON" : "PEOPLE"}
            </p>
            {people.length === 0 ? (
              <p className="font-body text-xs tracking-widest">
                NOBODY HAS SIGNED UP YET.
              </p>
            ) : (
              <ul className="grid gap-3 lg:grid-cols-3 lg:gap-4">
                {people.map((person) => (
                  <PulseRow key={person.id} person={person} />
                ))}
              </ul>
            )}
          </>
        )}
      </main>
    </div>
  );
}

function PulseRow({ person }: { person: PulseSubscriber }) {
  return (
    <li
      className={`flex items-start justify-between gap-3 rounded-2xl border border-brand-red/70 p-4 ${
        person.unsubscribed ? "opacity-50" : ""
      }`}
    >
      <div className="flex min-w-0 flex-col gap-1">
        <a
          href={`mailto:${person.email}`}
          className="font-body text-base break-all text-cream underline underline-offset-2 hover:text-brand-yellow focus-visible:text-brand-yellow focus-visible:outline-none"
        >
          {person.email}
        </a>
        <p className="font-body text-[10px] tracking-widest text-cream/60">
          {person.createdAt.slice(0, 10)}
          {person.phone ? <> &middot; {person.phone}</> : null}
          {person.unsubscribed ? <> &middot; UNSUBSCRIBED</> : null}
        </p>
      </div>
      <BootButton id={person.id} email={person.email} />
    </li>
  );
}
