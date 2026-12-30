import Link from "next/link";
import { Demo } from "@/components/tasks/demo";
import { PAPER_CLASS } from "@/components/tasks/paper";
import { buttonClass } from "@/components/ui/button";
import { Wordmark } from "@/components/ui/wordmark";
import type { Priority } from "@/lib/tasks";

const PAPERS: ReadonlyArray<{
  priority: Priority;
  name: string;
  meaning: string;
}> = [
  {
    priority: "high",
    name: "Pink is urgent",
    meaning: "It hangs at the front of the rail until you deal with it.",
  },
  {
    priority: "medium",
    name: "Canary is soon",
    meaning: "The everyday slip. Add a due date if it has one.",
  },
  {
    priority: "low",
    name: "White is whenever",
    meaning: "Worth remembering, not worth worrying about.",
  },
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-5 sm:px-8">
      <header className="flex items-center justify-between py-5">
        <Wordmark />
        <Link href="/sign-in" className={buttonClass("plain")}>
          Sign in
        </Link>
      </header>

      <main>
        <section className="grid items-center gap-10 pt-6 pb-16 lg:grid-cols-[5fr_7fr] lg:pt-10">
          <div>
            <h1 className="type-poster text-[clamp(3.75rem,6vw,5.75rem)]">
              Write it down. <br />
              Do it. <br />
              Spike it.
            </h1>
            <p className="mt-6 max-w-md text-lg">
              A to-do list that works like the order rail in a kitchen. Hang up
              what needs doing, then put it on the spike when it&rsquo;s done.
            </p>
            <Link href="/sign-up" className={`${buttonClass()} mt-8 text-lg`}>
              Create an account
            </Link>
          </div>
          <Demo />
        </section>

        <section aria-labelledby="papers" className="pb-20">
          <h2 id="papers" className="type-poster mb-6 text-4xl sm:text-5xl">
            The paper tells you what&rsquo;s next
          </h2>
          <div className="rail h-3.5 rounded-sm" />
          <ul className="grid gap-x-1 gap-y-4 px-3 md:grid-cols-3">
            {PAPERS.map(({ priority, name, meaning }) => (
              <li key={priority} className="slip-holder">
                <div
                  className={`slip slip-lift h-full px-6 pt-8 ${PAPER_CLASS[priority]}`}
                >
                  <h3 className="type-slip text-2xl">{name}</h3>
                  <p className="mt-2 mb-8 max-w-xs">{meaning}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
