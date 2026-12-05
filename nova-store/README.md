# NOVA Store

Catálogo de productos hecho con Angular que consume [DummyJSON](https://dummyjson.com/products).

## Ejecutar

```bash
npm install
npm start
```

## Compilar

```bash
npm run build
```

La salida queda en `dist/nova-store/browser`.

## Decisiones de diseño

- Paleta aplicada por rol: petróleo para marca y precios, turquesa para categorías, ámbar solo en acciones y descuentos.
- Catálogo dividido en seis secciones con contador y paginación de 12 productos, sin scroll infinito; búsqueda, sección y página viven en la URL.
- Consulta de existencias en un panel de chat: responde por producto o categoría en español, con unidades disponibles y enlace al detalle.
- Tarjetas con categoría, nombre y precio en cifras tabulares; detalle con galería, descuento y datos agrupados.
- Titulares en un solo tono, íconos Lucide, logo oficial y foco visible con teclado.
