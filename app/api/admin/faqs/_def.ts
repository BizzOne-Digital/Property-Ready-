import { adminCollection } from "@/lib/crud";
import { faqCreateSchema, faqUpdateSchema } from "@/lib/validation";
import { FAQ } from "@/models/FAQ";

export const faqs = adminCollection({ model: FAQ, create: faqCreateSchema, update: faqUpdateSchema, revalidate: ["/", "/faq"] });
