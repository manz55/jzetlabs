export interface Section {
  id: string;
  label: string;
  categories: string[];
}

export const sections: Section[] = [
  { id: 'tecnologia', label: 'Tecnología', categories: ['smartphones', 'laptops', 'tablets', 'mobile-accessories'] },
  { id: 'hogar', label: 'Hogar y cocina', categories: ['furniture', 'home-decoration', 'kitchen-accessories', 'groceries'] },
  { id: 'belleza', label: 'Belleza', categories: ['beauty', 'fragrances', 'skin-care'] },
  { id: 'hombre', label: 'Hombre', categories: ['mens-shirts', 'mens-shoes', 'mens-watches', 'sunglasses'] },
  { id: 'mujer', label: 'Mujer', categories: ['tops', 'womens-dresses', 'womens-bags', 'womens-jewellery', 'womens-shoes', 'womens-watches'] },
  { id: 'deporte', label: 'Deporte y motor', categories: ['sports-accessories', 'motorcycle', 'vehicle'] },
];

export const spanishTerms: Record<string, string[]> = {
  celular: ['smartphones'], celulares: ['smartphones'], telefono: ['smartphones'], telefonos: ['smartphones'], movil: ['smartphones', 'mobile'],
  laptop: ['laptops'], laptops: ['laptops'], computadora: ['laptops'], computadoras: ['laptops'], tablet: ['tablets'], tablets: ['tablets'],
  accesorios: ['accessories'], perfume: ['fragrances'], perfumes: ['fragrances'], fragancia: ['fragrances'], maquillaje: ['beauty'],
  belleza: ['beauty', 'skin-care'], crema: ['skin-care'], cuidado: ['skin-care'], mueble: ['furniture'], muebles: ['furniture'],
  decoracion: ['home-decoration'], cocina: ['kitchen'], comida: ['groceries'], alimentos: ['groceries'], super: ['groceries'],
  camisa: ['shirts'], camisas: ['shirts'], zapato: ['shoes'], zapatos: ['shoes'], reloj: ['watches'], relojes: ['watches'],
  lentes: ['sunglasses'], gafas: ['sunglasses'], bolso: ['bags'], bolsos: ['bags'], cartera: ['bags'], carteras: ['bags'],
  vestido: ['dresses'], vestidos: ['dresses'], blusa: ['tops'], blusas: ['tops'], joya: ['jewellery'], joyas: ['jewellery'], joyeria: ['jewellery'],
  moto: ['motorcycle'], motos: ['motorcycle'], carro: ['vehicle'], carros: ['vehicle'], vehiculo: ['vehicle'], deporte: ['sports'], deportes: ['sports'],
};

export function sectionOf(category: string): Section | undefined {
  return sections.find(section => section.categories.includes(category));
}
