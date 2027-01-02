import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, fonts, radius } from '../lib/theme';

type ButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
};

export function Button({ label, onPress, disabled }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Text style={[styles.label, disabled && styles.labelDisabled]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius,
    backgroundColor: colors.rose,
    paddingHorizontal: 22,
    paddingVertical: 10,
  },
  pressed: { backgroundColor: colors.roseDark },
  disabled: { backgroundColor: colors.line },
  label: {
    color: colors.white,
    fontFamily: fonts.semiBold,
    fontSize: 17,
    textAlign: 'center',
  },
  labelDisabled: { color: colors.muted },
});
