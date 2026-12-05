import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { ObjectId } from "mongodb";
import { Buffer } from "node:buffer";

import { authOptions } from "@/lib/authOptions";
import clientPromise from "@/lib/mongodb";
import cloudinary from "@/lib/cloudinary";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

// Check the actual image file signature.
function detectImageType(buffer) {
  // PNG
  if (
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
    )
  ) {
    return "image/png";
  }

  // JPEG
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return "image/jpeg";
  }

  // WebP
  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }

  return null;
}

async function getAuthenticatedUser() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id || !ObjectId.isValid(session.user.id)) {
    return null;
  }

  return new ObjectId(session.user.id);
}

// UPLOAD OR REPLACE PROFILE PICTURE
export async function POST(request) {
  let uploadedPublicId = null;

  try {
    const userId = await getAuthenticatedUser();

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("avatar");

    if (!file || typeof file.arrayBuffer !== "function") {
      return NextResponse.json(
        { error: "Please select a profile picture" },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        { error: "The selected file is empty" },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "Profile picture must be smaller than 5 MB" },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const detectedType = detectImageType(buffer);

    if (!detectedType || file.type !== detectedType) {
      return NextResponse.json(
        { error: "Only valid PNG, JPEG, and WebP images are supported" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("taskflow");
    const users = db.collection("users");

    const currentUser = await users.findOne(
      { _id: userId },
      { projection: { avatarPublicId: 1 } }
    );

    if (!currentUser) {
      return NextResponse.json(
        { error: "User account not found" },
        { status: 404 }
      );
    }

    const publicId = `user_${userId.toString()}_${Date.now()}`;

    const dataUri = `data:${detectedType};base64,${buffer.toString("base64")}`;

    // Upload the image to Cloudinary.
    const uploadResult = await cloudinary.uploader.upload(dataUri, {
      folder: "taskflow/avatars",
      public_id: publicId,
      resource_type: "image",
      overwrite: false,
      transformation: [
        {
          width: 512,
          height: 512,
          crop: "fill",
          gravity: "auto",
        },
      ],
    });

    uploadedPublicId = uploadResult.public_id;

    // Save the custom avatar separately from the provider image.
    const updateResult = await users.updateOne(
      { _id: userId },
      {
        $set: {
          avatarUrl: uploadResult.secure_url,
          avatarPublicId: uploadResult.public_id,
          avatarUpdatedAt: new Date(),
        },
      }
    );

    if (updateResult.matchedCount !== 1) {
      throw new Error("User account could not be updated");
    }

    // Delete the previous custom avatar after the new one is saved.
    if (
      currentUser.avatarPublicId &&
      currentUser.avatarPublicId !== uploadResult.public_id
    ) {
      try {
        await cloudinary.uploader.destroy(
          currentUser.avatarPublicId,
          { resource_type: "image", invalidate: true }
        );
      } catch (cleanupError) {
        console.error("Old avatar cleanup error:", cleanupError);
      }
    }

    return NextResponse.json({
      message: "Profile picture updated successfully",
      avatarUrl: uploadResult.secure_url,
    });
  } catch (error) {
    // Clean up a newly uploaded image if saving it failed.
    if (uploadedPublicId) {
      try {
        await cloudinary.uploader.destroy(
          uploadedPublicId,
          { resource_type: "image", invalidate: true }
        );
      } catch (cleanupError) {
        console.error("New avatar cleanup error:", cleanupError);
      }
    }

    console.error("Avatar upload error:", error);

    return NextResponse.json(
      { error: "Unable to upload profile picture" },
      { status: 500 }
    );
  }
}

// REMOVE CUSTOM PROFILE PICTURE
export async function DELETE() {
  try {
    const userId = await getAuthenticatedUser();

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const client = await clientPromise;
    const db = client.db("taskflow");
    const users = db.collection("users");

    const currentUser = await users.findOne(
      { _id: userId },
      {
        projection: {
          avatarPublicId: 1,
          image: 1,
        },
      }
    );

    if (!currentUser) {
      return NextResponse.json(
        { error: "User account not found" },
        { status: 404 }
      );
    }

    if (!currentUser.avatarPublicId) {
      return NextResponse.json({
        message: "No custom profile picture to remove",
        avatarUrl: null,
        image: currentUser.image || null,
      });
    }

    // Remove only if the stored avatar is still the one we fetched.
    const updateResult = await users.updateOne(
      {
        _id: userId,
        avatarPublicId: currentUser.avatarPublicId,
      },
      {
        $unset: {
          avatarUrl: "",
          avatarPublicId: "",
          avatarUpdatedAt: "",
        },
      }
    );

    if (updateResult.modifiedCount !== 1) {
      return NextResponse.json(
        { error: "Profile picture changed. Please try again." },
        { status: 409 }
      );
    }

    // Delete the Cloudinary image after removing its database reference.
    try {
      await cloudinary.uploader.destroy(
        currentUser.avatarPublicId,
        { resource_type: "image", invalidate: true }
      );
    } catch (cleanupError) {
      console.error("Avatar deletion cleanup error:", cleanupError);
    }

    return NextResponse.json({
      message: "Profile picture removed successfully",
      avatarUrl: null,
      image: currentUser.image || null,
    });
  } catch (error) {
    console.error("Avatar deletion error:", error);

    return NextResponse.json(
      { error: "Unable to remove profile picture" },
      { status: 500 }
    );
  }
}