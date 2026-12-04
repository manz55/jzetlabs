import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ProductApi } from '../../core/product-api';

@Component({
  selector: 'app-catalog',
  imports: [CurrencyPipe, DecimalPipe, RouterLink],
  templateUrl: './catalog.html',
  styleUrl: './catalog.css',
})
export class Catalog {
  private readonly router = inject(Router);
  protected readonly catalog = inject(ProductApi).catalog;
  protected readonly skeletons = Array.from({ length: 8 });

  readonly q = input<string>();

  protected readonly query = computed(() => this.q() ?? '');
  protected readonly products = computed(() => {
    const all = this.catalog.hasValue() ? this.catalog.value().products : [];
    const term = this.query().trim().toLocaleLowerCase();
    return term ? all.filter(product => product.title.toLocaleLowerCase().includes(term)) : all;
  });

  protected search(term: string): void {
    this.router.navigate([], { queryParams: { q: term || null }, replaceUrl: true });
  }
}
