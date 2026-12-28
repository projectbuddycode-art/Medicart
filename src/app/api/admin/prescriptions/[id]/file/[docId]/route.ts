import { createReadStream } from "fs";
import { stat } from "fs/promises";
import path from "path";
import { Readable } from "stream";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { canReviewPrescriptions } from "@/lib/permissions";
import { writeAudit } from "@/lib/audit";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string; docId: string }> },
) {
  const user = await getCurrentUser();
  if (!user || !canReviewPrescriptions(user.role)) {
    return new Response("Forbidden", { status: 403 });
  }
  const { id, docId } = await context.params;
  const doc = await prisma.prescriptionDocument.findFirst({
    where: { id: docId, prescriptionId: id },
  });
  if (!doc) return new Response("Not found", { status: 404 });
  const filePath = path.join(process.cwd(), "uploads", "prescriptions", doc.storedName);
  try {
    await stat(filePath);
  } catch {
    return new Response("Not found", { status: 404 });
  }
  await writeAudit({
    actor: user,
    action: "DOCUMENT_ACCESS",
    entity: "PrescriptionDocument",
    entityId: doc.id,
    detail: id,
  });
  const nodeStream = createReadStream(filePath);
  const stream = Readable.toWeb(nodeStream) as ReadableStream;
  return new Response(stream, {
    headers: {
      "Content-Type": doc.mimeType,
      "Content-Disposition": "inline",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
