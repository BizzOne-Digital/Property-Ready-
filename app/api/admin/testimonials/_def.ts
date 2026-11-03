import { adminCollection } from "@/lib/crud";
import { testimonialCreateSchema, testimonialUpdateSchema } from "@/lib/validation";
import { Testimonial } from "@/models/Testimonial";

export const testimonials = adminCollection({ model: Testimonial, create: testimonialCreateSchema, update: testimonialUpdateSchema, revalidate: ["/", "/testimonials"] });
