export type SearchCase = Readonly<{
  query: string;
  category: string;
  sample: string;
}>;

export const searches = [
  { query: 'tshirt', category: 'Tshirts', sample: 'Men Tshirt' },
  { query: 'jeans', category: 'Jeans', sample: 'Soft Stretch Jeans' },
] as const satisfies readonly SearchCase[];

export const excludedProduct = { id: 1, name: 'Blue Top' } as const;

export const noMatch = 'zzxportfolio9876';

export const missingField = {
  responseCode: 400,
  message: 'Bad request, search_product parameter is missing in POST request.',
};

export const unsupportedMethod = {
  responseCode: 405,
  message: 'This request method is not supported.',
};
