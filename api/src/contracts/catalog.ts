import { z } from 'zod';

const text = z.string().trim().min(1);

const product = z.object({
  id: z.int().positive(),
  name: text,
  price: text.regex(/^Rs\.\s+\d+$/),
  brand: text,
  category: z.object({ category: text, usertype: z.object({ usertype: text }) }),
});

export type Product = z.infer<typeof product>;

export const catalog = z.object({ responseCode: z.literal(200), products: z.array(product) });

export const brands = z.object({
  responseCode: z.literal(200),
  brands: z.array(z.object({ id: z.int().positive(), brand: text })).min(1),
});

export const failure = z.object({
  responseCode: z.int(),
  message: text,
  products: z.never().optional(),
});

export type CatalogSearchForm = {
  search_product?: string;
};
