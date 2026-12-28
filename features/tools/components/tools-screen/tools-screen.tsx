import Link from "next/link";

import { AdminSignInForm, resolveAdminAccess } from "@/features/admin";
import { storkPath } from "@/features/admin/lib/admin-routes";

const tools = [
  { label: "STORK", href: storkPath },
  { label: "LABEL MAKER", href: "/labels" },
] as const;

// The founder's two working pages behind one door: signed out it is the sign-in
// button, signed in it is a way into each. The same Google accounts as the
// admin get in.
export async function ToolsScreen({ denied }: { denied: string | null }) {
  const access = await resolveAdminAccess();

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 bg-ink px-4 py-16 text-brand-red">
      <h1 className="font-display text-[clamp(3rem,16vw,6rem)] leading-[0.95] tracking-[0.03em]">
        TOOLS
      </h1>
      {access.status === "ok" ? (
        <ul className="flex w-full max-w-2xl flex-col gap-4 sm:flex-row">
          {tools.map((tool) => (
            <li key={tool.href} className="flex-1">
              <Link
                href={tool.href}
                className="flex min-h-44 items-center justify-center rounded-3xl border-2 border-brand-red/70 px-6 text-center font-display text-4xl leading-none tracking-[0.05em] transition-colors duration-200 hover:border-brand-yellow hover:text-brand-yellow focus-visible:border-brand-yellow focus-visible:text-brand-yellow focus-visible:outline-none"
              >
                {tool.label}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <>
          {denied === null && access.reason === "signed-out" ? null : (
            <p
              role="alert"
              className="font-body text-xs tracking-widest text-cream"
            >
              {denied === "sign-in-failed"
                ? "SIGN-IN DIDN'T FINISH. TRY AGAIN."
                : "THAT GOOGLE ACCOUNT CAN'T OPEN TOOLS."}
            </p>
          )}
          <AdminSignInForm destination="tools" />
        </>
      )}
    </main>
  );
}
