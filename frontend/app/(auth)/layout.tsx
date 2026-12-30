import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Spindle, type Slip } from "@/components/spindle/spindle";
import { Wordmark } from "@/components/ui/wordmark";
import { getCurrentUser } from "@/lib/session";

const SLIPS: readonly Slip[] = [
  { id: "keys", title: "Cut a spare key", priority: "low" },
  { id: "tax", title: "File the tax return", priority: "high" },
  { id: "milk", title: "Buy milk", priority: "medium" },
  { id: "photos", title: "Back up photos", priority: "low" },
  { id: "train", title: "Book train tickets", priority: "medium" },
];

async function RedirectIfSignedIn() {
  if (await getCurrentUser()) redirect("/tasks");
  return null;
}

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
      <Suspense>
        <RedirectIfSignedIn />
      </Suspense>
      <header className="py-5">
        <Wordmark />
      </header>
      <main className="grid items-center gap-12 lg:grid-cols-[minmax(0,28rem)_1fr]">
        <div>
          <div className="rail h-3.5 rounded-sm" />
          <div className="slip-holder mx-3">
            <div className="slip bg-slip-low px-6 pt-8 sm:px-8">
              <div className="pb-8">{children}</div>
            </div>
          </div>
        </div>
        <Spindle slips={SLIPS} className="hidden h-[34rem] lg:block" />
      </main>
    </div>
  );
}
