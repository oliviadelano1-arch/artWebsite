// "use server";

// import { revalidatePath } from "next/cache";
// import { createClient } from "@supabase/supabase-js";
// import { prisma } from "@/lib/db";
// import { ImageCategory, ImageType, status } from "@prisma/client";

// const supabase = createClient(
//   process.env.NEXT_PUBLIC_SUPABASE_URL!,
//   process.env.SUPABASE_SERVICE_ROLE_KEY!
// );

// const BUCKET_NAME = "art-images";

// export interface BulkImageInput {
//   name: string;
//   url: string;
//   category?: ImageCategory | null;
//   type?: ImageType | null;
//   price?: number | null;
//   status?: status;
// }

// export async function bulkCreateImages(items: BulkImageInput[]) {
//   try {
//     if (!items.length) {
//       return { success: false, error: "No images provided." };
//     }

//     const result = await prisma.image.createMany({
//       data: items.map((item) => ({
//         name: item.name.trim() || "Untitled",
//         url: item.url,
//         category: item.category || null,
//         type: item.type || "Works",
//         price:
//           typeof item.price === "number" && !Number.isNaN(item.price)
//             ? item.price
//             : 50,
//         status: item.status || "for_sale",
//       })),
//     });

//     revalidatePath("/");
//     revalidatePath("/works");
//     revalidatePath("/admin/works");

//     return { success: true, count: result.count };
//   } catch (error) {
//     console.error("[BULK_CREATE_IMAGES_ERROR]", error);
//     return { success: false, error: "Failed to save images to database." };
//   }
// }

// export async function updateImage(
//   id: string,
//   data: {
//     name?: string;
//     category?: ImageCategory | null;
//     type?: ImageType | null;
//     price?: number | null;
//     status?: status;
//   }
// ) {
//   try {
//     const updated = await prisma.image.update({
//       where: { id },
//       data,
//     });

//     revalidatePath("/");
//     revalidatePath("/works");
//     revalidatePath("/admin/works");

//     return { success: true, data: updated };
//   } catch (error) {
//     console.error("[UPDATE_IMAGE_ERROR]", error);
//     return { success: false, error: "Failed to update image." };
//   }
// }

// export async function deleteImage(id: string) {
//   try {
//     const existing = await prisma.image.findUnique({
//       where: { id },
//       select: { url: true },
//     });

//     // Remove the file from the Supabase `art-images` bucket if it exists there
//     if (existing?.url) {
//       const marker = `/${BUCKET_NAME}/`;
//       const idx = existing.url.indexOf(marker);

//       if (idx !== -1) {
//         const filePath = decodeURIComponent(
//           existing.url.slice(idx + marker.length).split("?")[0]
//         );
//         const { error: storageError } = await supabase.storage
//           .from(BUCKET_NAME)
//           .remove([filePath]);

//         if (storageError) {
//           console.error("[SUPABASE_DELETE_ERROR]", storageError);
//         }
//       }
//     }

//     await prisma.image.delete({ where: { id } });

//     revalidatePath("/");
//     revalidatePath("/works");
//     revalidatePath("/admin/works");

//     return { success: true };
//   } catch (error) {
//     console.error("[DELETE_IMAGE_ERROR]", error);
//     return { success: false, error: "Failed to delete image." };
//   }
// }