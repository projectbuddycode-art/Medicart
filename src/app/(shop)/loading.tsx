export default function Loading() {
  return (
    <div className="container-wide py-16">
      <div className="skeleton h-8 w-48 rounded-full" />
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skeleton h-72 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
