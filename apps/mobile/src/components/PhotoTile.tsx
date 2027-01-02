import { Image } from 'expo-image';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { colors, fonts, radius } from '../lib/theme';
import type { Product } from '../lib/types';
import { DressImage } from './DressImage';

type PhotoTileProps = {
  title: string;
  note?: string;
  product?: Product;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  photoWidth?: number;
};

// A photo you can tap, with its name written over the bottom
export function PhotoTile({
  title,
  note,
  product,
  onPress,
  style,
  photoWidth,
}: PhotoTileProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={note ? `${title}, ${note}` : title}
      onPress={onPress}
      style={({ pressed }) => [styles.tile, style, pressed && styles.pressed]}
    >
      <View style={styles.fill}>
        <DressImage
          url={product?.images[0]?.url}
          name={title}
          color={product?.color}
          width={photoWidth}
        />
      </View>
      <Image
        source={require('../../assets/images/photo-shade.png')}
        style={styles.shade}
        contentFit="fill"
      />
      <View style={styles.label}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
        {note ? <Text style={styles.note}>{note}</Text> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    overflow: 'hidden',
    justifyContent: 'flex-end',
    borderRadius: radius,
    backgroundColor: colors.plumSoft,
  },
  pressed: { opacity: 0.85 },
  fill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  shade: { position: 'absolute', right: 0, bottom: 0, left: 0, height: 110 },
  label: { paddingHorizontal: 12, paddingBottom: 10 },
  title: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 20, color: colors.white },
  note: { fontFamily: fonts.regular, fontSize: 14, color: 'rgba(255,255,255,0.9)' },
});
