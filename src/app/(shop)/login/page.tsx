import { Suspense } from "react";
import { LoginForm } from "@/components/storefront/forms";
import { Notice } from "@/components/ui";
import { getParam } from "@/lib/utils";

export const instant = false;
export const metadata = { title: "Sign in" };

async function Form({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const next = getParam((await searchParams).next);
  return <LoginForm next={next} />;
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <div className="container-page py-16 sm:py-24">
      <div className="mx-auto max-w-md">
        <p className="eyebrow text-brass-ink">Staff access</p>
        <h1 className="display-md mt-4 text-forest">Sign in.</h1>
        <p className="mt-4 text-sm leading-7 text-mute">
          Customers do not need an account to send an enquiry or a prescription. This
          sign-in is for authorised pharmacy personnel.
        </p>
        <div className="mt-10">
          <Suspense fallback={<div className="skeleton h-44" />}>
            <Form searchParams={searchParams} />
          </Suspense>
        </div>
        <div className="mt-10">
          <Notice>
            Demonstration logins are listed in the project README. Change these passwords
            before any production use.
          </Notice>
        </div>
      </div>
    </div>
  );
}
