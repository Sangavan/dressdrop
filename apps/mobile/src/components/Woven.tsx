import type { ReactNode } from 'react';
import {
  Image,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { colors } from '../lib/theme';

type WovenProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

// Plum box with small woven motifs, like the body of a silk saree.
// Uses React Native's own Image because expo-image cannot repeat a picture.
export function Woven({ children, style }: WovenProps) {
  return (
    <View style={[styles.box, style]}>
      <View style={styles.fill} pointerEvents="none">
        <Image
          source={require('../../assets/images/woven.png')}
          resizeMode="repeat"
          style={styles.pattern}
        />
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { overflow: 'hidden', backgroundColor: colors.plum },
  fill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  pattern: { width: '100%', height: '100%' },
});
