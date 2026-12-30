import type { Metadata } from "next";
import { Suspense } from "react";
import { Board } from "@/components/tasks/board";
import { SignOutButton } from "@/components/tasks/sign-out-button";
import { Wordmark } from "@/components/ui/wordmark";
import { listTasks } from "@/lib/api";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Your tasks" };

async function UserName() {
  const user = await requireUser();
  return <span className="max-w-48 truncate max-sm:hidden">{user.name}</span>;
}

async function Tasks() {
  return <Board tasks={await listTasks()} />;
}

export default function TasksPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
      <header className="mb-6 flex items-center justify-between py-5">
        <Wordmark />
        <div className="flex items-center gap-3">
          <Suspense>
            <UserName />
          </Suspense>
          <SignOutButton />
        </div>
      </header>
      <main>
        <h1 className="sr-only">Your tasks</h1>
        <Suspense
          fallback={
            <div role="status">
              <div className="rail h-3.5 rounded-sm" />
              <p className="px-3 pt-5">Getting your tasks…</p>
            </div>
          }
        >
          <Tasks />
        </Suspense>
      </main>
    </div>
  );
}
