import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "../auth-form";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <>
      <h1 className="type-poster mb-6 text-5xl">Back to the rail</h1>
      <AuthForm mode="sign-in" />
      <p className="mt-6">
        New here?{" "}
        <Link href="/sign-up" className="font-semibold underline">
          Create an account
        </Link>
      </p>
    </>
  );
}
