import prisma from "./prisma";

export type AdminProfileRow = { name: string | null; image: string | null };

/** Saved name/photo for an admin login. Returns null when nothing is saved or the DB is unreachable. */
export async function getAdminProfile(email: string): Promise<AdminProfileRow | null> {
  try {
    return await prisma.adminProfile.findUnique({
      where: { email },
      select: { name: true, image: true },
    });
  } catch (error) {
    console.error("Failed to load admin profile:", error);
    return null;
  }
}
