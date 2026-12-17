export type CatalogProduct = Readonly<{ id: number; name: string }>;

export const blueTop = { id: 1, name: 'Blue Top' } satisfies CatalogProduct;
export const catalogSearch = { query: blueTop.name, expectedProduct: blueTop } as const;
export const cartSelection = { product: blueTop, quantity: 4 } as const;
export const guestSelection = { product: blueTop, quantity: 1 } as const;

export const secondProduct = { id: 2, name: 'Men Tshirt' } satisfies CatalogProduct;
export const unknownProduct = 'zzxportfolio9876';
