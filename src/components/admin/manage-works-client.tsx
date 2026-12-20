"use client";

import { useState } from "react";
import Image from "next/image";
import { Upload, Trash2, Save, CheckCircle, Loader2, X } from "lucide-react";
import { Button } from "../button";
import { Input } from "@/registry/new-york/ui/textfield";
import { Label } from "@/registry/new-york/ui/field";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Card, CardContent, CardHeader, CardTitle } from "../card";
import { bulkCreateImages } from "../../../action/bulk-create-images";
import { updateImage } from "../../../action/update-image";
import { deleteImage } from "../../../action/delete-image";

type ImageCategory = "Illustration" | "Painting" | "Drawing";
type ImageType = "Featured" | "Works" | "Hero";
type WorkStatus = "for_sale" | "sold" | "pending_sale" | "not_for_sale";

interface PendingUpload {
  id: string;
  file: File;
  preview: string;
  name: string;
  category: ImageCategory | "";
  type: ImageType | "";
  price: number;
  status: WorkStatus;
}

interface ExistingImage {
  id: string;
  name: string;
  url: string | null;
  category: ImageCategory | null;
  type: ImageType | null;
  price: number | null;
  status: WorkStatus;
}

// Replace this with your actual storage uploader (UploadThing, Supabase, Cloudinary, S3, etc.)
async function uploadFileToStorage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch("/api/upload", {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    throw new Error(`Failed to upload ${file.name}`);
  }

  const data = await res.json();
  return data.url as string;
}

