import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../lib/theme';
import { Button } from './Button';
import { TempleBorder } from './TempleBorder';

type MessageProps = {
  title: string;
  text: string;
  actionLabel?: string;
  onAction?: () => void;
};

// Empty, error and "not found" states all look the same
export function Message({ title, text, actionLabel, onAction }: MessageProps) {
  return (
    <View style={styles.box}>
      <TempleBorder style={styles.border} />
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      <Text style={styles.text}>{text}</Text>
      {actionLabel && onAction ? (
        <View style={styles.action}>
          <Button label={actionLabel} onPress={onAction} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', paddingHorizontal: 24, paddingVertical: 48, gap: 10 },
  border: { width: 144, marginBottom: 14 },
  title: {
    fontFamily: fonts.display,
    fontSize: 24,
    lineHeight: 30,
    color: colors.plum,
    textAlign: 'center',
  },
  text: {
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 24,
    color: colors.muted,
    textAlign: 'center',
  },
  action: { marginTop: 12 },
});
