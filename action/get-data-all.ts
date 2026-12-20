"use server";

import { prisma } from "@/lib/db";

const STATUS_ORDER: Record<string, number> = {
  for_sale: 0,
  pending_sale: 1,
  not_for_sale: 2,
  sold: 3,
};

export async function getImagesAll() {
  try {
    const images = await prisma.image.findMany({
      orderBy: { createdAt: "desc" },
    });

    const sortedImages = images.sort((a, b) => {
      const aKey = String(a.status ?? "for_sale")
        .toLowerCase()
        .trim()
        .replace(/[\s-]+/g, "_");
      const bKey = String(b.status ?? "for_sale")
        .toLowerCase()
        .trim()
        .replace(/[\s-]+/g, "_");

      const aRank = STATUS_ORDER[aKey] ?? 0;
      const bRank = STATUS_ORDER[bKey] ?? 0;

      return aRank - bRank;
    });

    return { success: true, data: sortedImages };
  } catch (error) {
    console.error("[GET_IMAGES_ALL_ERROR]", error);
    return { success: false, error: "Failed to fetch images" };
  }
}

// "use server";

// import { prisma } from "@/lib/db";
 
// export async function getImagesAll() {
//   try {
//     const images = await prisma.image.findMany({
//       orderBy: { createdAt: "desc" },
//     })

//     return { success: true, data: images }
//   } catch (error) {
//     console.error("[GET_IMAGES_BY_TYPE_ERROR]", error)
//     return { success: false, error: "Failed to fetch images by type" }
//   }
// }
