import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';

import macetaAuraImg from '../assets/images/maceta-aura.jpg';
import lamparaBrumaImg from '../assets/images/lampara-bruma.jpg';
import organizadorGridImg from '../assets/images/organizador-grid.jpg';
import soporteCarbonImg from '../assets/images/soporte-carbon.jpg';
import floreroEspiralImg from '../assets/images/florero-espiral.jpg';
import bandejaValleImg from '../assets/images/bandeja-valle.jpg';

export type ProductCategory = 'todos' | 'hogar' | 'iluminacion' | 'escritorio';

export interface Product {
  id: string;
  name: string;
  category: Exclude<ProductCategory, 'todos'>;
  spec: string;
  price: number;
  description: string;
  image: ImageMetadata;
  alt: string;
}

export interface SerializedProduct {
  id: string;
  name: string;
  category: Exclude<ProductCategory, 'todos'>;
  spec: string;
  price: number;
  description: string;
  image: {
    src: string;
    width: number;
    height: number;
  };
  alt: string;
}

export interface CartItem {
  productId: string;
  qty: number;
}

export const PRODUCTS: Product[] = [
  {
    id: 'maceta-aura',
    name: 'Maceta Geodésica Aura',
    category: 'hogar',
    spec: 'PLA Mate · 18 cm',
    price: 18500,
    description: 'Diseño facetado con drenaje oculto integrado para suculentas e interiores.',
    image: macetaAuraImg,
    alt: 'Maceta Geodésica Aura impresa en 3D en PLA mate',
  },
  {
    id: 'lampara-bruma',
    name: 'Lámpara Ondulada Bruma',
    category: 'iluminacion',
    spec: 'PLA Translúcido · LED',
    price: 34900,
    description: 'Pantalla paramétrica impresa en una sola pieza continua con luz cálida difusa.',
    image: lamparaBrumaImg,
    alt: 'Lámpara Ondulada Bruma impresa en 3D con luz cálida',
  },
  {
    id: 'organizador-grid',
    name: 'Organizador Modular Grid',
    category: 'escritorio',
    spec: 'PETG Grafito · 5 módulos',
    price: 21000,
    description: 'Bandeja de escritorio con compartimentos para herramientas, cables y papelería.',
    image: organizadorGridImg,
    alt: 'Organizador Modular Grid de escritorio en PETG grafito',
  },
  {
    id: 'soporte-carbon',
    name: 'Soporte Audífonos Carbon',
    category: 'escritorio',
    spec: 'PLA-CF · Fibra de carbono',
    price: 16800,
    description: 'Brazo en voladizo de alta rigidez con base antideslizante para estudio.',
    image: soporteCarbonImg,
    alt: 'Soporte de audífonos impreso en 3D con fibra de carbono',
  },
  {
    id: 'florero-espiral',
    name: 'Florero Espiral Terracota',
    category: 'hogar',
    spec: 'PLA Arena · 24 cm',
    price: 22400,
    description: 'Silueta helicoidal de doble pared apta para flores secas o arreglos frescos.',
    image: floreroEspiralImg,
    alt: 'Florero Espiral Terracota impreso en 3D en tono arena',
  },
  {
    id: 'bandeja-valle',
    name: 'Bandeja Topográfica Valle',
    category: 'escritorio',
    spec: 'PLA Pizarra · 20×12 cm',
    price: 14500,
    description: 'Vaciabolsillos con relieve de curvas de nivel para llaves, reloj y accesorios.',
    image: bandejaValleImg,
    alt: 'Bandeja Topográfica Valle impresa en 3D en color pizarra',
  },
];

export async function getSerializedProducts(): Promise<SerializedProduct[]> {
  return Promise.all(
    PRODUCTS.map(async (product) => {
      const optimized = await getImage({
        src: product.image,
        width: 640,
        height: 480,
        format: 'webp',
        quality: 82,
      });

      return {
        id: product.id,
        name: product.name,
        category: product.category,
        spec: product.spec,
        price: product.price,
        description: product.description,
        image: {
          src: optimized.src,
          width: 640,
          height: 480,
        },
        alt: product.alt,
      };
    })
  );
}
