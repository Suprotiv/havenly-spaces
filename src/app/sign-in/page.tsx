import { Suspense } from "react";
import { SignInForm } from "./sign-in-form";

export default function SignInPage() {
  return (
    <div className="container py-16">
      <Suspense
        fallback={<div className="mx-auto max-w-md text-center text-muted-foreground">Loading…</div>}
      >
        <SignInForm />
      </Suspense>
    </div>
  );
}
