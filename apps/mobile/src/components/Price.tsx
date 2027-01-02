import { StyleSheet, Text, View } from 'react-native';
import { discountPercent, formatPrice } from '../lib/format';
import { colors, fonts } from '../lib/theme';

type PriceProps = {
  price: number;
  previousPrice: number | null;
  large?: boolean;
};

export function Price({ price, previousPrice, large }: PriceProps) {
  const dropped = discountPercent(price, previousPrice) !== null;

  return (
    <View style={styles.row}>
      <Text style={[styles.price, large && styles.priceLarge]}>
        {formatPrice(price)}
      </Text>
      {dropped && previousPrice ? (
        <Text
          accessibilityLabel={`Was ${formatPrice(previousPrice)}`}
          style={[styles.old, large && styles.oldLarge]}
        >
          {formatPrice(previousPrice)}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 8 },
  price: { fontFamily: fonts.bold, fontSize: 17, color: colors.plum },
  priceLarge: { fontSize: 28 },
  old: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.muted,
    textDecorationLine: 'line-through',
  },
  oldLarge: { fontSize: 17 },
});
