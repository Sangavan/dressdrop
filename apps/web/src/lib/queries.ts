import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import type { Category, Product, ProductList } from '../types';
import { api } from './api';

const PAGE_SIZE = 12;

// All categories (they rarely change, so remember them for 5 minutes)
export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: () => api<Category[]>('/categories'),
    staleTime: 5 * 60 * 1000,
  });
}

type ProductFilters = {
  category: string;
  search: string;
};

// New Arrivals list with "Load more" pages
export function useProducts(filters: ProductFilters) {
  return useInfiniteQuery({
    queryKey: ['products', filters],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => {
      const params = new URLSearchParams({
        page: String(pageParam),
        limit: String(PAGE_SIZE),
      });
      if (filters.category) params.set('category', filters.category);
      if (filters.search) params.set('search', filters.search);
      return api<ProductList>(`/products?${params.toString()}`);
    },
    getNextPageParam: (lastPage) =>
      lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
  });
}

// One dress
export function useProduct(id: string) {
  return useQuery({
    queryKey: ['product', id],
    queryFn: () => api<Product>(`/products/${encodeURIComponent(id)}`),
  });
}
