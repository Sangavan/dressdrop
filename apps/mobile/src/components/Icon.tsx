import { SymbolView } from 'expo-symbols';
import { colors } from '../lib/theme';

const symbols = {
  search: { ios: 'magnifyingglass', android: 'search', web: 'search' },
  plus: { ios: 'plus', android: 'add', web: 'add' },
  minus: { ios: 'minus', android: 'remove', web: 'remove' },
  close: { ios: 'xmark', android: 'close', web: 'close' },
  camera: { ios: 'camera', android: 'photo_camera', web: 'photo_camera' },
  gallery: {
    ios: 'photo.on.rectangle',
    android: 'photo_library',
    web: 'photo_library',
  },
  share: { ios: 'square.and.arrow.up', android: 'share', web: 'share' },
  logout: {
    ios: 'rectangle.portrait.and.arrow.right',
    android: 'logout',
    web: 'logout',
  },
} as const;

type IconProps = {
  name: keyof typeof symbols;
  color?: string;
  size?: number;
};

// Decorative only: give the button around it an accessibilityLabel
export function Icon({ name, color = colors.plum, size = 24 }: IconProps) {
  return <SymbolView name={symbols[name]} tintColor={color} size={size} />;
}
