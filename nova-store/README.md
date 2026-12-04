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
- Búsqueda protagonista e instantánea sobre el catálogo completo, conservada en la URL al volver del detalle.
- Cuadrícula adaptable (dos columnas en móvil) con imágenes sobre fondo neutro, categoría, nombre y precio con cifras tabulares.
- Detalle con galería, precio con descuento y datos agrupados; estados de carga, error y sin resultados.
- Titulares en un solo tono, sin degradados ni flechas decorativas, y foco visible con teclado.
