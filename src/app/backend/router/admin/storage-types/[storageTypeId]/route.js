import { connectDB } from "@/app/backend/database/mongodb";
import { deleteStorageType } from "@/app/backend/controller/storagetype";

export const runtime = "nodejs";

export async function DELETE(req, context) {
  try {
    await connectDB();

    const params = await context.params;
    return await deleteStorageType(req, params.storageTypeId);
  } catch (error) {
    console.error("Admin storage type DELETE route error:", error);

    return Response.json(
      {
        success: false,
        message: error.message || "Failed to delete storage type",
        error: error.message || "Failed to delete storage type",
      },
      { status: 500 }
    );
  }
}