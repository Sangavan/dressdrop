import { Pressable, StyleSheet, Text, View } from 'react-native';
import { discountPercent, isNew } from '../lib/format';
import { colors, fonts, radius } from '../lib/theme';
import type { Product } from '../lib/types';
import { DressImage } from './DressImage';
import { Price } from './Price';

type ProductCardProps = {
  product: Product;
  width: number;
  onPress?: () => void;
};

export function ProductCard({ product, width, onPress }: ProductCardProps) {
  const sizesInStock = product.stock.filter((s) => s.quantity > 0);
  const soldOut = sizesInStock.length === 0;
  const discount = discountPercent(product.price, product.previousPrice);
  const sizes = sizesInStock
    .map((s) => (s.size === 'FREE' ? 'Free size' : s.size))
    .join(', ');

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [{ width }, pressed && styles.pressed]}
    >
      {/* Photo + badges */}
      <View style={styles.imageBox}>
        <DressImage
          url={product.images[0]?.url}
          name={product.name}
          color={product.color}
          faded={soldOut}
        />
        <View style={styles.badges}>
          {soldOut ? (
            <Text style={[styles.badge, styles.soldOutBadge]}>Sold out</Text>
          ) : (
            <>
              {discount ? (
                <Text style={[styles.badge, styles.saleBadge]}>{discount}% off</Text>
              ) : null}
              {isNew(product.createdAt) ? (
                <Text style={[styles.badge, styles.newBadge]}>New</Text>
              ) : null}
            </>
          )}
        </View>
      </View>

      {/* Details */}
      <View style={styles.details}>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        <Price price={product.price} previousPrice={product.previousPrice} />
        <Text style={styles.meta} numberOfLines={1}>
          {soldOut ? product.code : `${product.code} · ${sizes}`}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.8 },
  imageBox: {
    aspectRatio: 3 / 4,
    overflow: 'hidden',
    borderRadius: radius,
    backgroundColor: colors.line,
  },
  badges: { position: 'absolute', top: 10, left: 0, gap: 4, alignItems: 'flex-start' },
  badge: {
    overflow: 'hidden',
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
    paddingHorizontal: 9,
    paddingVertical: 2,
    fontFamily: fonts.bold,
    fontSize: 13,
  },
  newBadge: { backgroundColor: colors.rose, color: colors.white },
  saleBadge: { backgroundColor: colors.zari, color: colors.plum },
  soldOutBadge: { backgroundColor: colors.white, color: colors.plum },
  details: { paddingTop: 10, gap: 2 },
  name: { fontFamily: fonts.semiBold, fontSize: 16, lineHeight: 21, color: colors.plum },
  meta: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted },
});
