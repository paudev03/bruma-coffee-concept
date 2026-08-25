/* BRUMA — catálogo de café en grano. Única fuente de verdad de producto: */
/* editar aquí precios, textos, pesos o disponibilidad; nada se duplica en el HTML. */

var BRUMA_PRODUCTS = [
  {
    id: 'house-blend',
    name: 'BRUMA House Blend',
    category: 'blends',
    categoryLabel: 'Blend de la casa',
    origin: 'Colombia · Brasil · Etiopía',
    process: 'Blend — lavado y natural',
    notes: 'Chocolate, avellana, caramelo',
    profile: 'Equilibrado, cuerpo medio-alto',
    description: 'Nuestro blend de siempre: tres orígenes pensados para funcionar tanto en espresso como en filtro, con un perfil dulce y redondo que no se cansa nunca.',
    image: 'assets/images/product-house-blend.jpg',
    featured: true,
    available: true,
    weights: [
      { label: '250 g', grams: 250, price: 15.50 },
      { label: '1 kg', grams: 1000, price: 54.00 }
    ]
  },
  {
    id: 'colombia',
    name: 'Colombia',
    category: 'origen-unico',
    categoryLabel: 'Origen único',
    origin: 'Huila, Colombia',
    process: 'Lavado',
    notes: 'Chocolate, caramelo, frutos rojos',
    profile: 'Dulce, equilibrado, cuerpo medio',
    description: 'De pequeños productores de la región de Huila, a más de 1.700 m de altitud. Un lavado clásico, limpio, con dulzor natural.',
    image: 'assets/images/product-colombia.jpg',
    featured: false,
    available: true,
    weights: [
      { label: '250 g', grams: 250, price: 17.00 }
    ]
  },
  {
    id: 'ethiopia',
    name: 'Ethiopia',
    category: 'origen-unico',
    categoryLabel: 'Origen único',
    origin: 'Yirgacheffe, Etiopía',
    process: 'Natural',
    notes: 'Jazmín, cítricos, arándano',
    profile: 'Floral, afrutado, cuerpo ligero',
    description: 'Un proceso natural que concentra su carácter afrutado y floral — el origen favorito de quienes prefieren un café vivo y aromático.',
    image: 'assets/images/product-ethiopia.jpg',
    featured: false,
    available: true,
    weights: [
      { label: '250 g', grams: 250, price: 18.00 }
    ]
  },
  {
    id: 'brazil',
    name: 'Brazil',
    category: 'origen-unico',
    categoryLabel: 'Origen único',
    origin: 'Cerrado, Brasil',
    process: 'Natural',
    notes: 'Chocolate, nuez, azúcar moreno',
    profile: 'Cuerpo alto, dulzor natural',
    description: 'Cuerpo alto y dulzor natural de caña — un origen noble, con la untuosidad perfecta para quienes toman su café con leche.',
    image: 'assets/images/product-brazil.jpg',
    featured: false,
    available: true,
    weights: [
      { label: '250 g', grams: 250, price: 16.50 }
    ]
  },
  {
    id: 'seasonal-microlot',
    name: 'Seasonal Microlot',
    category: 'microlotes',
    categoryLabel: 'Microlote de temporada',
    origin: 'Rotativo — un origen de temporada',
    process: 'Varía según el lote',
    notes: 'Perfil exclusivo, tirada limitada',
    profile: 'Cata especial, edición corta',
    description: 'Un lote singular, disponible mientras dure. Lo elegimos por catación directa, en cantidades pequeñas — cuando se acaba, no vuelve.',
    featured: false,
    available: true,
    weights: [
      { label: '250 g', grams: 250, price: 22.00 }
    ]
  }
];
