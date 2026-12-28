import { Button } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="container-page flex flex-1 flex-col items-center justify-center py-24 text-center">
      <p className="text-[11px] uppercase tracking-[0.22em] text-gold">404</p>
      <h1 className="mt-2 font-serif text-4xl text-emerald">This page is not on the floor</h1>
      <p className="mt-3 max-w-md text-sm text-mute">
        The address may have changed, or the product is no longer in the demonstration
        catalogue.
      </p>
      <div className="mt-8">
        <Button href="/">Return home</Button>
      </div>
    </div>
  );
}
