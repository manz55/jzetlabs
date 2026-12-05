import { Product } from './product';
import { spanishTerms } from './sections';

export interface StockAnswer {
  text: string;
  products: Product[];
}

const ignoredWords = new Set(['hay', 'tienen', 'tiene', 'queda', 'quedan', 'existencia', 'existencias', 'stock', 'unidades', 'unidad', 'de', 'del', 'la', 'el', 'los', 'las', 'un', 'una', 'en', 'con', 'que', 'cuantos', 'cuantas', 'busco', 'quiero', 'para', 'por', 'hola']);

const normalize = (text: string) => text.toLocaleLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

const unitsLabel = (units: number) => `${units} ${units === 1 ? 'unidad' : 'unidades'}`;

export function answerStock(question: string, catalog: Product[]): StockAnswer {
  const text = normalize(question);

  if (/(poca|pocas|agotar|agotando|por acabar|bajo stock)/.test(text)) {
    const low = catalog.filter(product => product.stock <= 10).sort((a, b) => a.stock - b.stock).slice(0, 5);
    return low.length
      ? { text: `Estos son los productos con menos existencia (${low.length} de ${catalog.filter(p => p.stock <= 10).length}):`, products: low }
      : { text: 'Ningún producto tiene 10 unidades o menos.', products: [] };
  }

  if (/(oferta|descuento|rebaja|promo)/.test(text)) {
    const deals = [...catalog].sort((a, b) => b.discountPercentage - a.discountPercentage).slice(0, 5);
    return { text: 'Los cinco con mayor descuento:', products: deals };
  }

  const tokens = text.split(/[^a-z0-9]+/).filter(word => word.length > 2 && !ignoredWords.has(word));
  if (!tokens.length) {
    return { text: 'Escribe el nombre de un producto o una categoría, por ejemplo "laptops" o "perfumes".', products: [] };
  }

  const scored = catalog
    .map(product => {
      const haystack = normalize(`${product.title} ${product.brand ?? ''} ${product.category} ${(product.tags ?? []).join(' ')}`);
      const score = tokens.filter(token => haystack.includes(token) || (spanishTerms[token] ?? []).some(term => haystack.includes(term))).length;
      return { product, score };
    })
    .filter(entry => entry.score > 0);

  if (!scored.length) {
    return { text: `No encontré productos para "${question.trim()}". Prueba con una categoría: celulares, laptops, perfumes, muebles o relojes.`, products: [] };
  }

  const best = Math.max(...scored.map(entry => entry.score));
  const matches = scored.filter(entry => entry.score === best).map(entry => entry.product).sort((a, b) => b.stock - a.stock);
  const units = matches.reduce((sum, product) => sum + product.stock, 0);
  const summary = `${matches.length} ${matches.length === 1 ? 'producto' : 'productos'}, ${unitsLabel(units)} en total.`;
  return { text: matches.length > 5 ? `${summary} Los cinco con más existencia:` : summary, products: matches.slice(0, 5) };
}