export function ManageWorksClient({
  initialImages,
}: {
  initialImages: ExistingImage[];
}) {
  const [images, setImages] = useState<ExistingImage[]>(initialImages);
  const [queue, setQueue] = useState<PendingUpload[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // Add multiple files to the upload queue
  const handleFilesSelected = (files: FileList | null) => {
    if (!files) return;

    const newItems: PendingUpload[] = Array.from(files).map((file) => {
      const baseName = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " ");
      return {
        id: `${file.name}-${Date.now()}-${Math.random()}`,
        file,
        preview: URL.createObjectURL(file),
        name: baseName.charAt(0).toUpperCase() + baseName.slice(1),
        category: "Painting",
        type: "Works",
        price: 50,
        status: "for_sale",
      };
    });

    setQueue((prev) => [...prev, ...newItems]);
  };

  const updateQueueItem = (
    id: string,
    field: keyof PendingUpload,
    value: any
  ) => {
    setQueue((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const removeQueueItem = (id: string) => {
    setQueue((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) URL.revokeObjectURL(target.preview);
      return prev.filter((i) => i.id !== id);
    });
  };

  // Upload files to storage first, then save all rows to Prisma in one bulk insert
  const handleBulkUpload = async () => {
    if (!queue.length) return;
    setIsUploading(true);
    setMessage(null);

    try {
      const uploadedPayload = await Promise.all(
        queue.map(async (item) => {
          const url = await uploadFileToStorage(item.file);
          return {
            name: item.name,
            url,
            category: item.category || null,
            type: item.type || null,
            price: Number(item.price) || 50,
            status: item.status,
          };
        })
      );

      const res = await bulkCreateImages(uploadedPayload);
      if (!res.success) throw new Error(res.error);

      queue.forEach((item) => URL.revokeObjectURL(item.preview));
      setQueue([]);
      setMessage(`Successfully uploaded ${uploadedPayload.length} images.`);
      window.location.reload();
    } catch (err: any) {
      setMessage(err?.message || "Bulk upload failed.");
    } finally {
      setIsUploading(false);
    }
  };

  // Inline edit existing image
  const handleFieldChange = (
    id: string,
    field: keyof ExistingImage,
    value: any
  ) => {
    setImages((prev) =>
      prev.map((img) => (img.id === id ? { ...img, [field]: value } : img))
    );
  };

  const handleSaveRow = async (img: ExistingImage) => {
    setSavingId(img.id);
    setMessage(null);

    const res = await updateImage(img.id, {
      name: img.name,
      category: img.category,
      type: img.type,
      price: img.price,
      status: img.status,
    });

    setSavingId(null);
    setMessage(res.success ? `Saved "${img.name}".` : res.error || "Error");
  };

  const handleDeleteRow = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"?`)) return;
    const res = await deleteImage(id);
    if (res.success) {
      setImages((prev) => prev.filter((img) => img.id !== id));
      setMessage(`Deleted "${name}".`);
    } else {
      setMessage(res.error || "Failed to delete.");
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-4 sm:p-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Manage Works</h1>
        <p className="text-sm text-muted-foreground">
          Bulk upload new artwork and edit pricing or status for existing pieces.
        </p>
      </div>

      {message && (
        <div className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm">
          <CheckCircle className="h-4 w-4 text-green-600" />
          {message}
        </div>
      )}

      {/* BULK UPLOAD SECTION */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Upload className="h-5 w-5" />
            Bulk Upload
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-50 p-8 text-center transition-colors hover:bg-zinc-100">
            <Upload className="mb-2 h-8 w-8 text-zinc-500" />
            <span className="text-sm font-medium text-zinc-900">
              Click to select multiple images
            </span>
            <span className="text-xs text-zinc-500">
              PNG, JPG, WebP supported
            </span>
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => handleFilesSelected(e.target.files)}
            />
          </label>

          {queue.length > 0 && (
            <div className="space-y-4">
              {queue.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-1 items-center gap-3 rounded-lg border p-3 sm:grid-cols-12"
                >
                  <div className="relative h-16 w-16 overflow-hidden rounded-md sm:col-span-1">
                    <Image
                      src={item.preview}
                      alt={item.name}
                      fill
                      className="object-cover"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <Label className="text-xs">Name</Label>
                    <Input
                      value={item.name}
                      onChange={(e) =>
                        updateQueueItem(item.id, "name", e.target.value)
                      }
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <Label className="text-xs">Category</Label>
                    <select
                      className="flex h-10 w-full rounded-md border bg-background px-2 text-sm"
                      value={item.category}
                      onChange={(e) =>
                        updateQueueItem(item.id, "category", e.target.value)
                      }
                    >
                      <option value="Illustration">Illustration</option>
                      <option value="Painting">Painting</option>
                      <option value="Drawing">Drawing</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <Label className="text-xs">Type</Label>
                    <select
                      className="flex h-10 w-full rounded-md border bg-background px-2 text-sm"
                      value={item.type}
                      onChange={(e) =>
                        updateQueueItem(item.id, "type", e.target.value)
                      }
                    >
                      <option value="Works">Works</option>
                      <option value="Featured">Featured</option>
                      <option value="Hero">Hero</option>
                    </select>
                  </div>

                  <div className="sm:col-span-1">
                    <Label className="text-xs">Price</Label>
                    <Input
                      type="number"
                      min={0}
                      value={item.price}
                      onChange={(e) =>
                        updateQueueItem(item.id, "price", Number(e.target.value))
                      }
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <Label className="text-xs">Status</Label>
                    <select
                      className="flex h-10 w-full rounded-md border bg-background px-2 text-sm"
                      value={item.status}
                      onChange={(e) =>
                        updateQueueItem(item.id, "status", e.target.value)
                      }
                    >
                      <option value="for_sale">For Sale</option>
                      <option value="pending_sale">Pending Sale</option>
                      <option value="not_for_sale">Not for Sale</option>
                      <option value="sold">Sold</option>
                    </select>
                  </div>

                  <div className="flex justify-end sm:col-span-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeQueueItem(item.id)}
                    >
                      <X className="h-4 w-4 text-zinc-500" />
                    </Button>
                  </div>
                </div>
              ))}

              <Button
                onClick={handleBulkUpload}
                // @ts-ignore
                disabled={isUploading}
                className="w-full bg-zinc-900 text-white hover:bg-zinc-800 sm:w-auto"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Uploading {queue.length} items...
                  </>
                ) : (
                  `Upload & Save ${queue.length} Images`
                )}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* MANAGE EXISTING IMAGES TABLE */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            Existing Works ({images.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {images.map((img) => (
            <div
              key={img.id}
              className="grid grid-cols-1 items-center gap-3 rounded-lg border p-3 sm:grid-cols-12"
            >
              <div className="relative h-14 w-14 overflow-hidden rounded-md bg-zinc-100 sm:col-span-1">
                {img.url && (
                  <Image
                    src={img.url}
                    alt={img.name}
                    fill
                    className="object-cover"
                  />
                )}
              </div>

              <div className="sm:col-span-3">
                <Input
                  value={img.name}
                  onChange={(e) =>
                    handleFieldChange(img.id, "name", e.target.value)
                  }
                />
              </div>

              <div className="sm:col-span-2">
                <select
                  className="flex h-10 w-full rounded-md border bg-background px-2 text-sm"
                  value={img.category ?? ""}
                  onChange={(e) =>
                    handleFieldChange(
                      img.id,
                      "category",
                      e.target.value || null
                    )
                  }
                >
                  <option value="">None</option>
                  <option value="Illustration">Illustration</option>
                  <option value="Painting">Painting</option>
                  <option value="Drawing">Drawing</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <select
                  className="flex h-10 w-full rounded-md border bg-background px-2 text-sm"
                  value={img.type ?? ""}
                  onChange={(e) =>
                    handleFieldChange(img.id, "type", e.target.value || null)
                  }
                >
                  <option value="">None</option>
                  <option value="Works">Works</option>
                  <option value="Featured">Featured</option>
                  <option value="Hero">Hero</option>
                </select>
              </div>

              <div className="sm:col-span-1">
                <Input
                  type="number"
                  min={0}
                  value={img.price ?? 50}
                  onChange={(e) =>
                    handleFieldChange(img.id, "price", Number(e.target.value))
                  }
                />
              </div>

              <div className="sm:col-span-2">
                <select
                  className="flex h-10 w-full rounded-md border bg-background px-2 text-sm"
                  value={img.status}
                  onChange={(e) =>
                    handleFieldChange(img.id, "status", e.target.value)
                  }
                >
                  <option value="for_sale">For Sale</option>
                  <option value="pending_sale">Pending Sale</option>
                  <option value="not_for_sale">Not for Sale</option>
                  <option value="sold">Sold</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-1 sm:col-span-1">
                <Button
                  size="icon"
                  variant="outline"
                  // @ts-ignore
                  disabled={savingId === img.id}
                  onClick={() => handleSaveRow(img)}
                  aria-label="Save changes"
                >
                  {savingId === img.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => handleDeleteRow(img.id, img.name)}
                  aria-label="Delete image"
                >
                  <Trash2 className="h-4 w-4 text-red-600" />
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}