"use server";

import { revalidatePath } from "next/cache";
import prisma from "../lib/prisma";
import { requireSession } from "../lib/session";

const CLOUDINARY_PREFIX = "https://res.cloudinary.com/";

export type ProfileResponse = { success: boolean; message: string };

/** Lets the signed-in admin change their display name and profile photo. */
export async function updateProfile(
  prevState: ProfileResponse | null,
  formData: FormData,
): Promise<ProfileResponse> {
  try {
    const session = await requireSession();

    const rawName = formData.get("name");
    const name = typeof rawName === "string" ? rawName.trim() : "";
    if (name.length < 2 || name.length > 60) {
      return { success: false, message: "Name must be 2–60 characters." };
    }

    const rawImage = formData.get("image");
    const image = typeof rawImage === "string" ? rawImage.trim() : "";
    if (image && !image.startsWith(CLOUDINARY_PREFIX)) {
      return { success: false, message: "Photo must be uploaded through the photo picker." };
    }

    await prisma.adminProfile.upsert({
      where: { email: session.email },
      create: { email: session.email, name, image: image || null },
      update: { name, image: image || null },
    });

    revalidatePath("/admin", "layout");
    revalidatePath("/admin/profile");
    return { success: true, message: "Profile saved." };
  } catch (error) {
    console.error("Profile update failed:", error);
    return { success: false, message: "Could not save profile. Please try again." };
  }
}
