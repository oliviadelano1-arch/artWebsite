import { ImageCategory, ImageType, status } from "@prisma/client";

export interface BulkImageInput {
  name: string;
  url: string;
  category?: ImageCategory | null;
  type?: ImageType | null;
  price?: number | null;
  status?: status;
}

export interface UpdateImageInput {
  name?: string;
  category?: ImageCategory | null;
  type?: ImageType | null;
  price?: number | null;
  status?: status;
}