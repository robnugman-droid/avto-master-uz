import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { deleteServiceById, updateService } from "@/lib/data-service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const serviceId = Number(id);
  const body = await request.json();
  const updated = await updateService(serviceId, body);
  if (!updated) {
    return NextResponse.json({ error: "Услуга не найдена" }, { status: 404 });
  }
  return NextResponse.json({ service: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  await deleteServiceById(Number(id));
  return NextResponse.json({ ok: true });
}
