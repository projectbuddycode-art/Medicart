import { prisma } from "@/lib/db";

export default async function AuditPage() {
  const rows = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return (
    <div>
      <h1 className="font-serif text-4xl text-emerald">Audit history</h1>
      <div className="mt-6 overflow-x-auto rounded-2xl border border-ink/8 bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-ink/8 text-mute">
            <tr>
              <th className="px-4 py-3 font-medium">When</th>
              <th className="px-4 py-3 font-medium">Actor</th>
              <th className="px-4 py-3 font-medium">Action</th>
              <th className="px-4 py-3 font-medium">Entity</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-ink/5">
                <td className="px-4 py-3 text-mute">
                  {row.createdAt.toLocaleString("en-IN")}
                </td>
                <td className="px-4 py-3">{row.actorEmail || "system"}</td>
                <td className="px-4 py-3">{row.action}</td>
                <td className="px-4 py-3">
                  {row.entity} {row.entityId}
                  {row.detail ? ` · ${row.detail}` : ""}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
