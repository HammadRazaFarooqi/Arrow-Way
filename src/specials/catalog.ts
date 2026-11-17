import catalogData from './catalog-data.json' with { type: 'json' };

export type Category =
  | 'Fruits'
  | 'Vegetables'
  | 'Insects'
  | 'Animals'
  | 'Everyday objects'
  | 'Trees and plants'
  | 'Food and treats'
  | 'Transport';

export const categoryTargets: Record<Category, number> = {
  Fruits: 12,
  Vegetables: 10,
  Insects: 10,
  Animals: 22,
  'Everyday objects': 20,
  'Trees and plants': 11,
  'Food and treats': 9,
  Transport: 6,
};

export type Region = { name: string; cells: number[] };
export type MaskEntry = {
  id: string;
  number: number;
  name: string;
  category: Category;
  maskVersion: number;
  size: number;
  mask: string[];
  regions: Region[];
};

export function sourceCatalog(): MaskEntry[] {
  return catalogData as MaskEntry[];
}
