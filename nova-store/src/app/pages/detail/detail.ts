import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductApi } from '../../core/product-api';

@Component({
  selector: 'app-detail',
  imports: [CurrencyPipe, DecimalPipe, RouterLink],
  templateUrl: './detail.html',
  styleUrl: './detail.css',
})
export class Detail {
  readonly id = input.required<string>();

  protected readonly product = inject(ProductApi).productResource(() => this.id());
  protected readonly selectedImage = linkedSignal(() =>
    this.product.hasValue() ? (this.product.value().images[0] ?? this.product.value().thumbnail) : '',
  );
  protected readonly originalPrice = computed(() => {
    if (!this.product.hasValue()) return 0;
    const { price, discountPercentage } = this.product.value();
    return price / (1 - discountPercentage / 100);
  });

  protected goBack(event: MouseEvent): void {
    if (history.state?.navigationId > 1) {
      event.preventDefault();
      history.back();
    }
  }
}
