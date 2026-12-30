"use client";

import { useState } from "react";
import { Spindle, type Slip } from "@/components/spindle/spindle";
import { Button } from "@/components/ui/button";
import { PAPER_CLASS } from "./paper";

const ALREADY_DONE: readonly Slip[] = [
  { id: "bins", title: "Take the bins out", priority: "medium" },
  { id: "dentist", title: "Book the dentist", priority: "high" },
  { id: "library", title: "Return library books", priority: "low" },
  { id: "bulb", title: "Replace the hall bulb", priority: "medium" },
  { id: "invoice", title: "Send March invoice", priority: "high" },
  { id: "plants", title: "Water the plants", priority: "low" },
];

const TO_DO: readonly Slip[] = [
  { id: "rent", title: "Pay the rent before Friday", priority: "high" },
  { id: "mum", title: "Call Mum back", priority: "medium" },
  { id: "bike", title: "Fix the bike tyre", priority: "low" },
];

/** The product in miniature: spike a slip and watch it land. */
export function Demo() {
  const [spiked, setSpiked] = useState<readonly Slip[]>([]);
  const [pulling, setPulling] = useState<string | null>(null);
  const waiting = TO_DO.filter((slip) => !spiked.includes(slip));

  return (
    <div className="grid items-start sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)] lg:-mt-6">
      <div>
        <div className="rail h-3.5 rounded-sm" />
        <ul className="grid min-h-48 content-start gap-3 px-3 max-sm:grid-cols-3 max-sm:px-1">
          {waiting.map((slip) => (
            <li key={slip.id} className="slip-holder">
              <div
                className={`slip slip-lift flex h-full flex-col justify-between gap-2 px-3 pt-3 ${PAPER_CLASS[slip.priority]} ${pulling === slip.id ? "animate-pull" : ""}`}
                onAnimationEnd={() => {
                  setSpiked((previous) => [...previous, slip]);
                  setPulling(null);
                }}
              >
                <p className="type-slip text-lg">{slip.title}</p>
                <Button
                  variant="plain"
                  aria-label={`Spike it: ${slip.title}`}
                  className="-ml-2.5 self-start"
                  disabled={pulling !== null}
                  onClick={() => setPulling(slip.id)}
                >
                  Spike it
                </Button>
              </div>
            </li>
          ))}
          {waiting.length === 0 && (
            <li className="pt-4 max-sm:col-span-3">
              <p className="mb-2 font-semibold">That&rsquo;s the whole idea.</p>
              <Button
                variant="plain"
                className="-ml-2.5"
                onClick={() => setSpiked([])}
              >
                Hang them up again
              </Button>
            </li>
          )}
        </ul>
      </div>
      <Spindle
        slips={[...ALREADY_DONE, ...spiked]}
        className="h-80 sm:h-[30rem] lg:h-[36rem]"
      />
    </div>
  );
}
