import { httpResource } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Product, ProductList } from './product';

const API_URL = 'https://dummyjson.com/products';

@Injectable({ providedIn: 'root' })
export class ProductApi {
  readonly catalog = httpResource<ProductList>(() => `${API_URL}?limit=0`);

  productResource(id: () => string) {
    return httpResource<Product>(() => `${API_URL}/${encodeURIComponent(id())}`);
  }
}
