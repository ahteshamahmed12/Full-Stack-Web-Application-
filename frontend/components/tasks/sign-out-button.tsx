"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const [pending, startTransition] = useTransition();

  function signOut() {
    startTransition(async () => {
      const { error } = await authClient.signOut();
      // A full page load, so none of this person's tasks stay in memory.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      if (!error) window.location.assign("/sign-in");
    });
  }

  return (
    <Button variant="plain" disabled={pending} onClick={signOut}>
      Sign out
    </Button>
  );
}
