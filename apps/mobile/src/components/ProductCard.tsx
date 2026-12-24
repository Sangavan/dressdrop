import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { discountPercent, formatPrice, isNew } from '../lib/format';
import type { Product } from '../lib/types';

type ProductCardProps = {
  product: Product;
  width: number;
  onPress?: () => void;
};

export function ProductCard({ product, width, onPress }: ProductCardProps) {
  const image = product.images[0]?.url;
  const sizesInStock = product.stock.filter((s) => s.quantity > 0);
  const soldOut = sizesInStock.length === 0;
  const discount = discountPercent(product.price, product.previousPrice);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, { width }, pressed && styles.pressed]}
    >
      {/* Photo + badges */}
      <View style={styles.imageBox}>
        {image ? (
          <Image
            source={{ uri: image }}
            style={[styles.image, soldOut && styles.soldOutImage]}
            contentFit="cover"
            transition={200}
          />
        ) : (
          <View style={styles.noImage}>
            <Text style={styles.noImageText}>📷</Text>
          </View>
        )}

        <View style={styles.badges}>
          {isNew(product.createdAt) ? (
            <Text style={[styles.badge, styles.newBadge]}>NEW</Text>
          ) : null}
          {discount ? (
            <Text style={[styles.badge, styles.saleBadge]}>-{discount}%</Text>
          ) : null}
        </View>

        {soldOut ? (
          <View style={styles.soldOutBar}>
            <Text style={styles.soldOutText}>Sold out</Text>
          </View>
        ) : null}
      </View>

      {/* Details */}
      <View style={styles.details}>
        <Text style={styles.meta} numberOfLines={1}>
          {product.category.name} · {product.code}
        </Text>
        <Text style={styles.name} numberOfLines={1}>
          {product.name}
        </Text>

        <View style={styles.priceRow}>
          <Text style={styles.price}>{formatPrice(product.price)}</Text>
          {discount && product.previousPrice ? (
            <Text style={styles.oldPrice}>
              {formatPrice(product.previousPrice)}
            </Text>
          ) : null}
        </View>

        {!soldOut ? (
          <View style={styles.sizes}>
            {sizesInStock.map((s) => (
              <Text key={s.id} style={styles.size}>
                {s.size}
              </Text>
            ))}
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 2, // Android shadow
    shadowColor: '#000', // iPhone shadow
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  imageBox: { aspectRatio: 3 / 4, backgroundColor: '#f3f4f6' },
  image: { width: '100%', height: '100%' },
  soldOutImage: { opacity: 0.4 },
  noImage: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  noImageText: { fontSize: 32 },
  badges: { position: 'absolute', top: 8, left: 8, gap: 4 },
  badge: {
    alignSelf: 'flex-start',
    overflow: 'hidden',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
    fontSize: 11,
    fontWeight: '700',
    color: '#ffffff',
  },
  newBadge: { backgroundColor: '#e11d48' },
  saleBadge: { backgroundColor: '#f59e0b' },
  soldOutBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingVertical: 4,
  },
  soldOutText: { color: '#ffffff', textAlign: 'center', fontWeight: '600' },
  details: { padding: 10, gap: 4 },
  meta: { fontSize: 10, color: '#9ca3af', textTransform: 'uppercase' },
  name: { fontSize: 14, fontWeight: '500', color: '#1f2937' },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  price: { fontSize: 16, fontWeight: '700', color: '#e11d48' },
  oldPrice: {
    fontSize: 12,
    color: '#9ca3af',
    textDecorationLine: 'line-through',
  },
  sizes: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  size: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 4,
    paddingHorizontal: 5,
    fontSize: 11,
    color: '#4b5563',
  },
});
