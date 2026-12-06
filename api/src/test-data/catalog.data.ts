export const catalogRoutes = {
  products: '/api/productsList',
  search: '/api/searchProduct',
} as const;

export const catalogFormFields = { searchProduct: 'search_product' } as const;

export type CatalogSearchForm = Partial<Record<typeof catalogFormFields.searchProduct, string>>;

export interface Product {
  id: number;
  name: string;
  price: string;
  brand: string;
  category: {
    category: string;
    usertype: { usertype: string };
  };
}

export interface CatalogSuccessBody {
  responseCode: number;
  products: Product[];
}

export interface CatalogErrorBody {
  responseCode: number;
  message: string;
  products?: unknown;
}

export interface CatalogSuccessContract {
  httpStatus: number;
  responseCode: number;
  priceFormat: RegExp;
}

export interface CatalogSearchCase {
  form: CatalogSearchForm;
  catalog: CatalogSuccessContract;
  nonMatchingProduct: Pick<Product, 'id' | 'name'>;
  expected: CatalogSuccessContract & { sampleProductName: string };
}

export interface MissingCatalogSearchCase {
  form: CatalogSearchForm;
  expected: { httpStatus: number; responseCode: number; message: string };
}

const httpOk = 200;
const catalogResponseCode = { ok: 200, badRequest: 400 } as const;

export const productsList: CatalogSuccessContract = {
  httpStatus: httpOk,
  responseCode: catalogResponseCode.ok,
  priceFormat: /^Rs\.\s+\d+$/,
};

export const tshirtSearch: CatalogSearchCase = {
  form: { [catalogFormFields.searchProduct]: 'tshirt' },
  catalog: productsList,
  nonMatchingProduct: { id: 1, name: 'Blue Top' },
  expected: { ...productsList, sampleProductName: 'Men Tshirt' },
};

export const missingSearch: MissingCatalogSearchCase = {
  form: {},
  expected: {
    httpStatus: httpOk,
    responseCode: catalogResponseCode.badRequest,
    message: 'Bad request, search_product parameter is missing in POST request.',
  },
};
