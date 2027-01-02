import { router } from 'expo-router';
import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { Footer } from '../components/Footer';
import { Icon } from '../components/Icon';
import { Message } from '../components/Message';
import { PhotoTile } from '../components/PhotoTile';
import { ProductCard } from '../components/ProductCard';
import { TempleBorder } from '../components/TempleBorder';
import { Woven } from '../components/Woven';
import { formatPrice } from '../lib/format';
import { IMAGE_SIZES } from '../lib/image';
import { useCategories, useProducts } from '../lib/queries';
import { colors, fonts, radius } from '../lib/theme';
import type { Category, Product } from '../lib/types';

const PADDING = 16;
const GAP = 14;

function openDress(id: string) {
  router.push({ pathname: '/dresses/[id]', params: { id } });
}

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const listRef = useRef<FlatList<Product>>(null);
  const cardWidth = (width - PADDING * 2 - GAP) / 2;

  const [activeCategory, setActiveCategory] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const filtered = Boolean(activeCategory || search);

  const categoriesQuery = useCategories();
  const productsQuery = useProducts({ category: activeCategory, search });

  const categories = categoriesQuery.data ?? [];
  const products = productsQuery.data?.pages.flatMap((page) => page.items) ?? [];
  const total = productsQuery.data?.pages[0]?.total;

  const categoryName = categories.find((c) => c.slug === activeCategory)?.name;
  const heading = search
    ? `Results for “${search}”`
    : (categoryName ?? 'New arrivals');

  function clearSearch() {
    setSearchInput('');
    setSearch('');
  }

  // Used by the category tiles and the footer. '' = all dresses
  function showCategory(slug: string) {
    clearSearch();
    setActiveCategory(slug);
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
  }

  // ---------- Top part of the list ----------
  const header = (
    <View style={styles.header}>
      <View style={styles.searchBar}>
        <View style={styles.searchBox}>
          <TextInput
            value={searchInput}
            onChangeText={setSearchInput}
            onSubmitEditing={() => setSearch(searchInput.trim())}
            accessibilityLabel="Search dresses by name or code"
            placeholder="Search by name or code, like A102"
            placeholderTextColor={colors.muted}
            returnKeyType="search"
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={50}
            style={styles.searchInput}
          />
          {searchInput || search ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              hitSlop={12}
              onPress={clearSearch}
            >
              <Icon name="close" color={colors.muted} size={20} />
            </Pressable>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Search"
            onPress={() => {
              Keyboard.dismiss();
              setSearch(searchInput.trim());
            }}
            style={({ pressed }) => [
              styles.searchButton,
              pressed && styles.searchButtonPressed,
            ]}
          >
            <Icon name="search" size={22} />
          </Pressable>
        </View>
      </View>

      {!filtered ? (
        <>
          <Hero products={products} loading={productsQuery.isPending} />
          <CategoryTiles
            categories={categories}
            products={products}
            onSelect={showCategory}
          />
        </>
      ) : null}

      <View style={styles.headingRow}>
        <Text accessibilityRole="header" style={styles.heading}>
          {heading}
        </Text>
        {total !== undefined ? (
          <Text style={styles.count}>
            {total} {total === 1 ? 'dress' : 'dresses'}
          </Text>
        ) : null}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        style={styles.tabs}
        contentContainerStyle={styles.tabsContent}
      >
        <CategoryTab
          label="All"
          active={activeCategory === ''}
          onPress={() => setActiveCategory('')}
        />
        {categories.map((category) => (
          <CategoryTab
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
        <View
          accessible
          accessibilityLabel="Loading dresses"
          style={styles.skeletons}
        >
          {[0, 1, 2, 3].map((index) => (
            <View key={index} style={{ width: cardWidth, gap: 8 }}>
              <View style={styles.skeletonPhoto} />
              <View style={[styles.skeletonLine, { width: '80%' }]} />
              <View style={[styles.skeletonLine, { width: '45%' }]} />
            </View>
          ))}
        </View>
      );
    }
    if (productsQuery.isError) {
      return (
        <Message
          title="We couldn't load the dresses"
          text="Check your internet connection. If the shop was quiet, it can take a minute to wake up."
          actionLabel="Try again"
          onAction={() => void productsQuery.refetch()}
        />
      );
    }
    if (!filtered) {
      return (
        <Message
          title="New dresses are on the way"
          text="Nothing is listed right now. Please check back soon."
        />
      );
    }
    return (
      <Message
        title="No dresses found"
        text="Try another category, or search for a shorter name or code."
        actionLabel="See all dresses"
        onAction={() => {
          clearSearch();
          setActiveCategory('');
        }}
      />
    );
  }

  // ---------- Bottom of the list ----------
  function renderFooter() {
    if (productsQuery.isFetchingNextPage) {
      return <ActivityIndicator style={styles.footer} color={colors.rose} />;
    }
    // Still loading, or more dresses to come → the footer waits for the real end
    if (productsQuery.isPending || productsQuery.hasNextPage) return undefined;
    return (
      <Footer
        categories={categories}
        onSelectCategory={showCategory}
      />
    );
  }

  return (
    <FlatList
      ref={listRef}
      data={products}
      keyExtractor={(item) => item.id}
      numColumns={2}
      renderItem={({ item }) => (
        <ProductCard
          product={item}
          width={cardWidth}
          onPress={() => openDress(item.id)}
        />
      )}
      columnWrapperStyle={styles.row}
      contentContainerStyle={styles.list}
      ListHeaderComponent={header}
      ListEmptyComponent={renderEmpty()}
      ListFooterComponent={renderFooter()}
      ListFooterComponentStyle={styles.listFooter}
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

// ---------- Hero: one big and two small dresses, those with a photo first ----------
function Hero({ products, loading }: { products: Product[]; loading: boolean }) {
  const [first, ...others] = [
    ...products.filter((p) => p.images.length > 0),
    ...products.filter((p) => p.images.length === 0),
  ].slice(0, 3);

  return (
    <Woven>
      <View style={styles.heroBody}>
        <Text accessibilityRole="header" style={styles.heroTitle}>
          See it here.{'\n'}Try it on in the shop.
        </Text>
        <Text style={styles.heroText}>
          Browse what just came in, check your size is in stock, then visit us to
          try it on.
        </Text>

        {loading ? (
          <View style={styles.collage}>
            <View style={[styles.collageBig, styles.collageLoading]} />
            <View style={styles.collageSide}>
              <View style={[styles.collageSmall, styles.collageLoading]} />
              <View style={[styles.collageSmall, styles.collageLoading]} />
            </View>
          </View>
        ) : first ? (
          <View style={styles.collage}>
            <PhotoTile
              title={first.name}
              note={formatPrice(first.price)}
              product={first}
              onPress={() => openDress(first.id)}
              style={styles.collageBig}
              photoWidth={IMAGE_SIZES.large}
            />
            {others.length > 0 ? (
              <View style={styles.collageSide}>
                {others.map((product) => (
                  <PhotoTile
                    key={product.id}
                    title={product.name}
                    note={formatPrice(product.price)}
                    product={product}
                    onPress={() => openDress(product.id)}
                    style={styles.collageSmall}
                  />
                ))}
              </View>
            ) : null}
          </View>
        ) : null}
      </View>
      <TempleBorder />
    </Woven>
  );
}

// ---------- Category tiles, each with the newest photo from that category ----------
type CategoryTilesProps = {
  categories: Category[];
  products: Product[];
  onSelect: (slug: string) => void;
};

function CategoryTiles({ categories, products, onSelect }: CategoryTilesProps) {
  if (categories.length < 2) return null;

  // Up to 4 fit as a 2×2 block. More than that → swipe sideways.
  const swipe = categories.length > 4;
  const tiles = categories.map((category) => {
    const own = products.filter((p) => p.category.id === category.id);
    return (
      <PhotoTile
        key={category.id}
        title={category.name}
        product={own.find((p) => p.images.length > 0) ?? own[0]}
        onPress={() => onSelect(category.slug)}
        style={swipe ? styles.tileSwipe : styles.tileBlock}
      />
    );
  });

  return (
    <View style={styles.categories}>
      <Text accessibilityRole="header" style={[styles.heading, styles.inset]}>
        Shop by category
      </Text>
      {swipe ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tilesSwipe}
        >
          {tiles}
        </ScrollView>
      ) : (
        <View style={styles.tilesBlock}>{tiles}</View>
      )}
    </View>
  );
}

type CategoryTabProps = {
  label: string;
  active: boolean;
  onPress: () => void;
};

function CategoryTab({ label, active, onPress }: CategoryTabProps) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[styles.tab, active && styles.tabActive]}
    >
      <Text style={[styles.tabText, active && styles.tabTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // Few dresses → the footer still sits at the bottom of the screen
  list: { flexGrow: 1 },
  listFooter: { marginTop: 'auto' },
  row: { gap: GAP, paddingHorizontal: PADDING, marginBottom: 24 },
  header: { marginBottom: 20 },

  searchBar: {
    backgroundColor: colors.white,
    paddingHorizontal: PADDING,
    paddingTop: 4,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 999,
    backgroundColor: colors.mist,
    paddingLeft: 18,
    paddingRight: 4,
  },
  searchButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 21,
    backgroundColor: colors.zari,
  },
  searchButtonPressed: { opacity: 0.7 },
  searchInput: {
    flex: 1,
    minWidth: 0,
    minHeight: 50,
    paddingVertical: 8,
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.ink,
  },

  heroBody: { paddingHorizontal: PADDING, paddingTop: 28, paddingBottom: 26 },
  heroTitle: {
    fontFamily: fonts.display,
    fontSize: 29,
    lineHeight: 35,
    color: colors.white,
  },
  heroText: {
    marginTop: 10,
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 24,
    color: 'rgba(255,255,255,0.8)',
  },
  collage: { flexDirection: 'row', gap: 10, height: 310, marginTop: 22 },
  collageBig: { flex: 1.4 },
  collageSide: { flex: 1, gap: 10 },
  collageSmall: { flex: 1 },
  collageLoading: { borderRadius: radius, backgroundColor: colors.plumSoft },

  inset: { paddingHorizontal: PADDING },
  categories: { paddingTop: 28, gap: 14 },
  tilesBlock: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingHorizontal: PADDING,
  },
  tileBlock: { height: 120, flexBasis: '40%', flexGrow: 1 },
  tilesSwipe: { gap: 12, paddingHorizontal: PADDING },
  tileSwipe: { width: 148, height: 148 },

  headingRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: PADDING,
    paddingTop: 26,
  },
  heading: {
    flexShrink: 1,
    fontFamily: fonts.display,
    fontSize: 26,
    lineHeight: 32,
    color: colors.plum,
  },
  count: { fontFamily: fonts.regular, fontSize: 15, color: colors.muted },

  tabs: { marginTop: 6, borderBottomWidth: 1, borderBottomColor: colors.line },
  tabsContent: { gap: 22, paddingHorizontal: PADDING },
  tab: {
    minHeight: 46,
    justifyContent: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  tabActive: { borderBottomColor: colors.rose },
  tabText: { fontFamily: fonts.semiBold, fontSize: 16, color: colors.muted },
  tabTextActive: { color: colors.plum },

  skeletons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: GAP,
    rowGap: 24,
    paddingHorizontal: PADDING,
  },
  skeletonPhoto: {
    aspectRatio: 3 / 4,
    borderRadius: radius,
    backgroundColor: colors.line,
  },
  skeletonLine: { height: 16, borderRadius: 4, backgroundColor: colors.line },

  footer: { marginVertical: 20 },
});
