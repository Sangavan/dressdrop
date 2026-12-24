import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { ProductCard } from '../components/ProductCard';
import { useCategories, useProducts } from '../lib/queries';

const PADDING = 16;
const GAP = 12;

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const cardWidth = (width - PADDING * 2 - GAP) / 2;

  const [activeCategory, setActiveCategory] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');

  const categoriesQuery = useCategories();
  const productsQuery = useProducts({ category: activeCategory, search });

  const categories = categoriesQuery.data ?? [];
  const products = productsQuery.data?.pages.flatMap((page) => page.items) ?? [];

  // ---------- Top part of the list ----------
  const header = (
    <View style={styles.header}>
      <Text style={styles.title}>New Arrivals ✨</Text>
      <Text style={styles.subtitle}>
        Fresh from our shop: reserve online, try it in store.
      </Text>

      <TextInput
        value={searchInput}
        onChangeText={setSearchInput}
        onSubmitEditing={() => setSearch(searchInput.trim())}
        placeholder="🔍 Search name or code (e.g. A102)"
        placeholderTextColor="#9ca3af"
        returnKeyType="search"
        autoCapitalize="none"
        style={styles.search}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
      >
        <Chip
          label="All"
          active={activeCategory === ''}
          onPress={() => setActiveCategory('')}
        />
        {categories.map((category) => (
          <Chip
            key={category.id}
            label={category.name}
            active={activeCategory === category.slug}
            onPress={() => setActiveCategory(category.slug)}
          />
        ))}
      </ScrollView>
    </View>
  );

  // ---------- Shown when the list is empty ----------
  function renderEmpty() {
    if (productsQuery.isPending) {
      return (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#e11d48" />
        </View>
      );
    }
    if (productsQuery.isError) {
      return (
        <View style={styles.center}>
          <Text style={styles.errorText}>❌ {productsQuery.error.message}</Text>
          <Pressable
            style={styles.retryButton}
            onPress={() => void productsQuery.refetch()}
          >
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      );
    }
    return (
      <View style={styles.center}>
        <Text style={styles.emptyText}>
          No dresses found 👗{'\n'}Try another category or search.
        </Text>
      </View>
    );
  }

  // ---------- Bottom of the list ----------
  function renderFooter() {
    if (productsQuery.isFetchingNextPage) {
      return <ActivityIndicator style={styles.footer} color="#e11d48" />;
    }
    if (!productsQuery.hasNextPage && products.length > 0) {
      return <Text style={styles.endText}>{"That's everything for now ✨"}</Text>;
    }
    return undefined;
  }

  return (
    <FlatList
      data={products}
      keyExtractor={(item) => item.id}
      numColumns={2}
      renderItem={({ item }) => (
        <ProductCard
          product={item}
          width={cardWidth}
          onPress={() =>
            router.push({ pathname: '/dresses/[id]', params: { id: item.id } })
          }
        />
      )}
      columnWrapperStyle={styles.row}
      contentContainerStyle={styles.list}
      ListHeaderComponent={header}
      ListEmptyComponent={renderEmpty()}
      ListFooterComponent={renderFooter()}
      onEndReached={() => {
        if (productsQuery.hasNextPage && !productsQuery.isFetchingNextPage) {
          void productsQuery.fetchNextPage();
        }
      }}
      onEndReachedThreshold={0.5}
      refreshing={productsQuery.isRefetching && !productsQuery.isFetchingNextPage}
      onRefresh={() => void productsQuery.refetch()}
      keyboardShouldPersistTaps="handled"
    />
  );
}

type ChipProps = {
  label: string;
  active: boolean;
  onPress: () => void;
};

function Chip({ label, active, onPress }: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, active && styles.chipActive]}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  list: { padding: PADDING, gap: GAP },
  row: { gap: GAP },
  header: { gap: 12, marginBottom: 4 },
  title: { fontSize: 26, fontWeight: '700', color: '#1f2937' },
  subtitle: { fontSize: 14, color: '#6b7280' },
  search: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: '#1f2937',
  },
  chips: { gap: 8, paddingVertical: 2 },
  chip: {
    backgroundColor: '#ffffff',
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  chipActive: { backgroundColor: '#e11d48' },
  chipText: { fontSize: 14, fontWeight: '500', color: '#374151' },
  chipTextActive: { color: '#ffffff' },
  center: { alignItems: 'center', paddingVertical: 48, gap: 12 },
  errorText: { color: '#b91c1c', textAlign: 'center' },
  retryButton: {
    backgroundColor: '#e11d48',
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  retryText: { color: '#ffffff', fontWeight: '600' },
  emptyText: { color: '#6b7280', textAlign: 'center', lineHeight: 22 },
  footer: { marginVertical: 16 },
  endText: { textAlign: 'center', color: '#9ca3af', marginVertical: 16 },
});
