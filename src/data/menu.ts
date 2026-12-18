/**
 * MENÚ DE EM RECHARGE — archivo de datos editable.
 *
 * - Precios en RD$ como número entero (250 = RD$250).
 * - Precio pendiente o a consultar: `null` (NUNCA 0).
 * - `accent` y `color` son solo decorativos.
 * - Para añadir una foto real a un producto: `image: { src: 'fotos/archivo.webp', alt: '…', width: 800, height: 600 }`
 *   (pon el archivo en /public/fotos).
 */
import type { Category, ChoiceGroup, VariantGroup } from '../lib/types';

const PAN: ChoiceGroup = {
  id: 'pan',
  label: 'Pan',
  options: ['Baguette', 'Pan de molde integral', 'Wraps'],
};

const batida = (leche: number, yogurt: number, proteina: number): VariantGroup => ({
  label: 'Preparación',
  options: [
    { id: 'leche', label: 'Con leche', price: leche },
    { id: 'yogurt', label: 'Con yogurt', price: yogurt },
    { id: 'proteina', label: 'Con proteína', price: proteina },
  ],
});

export const VINAGRETAS = ['Miel y mostaza', 'Balsámico', 'Limón y hierbas', 'Asiática'];

export const menu: Category[] = [
  {
    id: 'sandwiches',
    name: 'Sándwiches y derretidos',
    navLabel: 'Sándwiches',
    kicker: 'Pan a elección: baguette, molde integral o wrap',
    layout: 'rows',
    products: [
      {
        id: 'sandwich-jamon-queso',
        name: 'Sándwich de jamón y queso',
        price: 250,
        ingredients: ['Pan a elección', 'Mozzarella', 'Jamón de pavo', 'Tomate', 'Cebolla', 'Lechuga'],
        choices: [PAN],
        accent: '#F2B84B',
      },
      {
        id: 'sandwich-pollo',
        name: 'Sándwich de pollo',
        price: 300,
        ingredients: ['Pan a elección', 'Mozzarella', 'Tomate', 'Pollo', 'Lechuga'],
        choices: [PAN],
        accent: '#E8915A',
      },
      {
        id: 'sandwich-atun',
        name: 'Sándwich de atún',
        price: 350,
        ingredients: ['Pan a elección', 'Cilantro', 'Atún', 'Cebolla', 'Queso gouda', 'Lechuga'],
        choices: [PAN],
        accent: '#7FB8C9',
      },
      {
        id: 'derretido-queso',
        name: 'Derretido de queso',
        price: 250,
        ingredients: ['Pan a elección', 'Mantequilla', 'Mozzarella', 'Gouda'],
        choices: [PAN],
        accent: '#F5CF4E',
      },
      {
        id: 'tostada-aguacate',
        name: 'Tostada de aguacate',
        price: 250,
        ingredients: ['Pan tostado', 'Aguacate', 'Bacon', 'Tomates cherry', 'Aceite de oliva'],
        accent: '#8DBA4E',
      },
    ],
  },
  {
    id: 'ensaladas',
    name: 'Ensaladas',
    navLabel: 'Ensaladas',
    kicker: 'Frescas, completas y listas para recargar',
    layout: 'feature',
    products: [
      {
        id: 'green-salad-pollo',
        name: 'Green Salad con Pollo',
        price: 350,
        description: 'Bowl de lechuga con pollo y aderezo de cilantro.',
        ingredients: ['Lechuga', 'Manzana verde', 'Pepino', 'Aguacate', 'Pollo con aderezo de cilantro'],
        accent: '#6CC04A',
      },
      {
        id: 'taco-tuna-salad',
        name: 'Taco Tuna Salad',
        price: 350,
        description: 'Tacos de lechuga romana rellenos.',
        ingredients: ['Lechuga romana', 'Pepino', 'Huevo', 'Aguacate', 'Cebolla', 'Cilantro', 'Limón', 'Atún'],
        accent: '#5FA8A0',
      },
      {
        id: 'camaron-salad',
        name: 'Camarón Salad',
        price: 450,
        description: 'Bowl de lechuga con camarones y aderezo de mostaza dulce.',
        ingredients: ['Lechuga', 'Zanahoria', 'Tocino', 'Pepino', 'Camarones', 'Maní', 'Aderezo de mostaza dulce'],
        accent: '#F08A5D',
      },
    ],
  },
  {
    id: 'crea-tu-ensalada',
    name: 'Crea tu ensalada',
    navLabel: 'Crea tu ensalada',
    kicker: 'Hasta 6 ingredientes + tu vinagreta',
    layout: 'builder',
    products: [
      {
        id: 'crea-tu-ensalada',
        name: 'Crea tu ensalada',
        description: 'Escoge hasta 6 ingredientes y una vinagreta. Pagas solo lo que eliges.',
        price: null,
        builder: {
          maxIngredients: 6,
          vinaigrettes: VINAGRETAS,
          ingredients: [
            { id: 'lechuga', label: 'Lechuga', price: 50, color: '#7BC043' },
            { id: 'tomate', label: 'Tomate de ensalada', price: 50, color: '#E5484D' },
            { id: 'tomate-cherry', label: 'Tomate cherry', price: 50, color: '#F25C54' },
            { id: 'pepino-persa', label: 'Pepino persa', price: 40, color: '#4FA36B' },
            { id: 'cebolla-morada', label: 'Cebolla morada', price: 30, color: '#9B4F96' },
            { id: 'aguacate', label: 'Aguacate', price: 50, color: '#A3C14A' },
            { id: 'maiz', label: 'Maíz', price: 30, color: '#F5C842' },
            { id: 'aceitunas-pimiento', label: 'Aceitunas negras y pimiento', price: 50, color: '#3A3A3A' },
            { id: 'zanahoria', label: 'Zanahoria', price: 30, color: '#F28C28' },
            { id: 'frutas-frescas', label: 'Frutas frescas', price: 50, color: '#F06C9B' },
            { id: 'mani', label: 'Maní', price: 50, color: '#C08A4B' },
            { id: 'almendras', label: 'Almendras', price: 50, color: '#B5835A' },
            { id: 'pinones', label: 'Piñones', price: 50, color: '#E3C58C' },
          ],
        },
      },
    ],
  },
  {
    id: 'waffles',
    name: 'Waffles',
    navLabel: 'Waffles',
    layout: 'spotlight',
    products: [
      {
        id: 'em-waffles',
        name: 'EM Waffles',
        price: 360,
        ingredients: ['Huevos', 'Auyama', 'Proteína', 'Stevia'],
        accent: '#E9A23B',
      },
    ],
  },
  {
    id: 'jugos',
    name: 'Jugos',
    navLabel: 'Jugos',
    layout: 'tiles',
    products: [
      { id: 'jugo-fresa', name: 'Fresa', orderName: 'Jugo de fresa', price: 150, accent: '#E5484D' },
      { id: 'jugo-lechoza', name: 'Lechoza', orderName: 'Jugo de lechoza', price: 100, accent: '#F5873D' },
      { id: 'jugo-limon', name: 'Limón', orderName: 'Jugo de limón', price: 100, accent: '#A8D53A' },
      { id: 'jugo-mango', name: 'Mango', orderName: 'Jugo de mango', price: 100, accent: '#FFB020' },
      { id: 'jugo-frutos-bosque', name: 'Frutos del bosque', orderName: 'Jugo de frutos del bosque', price: 150, accent: '#8E3B7A' },
      { id: 'jugo-verde', name: 'Jugo verde', price: 200, accent: '#2E9E4F' },
      { id: 'jugo-chinola', name: 'Chinola', orderName: 'Jugo de chinola', price: 150, accent: '#F2C230' },
      { id: 'jugo-melon', name: 'Melón', orderName: 'Jugo de melón', price: 100, accent: '#F4A261' },
    ],
  },
  {
    id: 'batidas',
    name: 'Batidas',
    navLabel: 'Batidas',
    kicker: 'Escoge la fruta y cómo la quieres',
    layout: 'matrix',
    products: [
      { id: 'batida-fresa', name: 'Fresa', orderName: 'Batida de fresa', price: null, variants: batida(150, 200, 230), accent: '#E5484D' },
      { id: 'batida-guineo', name: 'Guineo', orderName: 'Batida de guineo', price: null, variants: batida(150, 200, 230), accent: '#F2D04B' },
      { id: 'batida-lechosa', name: 'Lechosa', orderName: 'Batida de lechosa', price: null, variants: batida(150, 200, 230), accent: '#F5873D' },
      {
        id: 'batida-frutos-bosque',
        name: 'Frutos del bosque',
        orderName: 'Batida de frutos del bosque',
        price: null,
        variants: batida(200, 250, 300),
        accent: '#8E3B7A',
      },
    ],
  },
  {
    id: 'especiales',
    name: 'Batidas especiales',
    navLabel: 'Especiales',
    layout: 'dark',
    products: [
      {
        id: 'batida-gana-musculo',
        name: 'Batida Gana Músculo',
        price: null,
        note: '680 cal según la carta',
        ingredients: ['Leche entera', 'Crema de maní', 'Hojuelas de avena', 'Banana', 'Proteína'],
        accent: '#C6F432',
      },
      {
        id: 'batida-pierde-grasa',
        name: 'Batida Pierde Grasa',
        price: null,
        note: '220 cal según la carta',
        ingredients: ['Leche de almendra', 'Frutos del bosque', 'Canela', 'Proteína'],
        accent: '#9FE3C4',
      },
      {
        id: 'batida-energia',
        name: 'Batida de Energía',
        price: 350,
        ingredients: [
          'Plátano',
          'Leche',
          'Avena integral',
          'Mantequilla de maní',
          'Cacao sin azúcar',
          'Miel',
          'Canela',
        ],
        pendingOption: {
          id: 'scoop-proteina',
          label: '+1 scoop de proteína',
          detail: 'La carta indica RD$375, pero falta confirmar si es el precio total o un extra. No cambia tu total: se confirma por WhatsApp.',
        },
        accent: '#F5B841',
      },
    ],
  },
  {
    id: 'cafe',
    name: 'Café',
    navLabel: 'Café',
    layout: 'list',
    products: [
      { id: 'espresso', name: 'Espresso', price: 50 },
      { id: 'mocaccino', name: 'Mocaccino', price: 150 },
      { id: 'frappe-caramelo', name: 'Frappé caramelo', price: 280 },
      { id: 'frappe-mani', name: 'Frappé mantequilla de maní', price: 280 },
      { id: 'frappe-mixto', name: 'Frappé mixto', price: 280 },
    ],
  },
];

export const allProducts = menu.flatMap((c) => c.products.map((p) => ({ ...p, categoryId: c.id })));

export function findProduct(id: string) {
  return allProducts.find((p) => p.id === id);
}

export function categoryOf(productId: string) {
  return menu.find((c) => c.products.some((p) => p.id === productId));
}
