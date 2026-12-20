"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { supabaseAdmin, ART_IMAGES_BUCKET } from "./supabase-admin";

export async function deleteImage(id: string) {
  try {
    const existing = await prisma.image.findUnique({
      where: { id },
      select: { url: true },
    });

    // Remove the file from the Supabase `art-images` bucket if it exists there
    if (existing?.url) {
      const marker = `/${ART_IMAGES_BUCKET}/`;
      const idx = existing.url.indexOf(marker);

      if (idx !== -1) {
        const filePath = decodeURIComponent(
          existing.url.slice(idx + marker.length).split("?")[0]
        );
        const { error: storageError } = await supabaseAdmin.storage
          .from(ART_IMAGES_BUCKET)
          .remove([filePath]);

        if (storageError) {
          console.error("[SUPABASE_DELETE_ERROR]", storageError);
        }
      }
    }

    await prisma.image.delete({ where: { id } });

    revalidatePath("/");
    revalidatePath("/works");
    revalidatePath("/admin/works");

    return { success: true };
  } catch (error) {
    console.error("[DELETE_IMAGE_ERROR]", error);
    return { success: false, error: "Failed to delete image." };
  }
}