// Image uploads are disabled.
export async function POST() {
  return Response.json({ error: "Image uploads are disabled" }, { status: 404 });
}