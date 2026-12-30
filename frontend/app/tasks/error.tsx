"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function TasksError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto max-w-xl px-5 pt-24">
      <div className="rail h-3.5 rounded-sm" />
      <div className="slip-holder mx-3">
        <div className="slip bg-slip-high px-6 pt-8">
          <h1 className="type-poster text-4xl">Your tasks didn&rsquo;t load</h1>
          <p className="mt-3 mb-6">
            They&rsquo;re safe, but the server isn&rsquo;t answering. Wait a
            moment, then try again.
          </p>
          <Button className="mb-8" onClick={retry}>
            Try again
          </Button>
        </div>
      </div>
    </main>
  );
}
