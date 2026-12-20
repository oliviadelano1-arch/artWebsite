"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import type { BulkImageInput } from "./image";

export async function bulkCreateImages(items: BulkImageInput[]) {
  try {
    if (!items.length) {
      return { success: false, error: "No images provided." };
    }

    const result = await prisma.image.createMany({
      data: items.map((item) => ({
        name: item.name.trim() || "Untitled",
        url: item.url,
        category: item.category || null,
        type: item.type || "Works",
        price:
          typeof item.price === "number" && !Number.isNaN(item.price)
            ? item.price
            : 50,
        status: item.status || "for_sale",
      })),
    });

    revalidatePath("/");
    revalidatePath("/works");
    revalidatePath("/admin/works");

    return { success: true, count: result.count };
  } catch (error) {
    console.error("[BULK_CREATE_IMAGES_ERROR]", error);
    return { success: false, error: "Failed to save images to database." };
  }
}