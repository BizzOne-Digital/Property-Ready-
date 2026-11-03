import { adminCollection } from "@/lib/crud";
import { galleryCreateSchema, galleryUpdateSchema } from "@/lib/validation";
import { GalleryItem } from "@/models/GalleryItem";

export const gallery = adminCollection({ model: GalleryItem, create: galleryCreateSchema, update: galleryUpdateSchema, imageFields: ["beforeImage", "afterImage"], revalidate: ["/", "/services"] });
