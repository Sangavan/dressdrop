import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../../components/Button';
import { DressImage } from '../../components/DressImage';
import { Icon } from '../../components/Icon';
import { Message } from '../../components/Message';
import { Price } from '../../components/Price';
import { ProductCard } from '../../components/ProductCard';
import { TempleBorder } from '../../components/TempleBorder';
import { Woven } from '../../components/Woven';
import { ApiError } from '../../lib/api';
import { discountPercent, formatPrice } from '../../lib/format';
import { IMAGE_SIZES } from '../../lib/image';
import { useProduct, useProducts } from '../../lib/queries';
import { colors, fonts, radius } from '../../lib/theme';
import type { Product, Size } from '../../lib/types';

export default function DressScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const { data: product, isPending, error, refetch } = useProduct(String(id));

  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState<Size | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // ---------- Loading ----------
  if (isPending) {
    return (
      <View style={styles.center}>
        <Stack.Screen options={{ title: '' }} />
        <ActivityIndicator
          size="large"
          color={colors.rose}
          accessibilityLabel="Loading dress"
        />
      </View>
    );
  }

  // ---------- Not found (deleted or wrong link) ----------
  if (error instanceof ApiError && error.status === 404) {
    return (
      <View style={styles.center}>
        <Stack.Screen options={{ title: '' }} />
        <Message
          title="This dress is no longer available"
          text="It may have been sold or removed from the shop."
          actionLabel="See new arrivals"
          onAction={() => router.dismissTo('/')}
        />
      </View>
    );
  }

  // ---------- Other errors ----------
  if (!product) {
    return (
      <View style={styles.center}>
        <Stack.Screen options={{ title: '' }} />
        <Message
          title="We couldn't load this dress"
          text="Check your internet connection, then try again."
          actionLabel="Try again"
          onAction={() => void refetch()}
        />
      </View>
    );
  }

  // ---------- The dress ----------
  const discount = discountPercent(product.price, product.previousPrice);
  const soldOut = isSoldOut(product);
  const selectedStock = product.stock.find((s) => s.size === selectedSize);
  const photoSize = { width, height: (width * 5) / 4 };

  return (
    <View style={styles.screen}>
      <Stack.Screen
        options={{
          title: product.category.name,
          headerRight: () => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Share this dress"
              onPress={() => void shareDress(product)}
              hitSlop={12}
            >
              <Icon name="share" />
            </Pressable>
          ),
        }}
      />

      <ScrollView style={styles.screen}>
        {/* ---------- Photo gallery (swipe) ---------- */}
        <View style={styles.gallery}>
          {product.images.length > 0 ? (
            <FlatList
              data={product.images}
              keyExtractor={(image) => image.id}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={(event) =>
                setActiveImage(
                  Math.round(event.nativeEvent.contentOffset.x / width),
                )
              }
              renderItem={({ item }) => (
                <View style={photoSize}>
                  <DressImage
                    url={item.url}
                    width={IMAGE_SIZES.large}
                    name={product.name}
                    color={product.color}
                    faded={soldOut}
                  />
                </View>
              )}
            />
          ) : (
            <View style={photoSize}>
              <DressImage
                url={undefined}
                name={product.name}
                color={product.color}
                faded={soldOut}
              />
            </View>
          )}

          {discount && !soldOut ? (
            <Text style={styles.saleBadge}>{discount}% off</Text>
          ) : null}

          {product.images.length > 1 ? (
            <View style={styles.dots}>
              {product.images.map((image, index) => (
                <View
                  key={image.id}
                  style={[styles.dot, index === activeImage && styles.dotActive]}
                />
              ))}
            </View>
          ) : null}
        </View>

        {/* ---------- Details ---------- */}
        <View style={styles.details}>
          <View style={styles.titleBlock}>
            <Text accessibilityRole="header" style={styles.name}>
              {product.name}
            </Text>
            <Price
              price={product.price}
              previousPrice={product.previousPrice}
              large
            />
          </View>

          <View style={styles.facts}>
            <Fact label="Shop code" value={product.code} />
            {product.color ? <Fact label="Colour" value={product.color} /> : null}
          </View>

          {/* Sizes */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {soldOut ? 'Sold out in all sizes' : 'Choose your size'}
            </Text>
            <View style={styles.sizes}>
              {product.stock.map((s) => {
                const unavailable = s.quantity === 0;
                const selected = selectedSize === s.size;
                return (
                  <Pressable
                    key={s.id}
                    accessibilityRole="button"
                    accessibilityLabel={`${sizeName(s.size)}${unavailable ? ', sold out' : ''}`}
                    accessibilityState={{ selected, disabled: unavailable }}
                    disabled={unavailable}
                    onPress={() => {
                      setSelectedSize(s.size);
                      setNotice(null);
                    }}
                    style={[
                      styles.sizeButton,
                      selected && styles.sizeSelected,
                      unavailable && styles.sizeUnavailable,
                    ]}
                  >
                    <Text
                      style={[
                        styles.sizeText,
                        selected && styles.sizeTextSelected,
                        unavailable && styles.sizeTextUnavailable,
                      ]}
                    >
                      {sizeName(s.size)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {selectedStock && selectedStock.quantity <= 2 ? (
              <Text style={styles.lowStock}>
                Only {selectedStock.quantity} left in this size
              </Text>
            ) : null}
          </View>

          {product.description ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>About this dress</Text>
              <Text style={styles.text}>{product.description}</Text>
            </View>
          ) : null}

          {soldOut ? null : <TryItOn code={product.code} />}
        </View>

        <MoreDresses product={product} />
      </ScrollView>

      {/* ---------- Reserve bar (always at the bottom) ---------- */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 12 }]}>
        {notice ? (
          <Text accessibilityLiveRegion="polite" style={styles.notice}>
            {notice}
          </Text>
        ) : null}
        <Button
          disabled={!selectedSize}
          onPress={() =>
            setNotice(
              `Online reserving is coming soon. For now, visit the shop and ask for code ${product.code}.`,
            )
          }
          label={
            soldOut
              ? 'Sold out'
              : selectedSize
                ? `Reserve ${selectedSize === 'FREE' ? 'free size' : `size ${selectedSize}`}`
                : 'Choose a size to reserve'
          }
        />
      </View>
    </View>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <Text style={styles.factLabel}>{label}</Text>
      <Text style={styles.factValue}>{value}</Text>
    </View>
  );
}

// How a customer gets from this screen to the fitting room
function TryItOn({ code }: { code: string }) {
  return (
    <Woven style={styles.tryCard}>
      <View style={styles.tryBody}>
        <Text style={styles.tryTitle}>Try it on in the shop</Text>
        <Text style={styles.tryText}>
          Visit us and ask our staff for this code, so they can find the dress for
          you.
        </Text>
        <Text style={styles.tryCode}>{code}</Text>
      </View>
      <TempleBorder />
    </Woven>
  );
}

// Same category first, then the newest from the rest of the shop to fill the row.
// Sold-out dresses go last.
function MoreDresses({ product }: { product: Product }) {
  const sameCategory = useProducts({ category: product.category.slug, search: '' });
  const newest = useProducts({ category: '', search: '' });

  const related = sameCategory.data?.pages[0]?.items ?? [];
  const relatedIds = new Set(related.map((item) => item.id));
  const others = [
    ...related,
    ...(newest.data?.pages[0]?.items ?? []).filter(
      (item) => !relatedIds.has(item.id),
    ),
  ]
    .filter((item) => item.id !== product.id)
    .sort((a, b) => Number(isSoldOut(a)) - Number(isSoldOut(b)))
    .slice(0, 6);

  if (sameCategory.isPending || newest.isPending || others.length === 0) return null;

  return (
    <View style={styles.more}>
      <Text accessibilityRole="header" style={styles.moreTitle}>
        You may also like
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.moreRow}
      >
        {others.map((item) => (
          <ProductCard
            key={item.id}
            product={item}
            width={150}
            onPress={() =>
              router.push({ pathname: '/dresses/[id]', params: { id: item.id } })
            }
          />
        ))}
      </ScrollView>
    </View>
  );
}

