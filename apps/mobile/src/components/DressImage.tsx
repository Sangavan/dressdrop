import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, View, processColor } from 'react-native';
import { cldImage, IMAGE_SIZES } from '../lib/image';
import { colors } from '../lib/theme';
import { TempleBorder } from './TempleBorder';

type DressImageProps = {
  url: string | undefined;
  name: string;
  color?: string | null;
  faded?: boolean;
  width?: number; // how wide a photo to download, see IMAGE_SIZES
};

// Fills its parent. No photo, or a broken link → folded cloth in the dress colour.
export function DressImage({
  url,
  name,
  color,
  faded,
  width = IMAGE_SIZES.card,
}: DressImageProps) {
  const [brokenUrl, setBrokenUrl] = useState<string | null>(null);

  if (!url || url === brokenUrl) {
    return (
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={`${name} (no photo yet)`}
        style={[styles.cloth, faded && styles.faded]}
      >
        <View
          style={[styles.fill, styles.dye, { backgroundColor: clothColor(color) }]}
        />
        <Image
          source={require('../../assets/images/cloth-folds.png')}
          style={styles.fill}
          contentFit="fill"
        />
        <TempleBorder style={styles.border} />
      </View>
    );
  }

  return (
    <Image
      source={{ uri: cldImage(url, width) }}
      accessibilityLabel={name}
      style={[styles.photo, faded && styles.faded]}
      contentFit="cover"
      transition={200}
      onError={() => setBrokenUrl(url)}
    />
  );
}

// Staff type colours by hand ("Navy Blue"). Use it if the phone knows the name.
function clothColor(color: string | null | undefined): string {
  const name = color?.toLowerCase().replace(/\s/g, '') ?? '';
  return name && processColor(name) != null ? name : colors.rose;
}

const styles = StyleSheet.create({
  photo: { width: '100%', height: '100%' },
  faded: { opacity: 0.45 },
  cloth: {
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    backgroundColor: colors.plum,
  },
  fill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  dye: { opacity: 0.55 },
  border: { position: 'absolute', left: 0, right: 0, bottom: '9%' },
});
