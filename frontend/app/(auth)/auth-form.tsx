"use client";

import { useRouter } from "next/navigation";
import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { authClient } from "@/lib/auth-client";

const CONNECTION_ERROR =
  "Couldn't reach the server. Check your connection and try again.";

export function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  // Controlled, because React clears uncontrolled fields after a form action
  // and nobody wants to retype their email after a wrong password.
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const isSignUp = mode === "sign-up";

  const [error, submit, pending] = useActionState(
    async (_previous: string | null, form: FormData) => {
      const password = String(form.get("password"));
      try {
        const result = isSignUp
          ? await authClient.signUp.email({ name: name.trim(), email, password })
          : await authClient.signIn.email({ email, password });
        if (result.error) return result.error.message ?? CONNECTION_ERROR;
      } catch {
        return CONNECTION_ERROR;
      }
      router.replace("/tasks");
      return null;
    },
    null,
  );

  return (
    <form action={submit} className="space-y-5">
      {isSignUp && (
        <Field
          id="name"
          label="Your name"
          autoComplete="name"
          required
          maxLength={80}
          pattern=".*\S.*"
          title="Enter your name"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      )}
      <Field
        id="email"
        label="Email"
        type="email"
        autoComplete="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <Field
        id="password"
        name="password"
        label="Password"
        type={showPassword ? "text" : "password"}
        autoComplete={isSignUp ? "new-password" : "current-password"}
        required
        minLength={isSignUp ? 8 : undefined}
        maxLength={128}
        hint={isSignUp ? "At least 8 characters." : undefined}
      />
      <label className="flex min-h-11 items-center gap-2">
        <input
          type="checkbox"
          className="size-5 accent-ink"
          checked={showPassword}
          onChange={(event) => setShowPassword(event.target.checked)}
        />
        Show password
      </label>
      <p role="alert" className="font-semibold text-stamp empty:hidden">
        {error}
      </p>
      <Button type="submit" disabled={pending} className="w-full">
        {isSignUp ? "Create account" : "Sign in"}
      </Button>
    </form>
  );
}
