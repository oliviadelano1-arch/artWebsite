"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import type { UpdateImageInput } from "./image";

export async function updateImage(id: string, data: UpdateImageInput) {
  try {
    const updated = await prisma.image.update({
      where: { id },
      data,
    });

    revalidatePath("/");
    revalidatePath("/works");
    revalidatePath("/admin/works");

    return { success: true, data: updated };
  } catch (error) {
    console.error("[UPDATE_IMAGE_ERROR]", error);
    return { success: false, error: "Failed to update image." };
  }
}