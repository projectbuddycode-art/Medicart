export default function Loading() {
  return (
    <div className="container-wide py-16 sm:py-24" aria-busy="true" aria-label="Loading">
      <div className="skeleton h-3 w-32" />
      <div className="skeleton mt-6 h-14 w-full max-w-xl" />
      <div className="mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index}>
            <div className="skeleton aspect-[4/3]" />
            <div className="skeleton mt-5 h-5 w-3/4" />
          </div>
        ))}
      </div>
    </div>
  );
}
