import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { api } from './api';
import type { Category, NewProduct, Product, ProductList } from './types';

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

// New Arrivals list, page by page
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

// One dress (used in 9.5)
export function useProduct(id: string) {
  return useQuery({
    queryKey: ['product', id],
    queryFn: () => api<Product>(`/products/${encodeURIComponent(id)}`),
  });
}

// Staff: add a dress, then refresh the lists so it shows up straight away
export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (product: NewProduct) =>
      api<Product>('/products', {
        method: 'POST',
        body: JSON.stringify(product),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['products'] });
      void queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
}
