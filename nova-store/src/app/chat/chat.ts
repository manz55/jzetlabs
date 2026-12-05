import { CurrencyPipe } from '@angular/common';
import { Component, effect, ElementRef, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideMessageCircle, LucideSend, LucideX } from '@lucide/angular';
import { Product } from '../core/product';
import { ProductApi } from '../core/product-api';
import { answerStock } from '../core/stock-search';

interface Message {
  from: 'user' | 'store';
  text: string;
  products: Product[];
}

@Component({
  selector: 'app-chat',
  imports: [CurrencyPipe, RouterLink, LucideMessageCircle, LucideSend, LucideX],
  templateUrl: './chat.html',
  styleUrl: './chat.css',
})
export class Chat {
  private readonly catalog = inject(ProductApi).catalog;
  private readonly log = viewChild<ElementRef<HTMLElement>>('log');

  protected readonly open = signal(false);
  protected readonly suggestions = ['Celulares', 'Perfumes', 'Pocas unidades', 'Ofertas'];
  protected readonly messages = signal<Message[]>([
    { from: 'store', text: 'Escribe un producto o una categoría y te digo cuántas unidades hay.', products: [] },
  ]);

  constructor() {
    effect(() => {
      this.messages();
      const log = this.log()?.nativeElement;
      if (log) setTimeout(() => log.scrollTo({ top: log.scrollHeight }));
    });
  }

  protected ask(question: string): void {
    const text = question.trim();
    if (!text) return;
    const user: Message = { from: 'user', text, products: [] };
    if (!this.catalog.hasValue()) {
      const text = this.catalog.error() ? 'No pude cargar el catálogo. Intenta de nuevo en unos segundos.' : 'El catálogo todavía está cargando.';
      this.messages.update(list => [...list, user, { from: 'store', text, products: [] }]);
      return;
    }
    const answer = answerStock(text, this.catalog.value().products);
    this.messages.update(list => [...list, user, { from: 'store', ...answer }]);
  }

  protected submit(input: HTMLInputElement): void {
    this.ask(input.value);
    input.value = '';
  }

  protected stockLabel(stock: number): string {
    return `${stock} ${stock === 1 ? 'unidad' : 'unidades'}`;
  }
}
