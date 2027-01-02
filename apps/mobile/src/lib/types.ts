export type Size = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL' | 'FREE';
export type Role = 'CUSTOMER' | 'STAFF' | 'OWNER';

export interface Category {
  id: string;
  name: string;
  slug: string;
  _count?: { products: number };
}

export interface ProductImage {
  id: string;
  url: string;
  position: number;
}

export interface ProductStock {
  id: string;
  size: Size;
  quantity: number;
}

export interface Product {
  id: string;
  code: string;
  name: string;
  description: string | null;
  price: number;
  previousPrice: number | null;
  color: string | null;
  isActive: boolean;
  createdAt: string;
  category: Category;
  images: ProductImage[];
  stock: ProductStock[];
}

// What we send to the API to add a dress
export interface NewProduct {
  code: string;
  name: string;
  price: number;
  color?: string;
  description?: string;
  categoryId: string;
  stock: { size: Size; quantity: number }[];
  imageUrls: string[];
}

export interface ProductList {
  items: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface User {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  role: Role;
  language: string;
}
