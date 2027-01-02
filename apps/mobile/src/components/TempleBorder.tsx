import { Image } from 'expo-image';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

// The stepped "temple border" woven into the edge of a silk saree.
// The picture is wider than the screen; the box cuts off the rest.
export function TempleBorder({ style }: { style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.box, style]} accessible={false}>
      <Image
        source={require('../../assets/images/temple-border.png')}
        style={styles.strip}
        contentFit="fill"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { height: 18, overflow: 'hidden' },
  strip: { position: 'absolute', left: 0, top: 0, width: 960, height: 18 },
});
