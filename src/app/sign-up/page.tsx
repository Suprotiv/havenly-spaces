import { Suspense } from "react";
import { SignUpForm } from "./sign-up-form";

export default function SignUpPage() {
  return (
    <div className="container py-16">
      <Suspense
        fallback={<div className="mx-auto max-w-md text-center text-muted-foreground">Loading…</div>}
      >
        <SignUpForm />
      </Suspense>
    </div>
  );
}
