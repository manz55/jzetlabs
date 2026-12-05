import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { Component, computed, ElementRef, inject, input, viewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LucideSearch } from '@lucide/angular';
import { ProductApi } from '../../core/product-api';
import { sections } from '../../core/sections';

const pageSize = 12;

@Component({
  selector: 'app-catalog',
  imports: [CurrencyPipe, DecimalPipe, RouterLink, LucideSearch],
  templateUrl: './catalog.html',
  styleUrl: './catalog.css',
})
export class Catalog {
  private readonly router = inject(Router);
  private readonly results = viewChild<ElementRef<HTMLElement>>('results');
  protected readonly catalog = inject(ProductApi).catalog;
  protected readonly skeletons = Array.from({ length: pageSize });
  protected readonly sections = sections;

  readonly q = input<string>();
  readonly seccion = input<string>();
  readonly pagina = input<string>();

  protected readonly query = computed(() => this.q() ?? '');
  protected readonly activeSection = computed(() => sections.find(section => section.id === this.seccion()));

  private readonly searched = computed(() => {
    const all = this.catalog.hasValue() ? this.catalog.value().products : [];
    const term = this.query().trim().toLocaleLowerCase();
    return term ? all.filter(product => product.title.toLocaleLowerCase().includes(term)) : all;
  });

  protected readonly sectionCounts = computed(() =>
    new Map(sections.map(section => [section.id, this.searched().filter(product => section.categories.includes(product.category)).length])),
  );
  protected readonly products = computed(() => {
    const section = this.activeSection();
    return section ? this.searched().filter(product => section.categories.includes(product.category)) : this.searched();
  });
  protected readonly pageCount = computed(() => Math.max(1, Math.ceil(this.products().length / pageSize)));
  protected readonly page = computed(() => Math.min(Math.max(Number(this.pagina()) || 1, 1), this.pageCount()));
  protected readonly visible = computed(() => this.products().slice((this.page() - 1) * pageSize, this.page() * pageSize));

  protected search(term: string): void {
    this.router.navigate([], { queryParams: { q: term || null, pagina: null }, queryParamsHandling: 'merge', replaceUrl: true });
  }

  protected selectSection(id: string | null): void {
    this.go({ seccion: id, pagina: null });
  }

  protected goToPage(page: number): void {
    this.go({ pagina: page > 1 ? page : null });
  }

  private go(queryParams: Record<string, string | number | null>): void {
    this.router.navigate([], { queryParams, queryParamsHandling: 'merge', replaceUrl: true }).then(() =>
      setTimeout(() => this.results()?.nativeElement.scrollIntoView({ block: 'start' })),
    );
  }
}