function isSoldOut(product: Product): boolean {
  return product.stock.every((s) => s.quantity === 0);
}

function sizeName(size: Size): string {
  return size === 'FREE' ? 'Free size' : size;
}

// Opens the phone's share menu (WhatsApp, Viber, SMS…)
async function shareDress(product: Product) {
  await Share.share({
    message:
      `${product.name} (${product.code})\n` +
      `${formatPrice(product.price)} at DressDrop\n` +
      `Ask for code ${product.code} in the shop!`,
  });
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  center: { flex: 1, justifyContent: 'center' },
  gallery: { backgroundColor: colors.line },
  saleBadge: {
    position: 'absolute',
    left: 0,
    top: 16,
    overflow: 'hidden',
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
    backgroundColor: colors.zari,
    color: colors.plum,
    fontFamily: fonts.bold,
    fontSize: 15,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  dots: {
    position: 'absolute',
    bottom: 14,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(52,16,43,0.55)',
    padding: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
  dotActive: { backgroundColor: colors.zari, width: 20 },

  details: { paddingHorizontal: 16, paddingTop: 22, paddingBottom: 28, gap: 24 },
  titleBlock: { gap: 8 },
  name: {
    fontFamily: fonts.display,
    fontSize: 30,
    lineHeight: 36,
    color: colors.plum,
  },
  facts: {
    gap: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.line,
    paddingVertical: 14,
  },
  fact: { flexDirection: 'row' },
  factLabel: {
    width: 100,
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.muted,
  },
  factValue: {
    flex: 1,
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: colors.plum,
  },
  section: { gap: 10 },
  sectionTitle: { fontFamily: fonts.semiBold, fontSize: 18, color: colors.plum },
  text: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 25, color: colors.ink },
  sizes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  sizeButton: {
    minWidth: 56,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius,
    backgroundColor: colors.white,
    paddingHorizontal: 16,
  },
  sizeSelected: { backgroundColor: colors.plum, borderColor: colors.plum },
  sizeUnavailable: { backgroundColor: 'transparent', opacity: 0.6 },
  sizeText: { fontFamily: fonts.semiBold, fontSize: 16, color: colors.plum },
  sizeTextSelected: { color: colors.white },
  sizeTextUnavailable: { color: colors.muted, textDecorationLine: 'line-through' },
  lowStock: { fontFamily: fonts.semiBold, fontSize: 16, color: colors.roseDark },

  tryCard: { borderRadius: radius },
  tryBody: { padding: 20, gap: 6 },
  tryTitle: { fontFamily: fonts.bold, fontSize: 18, color: colors.zari },
  tryText: {
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 24,
    color: 'rgba(255,255,255,0.9)',
  },
  tryCode: {
    marginTop: 6,
    fontFamily: fonts.display,
    fontSize: 32,
    lineHeight: 40,
    color: colors.white,
  },

  more: { paddingBottom: 32, gap: 16 },
  moreTitle: {
    paddingHorizontal: 16,
    fontFamily: fonts.display,
    fontSize: 22,
    lineHeight: 28,
    color: colors.plum,
  },
  moreRow: { gap: 14, paddingHorizontal: 16 },

  bottomBar: {
    backgroundColor: colors.white,
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  notice: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: colors.ink },
});
