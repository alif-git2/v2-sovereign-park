import mongoose from "mongoose";
import StorageType from "@/app/backend/models/storagetype";
import Booking from "@/app/backend/models/booking";
import { requireAdminUser } from "@/app/backend/utils/authToken";

function getErrorStatus(message = "") {
  const value = String(message).toLowerCase();

  if (value.includes("authorization") || value.includes("token")) return 401;
  if (value.includes("admin")) return 403;
  if (value.includes("not found")) return 404;
  if (value.includes("already exists") || value.includes("duplicate")) return 409;
  if (value.includes("booking")) return 409;

  return 400;
}

function buildStorageTypeFilter(searchParams) {
  const filter = {};
  const search = searchParams.get("search");

  if (search) {
    filter.name = {
      $regex: search,
      $options: "i",
    };
  }

  return filter;
}

function buildStorageTypeIdentifierFilter(storageTypeId) {
  const id = decodeURIComponent(String(storageTypeId || "").trim());

  if (!id) {
    throw new Error("Storage type ID is required");
  }

  if (mongoose.Types.ObjectId.isValid(id)) {
    return { _id: id };
  }

  return { name: id };
}

/**
 * Public/customer storage type listing.
 * Used by /booking/storage page.
 *
 * Route:
 * GET /backend/router/storagetypes
 */
export async function getStorageTypes(req) {
  try {
    const { searchParams } = new URL(req.url);
    const filter = buildStorageTypeFilter(searchParams);

    const storageTypes = await StorageType.find(filter).sort({
      name: 1,
    });

    return Response.json({
      success: true,
      data: storageTypes,
    });
  } catch (error) {
    console.error("Fetch storage types failed:", error);

    return Response.json(
      {
        success: false,
        message: error.message || "Failed to fetch storage types",
        error: error.message || "Failed to fetch storage types",
      },
      { status: getErrorStatus(error.message) }
    );
  }
}

/**
 * Admin storage type listing.
 *
 * Route:
 * GET /backend/router/admin/storage-types
 */
export async function getAdminStorageTypes(req) {
  try {
    await requireAdminUser(req);

    const { searchParams } = new URL(req.url);

    const page = Math.max(Number(searchParams.get("page") || 1), 1);
    const limit = Math.min(
      Math.max(Number(searchParams.get("limit") || 50), 1),
      100
    );

    const filter = buildStorageTypeFilter(searchParams);

    const [storageTypes, total] = await Promise.all([
      StorageType.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),

      StorageType.countDocuments(filter),
    ]);

    return Response.json({
      success: true,
      data: {
        storageTypes,
        pagination: {
          page,
          limit,
          total,
          total_pages: Math.max(Math.ceil(total / limit), 1),
          has_prev_page: page > 1,
          has_next_page: page < Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Admin storage types fetch failed:", error);

    return Response.json(
      {
        success: false,
        message: error.message,
        error: error.message,
      },
      { status: getErrorStatus(error.message) }
    );
  }
}

/**
 * Admin create storage type.
 *
 * Route:
 * POST /backend/router/admin/storage-types
 */
export async function createStorageType(req) {
  try {
    await requireAdminUser(req);

    const body = await req.json();
    const name = String(body.name || "").trim();

    if (!name) {
      throw new Error("Storage type name is required");
    }

    if (name.length < 2) {
      throw new Error("Storage type name must be at least 2 characters");
    }

    const existing = await StorageType.findOne({
      name,
    }).collation({
      locale: "en",
      strength: 2,
    });

    if (existing) {
      throw new Error("Storage type already exists");
    }

    const storageType = await StorageType.create({
      name,
    });

    return Response.json(
      {
        success: true,
        message: "Storage type created successfully",
        data: storageType,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Admin storage type creation failed:", error);

    return Response.json(
      {
        success: false,
        message: error.message,
        error: error.message,
      },
      { status: getErrorStatus(error.message) }
    );
  }
}

/**
 * Admin permanently delete storage type.
 *
 * Route:
 * DELETE /backend/router/admin/storage-types/[storageTypeId]
 */
export async function deleteStorageType(req, storageTypeId) {
  try {
    await requireAdminUser(req);

    const storageType = await StorageType.findOne(
      buildStorageTypeIdentifierFilter(storageTypeId)
    );

    if (!storageType) {
      throw new Error("Storage type not found");
    }

    const usedBookingCount = await Booking.countDocuments({
      "details.storage.storage_type_id": storageType._id,
    });

    if (usedBookingCount > 0) {
      throw new Error(
        `This storage type cannot be deleted because ${usedBookingCount} booking(s) are using it.`
      );
    }

    await StorageType.deleteOne({
      _id: storageType._id,
    });

    return Response.json({
      success: true,
      message: "Storage type permanently deleted successfully",
      data: {
        deleted_storage_type_id: storageType._id,
        deleted_storage_type_name: storageType.name,
      },
    });
  } catch (error) {
    console.error("Admin storage type delete failed:", error);

    return Response.json(
      {
        success: false,
        message: error.message,
        error: error.message,
      },
      { status: getErrorStatus(error.message) }
    );
  }
}