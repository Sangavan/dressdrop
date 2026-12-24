import { Image } from 'expo-image';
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
import { ApiError } from '../../lib/api';
import { discountPercent, formatPrice } from '../../lib/format';
import { useProduct } from '../../lib/queries';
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
        <Stack.Screen options={{ title: 'Loading…' }} />
        <ActivityIndicator size="large" color="#e11d48" />
      </View>
    );
  }

  // ---------- Not found (deleted or wrong link) ----------
  if (error instanceof ApiError && error.status === 404) {
    return (
      <View style={styles.center}>
        <Stack.Screen options={{ title: 'Not available' }} />
        <Text style={styles.bigEmoji}>🙈</Text>
        <Text style={styles.centerTitle}>This dress is no longer available</Text>
        <Text style={styles.centerText}>
          It may have been sold or removed from the shop.
        </Text>
        <Pressable style={styles.primaryButton} onPress={() => router.back()}>
          <Text style={styles.primaryButtonText}>Back to New Arrivals</Text>
        </Pressable>
      </View>
    );
  }

  // ---------- Other errors ----------
  if (error || !product) {
    return (
      <View style={styles.center}>
        <Stack.Screen options={{ title: 'Error' }} />
        <Text style={styles.errorText}>
          ❌ {error?.message ?? 'Something went wrong'}
        </Text>
        <Pressable style={styles.primaryButton} onPress={() => void refetch()}>
          <Text style={styles.primaryButtonText}>Try again</Text>
        </Pressable>
      </View>
    );
  }

  // ---------- The dress ----------
  const discount = discountPercent(product.price, product.previousPrice);
  const soldOut = product.stock.every((s) => s.quantity === 0);
  const selectedStock = product.stock.find((s) => s.size === selectedSize);
  const photoHeight = (width * 4) / 3;

  return (
    <View style={styles.screen}>
      <Stack.Screen
        options={{
          title: product.name,
          headerRight: () => (
            <Pressable onPress={() => void shareDress(product)} hitSlop={12}>
              <Text style={styles.shareIcon}>📤</Text>
            </Pressable>
          ),
        }}
      />

      <ScrollView contentContainerStyle={{ paddingBottom: 140 + insets.bottom }}>
        {/* ---------- Photo gallery (swipe) ---------- */}
        {product.images.length > 0 ? (
          <View>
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
                <Image
                  source={{ uri: item.url }}
                  style={[
                    { width, height: photoHeight },
                    soldOut && styles.soldOutImage,
                  ]}
                  contentFit="cover"
                  transition={200}
                />
              )}
            />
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
        ) : (
          <View style={[styles.noImage, { height: photoHeight }]}>
            <Text style={styles.bigEmoji}>📷</Text>
          </View>
        )}

        {/* ---------- Details ---------- */}
        <View style={styles.details}>
          <Text style={styles.meta}>
            {product.category.name} · {product.code}
          </Text>
          <Text style={styles.name}>{product.name}</Text>

          <View style={styles.priceRow}>
            <Text style={styles.price}>{formatPrice(product.price)}</Text>
            {discount && product.previousPrice ? (
              <>
                <Text style={styles.oldPrice}>
                  {formatPrice(product.previousPrice)}
                </Text>
                <Text style={styles.saleBadge}>-{discount}%</Text>
              </>
            ) : null}
          </View>

          {product.color ? (
            <Text style={styles.text}>
              <Text style={styles.bold}>Colour: </Text>
              {product.color}
            </Text>
          ) : null}

          {/* Sizes */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {soldOut ? 'Sold out in all sizes 😢' : 'Choose your size:'}
            </Text>
            <View style={styles.sizes}>
              {product.stock.map((s) => {
                const unavailable = s.quantity === 0;
                const selected = selectedSize === s.size;
                return (
                  <Pressable
                    key={s.id}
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
                      {s.size}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {selectedStock && selectedStock.quantity <= 2 ? (
              <Text style={styles.lowStock}>
                ⚠️ Only {selectedStock.quantity} left in this size!
              </Text>
            ) : null}
          </View>

          {product.description ? (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>About this dress</Text>
              <Text style={styles.text}>{product.description}</Text>
            </View>
          ) : null}
        </View>
      </ScrollView>

      {/* ---------- Reserve bar (always at the bottom) ---------- */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 12 }]}>
        {notice ? <Text style={styles.notice}>{notice}</Text> : null}
        <Pressable
          disabled={!selectedSize}
          onPress={() =>
            setNotice('Reserve & Try is coming soon. We are building it next! 🛍️')
          }
          style={[styles.primaryButton, !selectedSize && styles.buttonDisabled]}
        >
          <Text style={styles.primaryButtonText}>
            {selectedSize
              ? `Reserve size ${selectedSize} & try in shop`
              : 'Choose a size to reserve'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

// Opens the phone's share menu (WhatsApp, Viber, SMS…)
async function shareDress(product: Product) {
  await Share.share({
    message:
      `👗 ${product.name} (${product.code})\n` +
      `${formatPrice(product.price)} at DressDrop\n` +
      `Ask for code ${product.code} in the shop!`,
  });
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  bigEmoji: { fontSize: 48 },
  centerTitle: { fontSize: 20, fontWeight: '600', color: '#1f2937', textAlign: 'center' },
  centerText: { color: '#6b7280', textAlign: 'center' },
  errorText: { color: '#b91c1c', textAlign: 'center' },
  shareIcon: { fontSize: 22 },
  soldOutImage: { opacity: 0.4 },
  noImage: { backgroundColor: '#f3f4f6', alignItems: 'center', justifyContent: 'center' },
  dots: {
    position: 'absolute',
    bottom: 12,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
  dotActive: { backgroundColor: '#e11d48', width: 20 },
  details: { padding: 16, gap: 12 },
  meta: { fontSize: 12, color: '#9ca3af', textTransform: 'uppercase' },
  name: { fontSize: 26, fontWeight: '700', color: '#1f2937' },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  price: { fontSize: 26, fontWeight: '700', color: '#e11d48' },
  oldPrice: { fontSize: 16, color: '#9ca3af', textDecorationLine: 'line-through' },
  saleBadge: {
    overflow: 'hidden',
    backgroundColor: '#f59e0b',
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 12,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  text: { fontSize: 15, color: '#374151', lineHeight: 22 },
  bold: { fontWeight: '600' },
  section: { gap: 8 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#374151' },
  sizes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  sizeButton: {
    minWidth: 52,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  sizeSelected: { backgroundColor: '#e11d48', borderColor: '#e11d48' },
  sizeUnavailable: { backgroundColor: '#f9fafb', borderColor: '#e5e7eb' },
  sizeText: { fontSize: 15, fontWeight: '600', color: '#374151' },
  sizeTextSelected: { color: '#ffffff' },
  sizeTextUnavailable: { color: '#d1d5db', textDecorationLine: 'line-through' },
  lowStock: { color: '#d97706', fontWeight: '600' },
  card: { backgroundColor: '#ffffff', borderRadius: 16, padding: 16, gap: 6 },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  notice: { textAlign: 'center', color: '#4b5563', fontSize: 13 },
  primaryButton: {
    backgroundColor: '#e11d48',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  buttonDisabled: { backgroundColor: '#d1d5db' },
  primaryButtonText: { color: '#ffffff', fontSize: 16, fontWeight: '700' },
});
