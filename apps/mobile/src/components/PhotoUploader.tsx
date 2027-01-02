import * as ImagePicker from 'expo-image-picker';
import { useRef, useState, type Dispatch, type SetStateAction } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { colors, fonts, radius } from '../lib/theme';
import { MAX_PHOTOS, uploadPhoto } from '../lib/upload';
import { DressImage } from './DressImage';
import { Icon } from './Icon';

// Below 1, the phone saves a smaller copy, so uploads are faster
const PHOTO_QUALITY = 0.8;

type PhotoUploaderProps = {
  value: string[];
  onChange: Dispatch<SetStateAction<string[]>>;
  onBusyChange: (busy: boolean) => void;
};

export function PhotoUploader({
  value,
  onChange,
  onBusyChange,
}: PhotoUploaderProps) {
  const pending = useRef(0);
  const [uploading, setUploading] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const room = MAX_PHOTOS - value.length - uploading;

  function changePending(delta: number) {
    pending.current += delta;
    setUploading(pending.current);
    onBusyChange(pending.current > 0);
  }

  async function takePhoto() {
    setError(null);
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        setError(
          "DressDrop can't use the camera. Allow it in your phone's settings, or choose from the gallery.",
        );
        return;
      }
      await uploadAll(
        await ImagePicker.launchCameraAsync({ quality: PHOTO_QUALITY }),
      );
    } catch {
      setError('Could not open the camera. Try choosing from the gallery.');
    }
  }

  async function chooseFromGallery() {
    setError(null);
    try {
      await uploadAll(
        await ImagePicker.launchImageLibraryAsync({
          allowsMultipleSelection: room > 1,
          selectionLimit: room,
          orderedSelection: true,
          quality: PHOTO_QUALITY,
        }),
      );
    } catch {
      setError('Could not open the gallery. Please try again.');
    }
  }

  async function uploadAll(picked: ImagePicker.ImagePickerResult) {
    if (picked.canceled) return;
    // Some phones ignore selectionLimit
    const photos = picked.assets.slice(0, room);
    const skipped = picked.assets.length - photos.length;

    changePending(photos.length);
    const results = await Promise.allSettled(
      photos.map((photo) => uploadPhoto(photo.uri)),
    );
    changePending(-photos.length);

    const urls: string[] = [];
    const reasons = new Set<string>();
    for (const result of results) {
      if (result.status === 'fulfilled') {
        urls.push(result.value);
      } else {
        reasons.add(
          result.reason instanceof Error
            ? result.reason.message
            : 'Photo upload failed',
        );
      }
    }

    // Functional update: safe even if staff removed a photo meanwhile
    onChange((current) => [...current, ...urls]);

    const problems: string[] = [];
    const failed = results.length - urls.length;
    if (skipped > 0) {
      problems.push(`${skipped} skipped (up to ${MAX_PHOTOS} photos per dress)`);
    }
    if (failed > 0) {
      problems.push(`${failed} failed to upload (${[...reasons].join(', ')})`);
    }
    if (problems.length > 0) setError(problems.join('. '));
  }

  return (
    <View style={styles.box}>
      <View style={styles.actions}>
        <PhotoButton
          icon="camera"
          label="Take photo"
          disabled={room <= 0}
          onPress={() => void takePhoto()}
        />
        <PhotoButton
          icon="gallery"
          label="Gallery"
          disabled={room <= 0}
          onPress={() => void chooseFromGallery()}
        />
      </View>

      {value.length + uploading > 0 ? (
        <View style={styles.photos}>
          {value.map((url, index) => (
            <View key={url} style={styles.photo}>
              <DressImage url={url} name={`Photo ${index + 1}`} />
              {index === 0 ? <Text style={styles.main}>Main</Text> : null}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Remove photo ${index + 1}`}
                onPress={() =>
                  onChange((current) => current.filter((u) => u !== url))
                }
                style={({ pressed }) => [
                  styles.remove,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.removeCircle}>
                  <Icon name="close" color={colors.white} size={18} />
                </View>
              </Pressable>
            </View>
          ))}
          {Array.from({ length: uploading }, (_, index) => (
            <View
              key={`uploading-${index}`}
              accessible
              accessibilityLabel="Uploading photo"
              style={[styles.photo, styles.uploading]}
            >
              <ActivityIndicator color={colors.rose} />
              <Text style={styles.note}>Uploading…</Text>
            </View>
          ))}
        </View>
      ) : null}

      {error ? (
        <Text
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          style={styles.error}
        >
          {error}
        </Text>
      ) : null}
      <Text style={styles.note}>Up to {MAX_PHOTOS} photos</Text>
    </View>
  );
}

type PhotoButtonProps = {
  icon: 'camera' | 'gallery';
  label: string;
  disabled: boolean;
  onPress: () => void;
};

function PhotoButton({ icon, label, disabled, onPress }: PhotoButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.action,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Icon name={icon} size={22} />
      <Text style={styles.actionText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: { gap: 12 },
  actions: { flexDirection: 'row', gap: 12 },
  action: {
    flex: 1,
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius,
    backgroundColor: colors.white,
    paddingHorizontal: 12,
  },
  actionText: { fontFamily: fonts.semiBold, fontSize: 16, color: colors.plum },
  pressed: { opacity: 0.6 },
  disabled: { opacity: 0.4 },

  photos: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  photo: {
    width: 102,
    height: 136,
    overflow: 'hidden',
    borderRadius: radius,
    backgroundColor: colors.line,
  },
  uploading: { alignItems: 'center', justifyContent: 'center', gap: 8 },
  main: {
    position: 'absolute',
    left: 6,
    bottom: 6,
    overflow: 'hidden',
    borderRadius: radius,
    backgroundColor: colors.plum,
    paddingHorizontal: 8,
    paddingVertical: 2,
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.white,
  },
  // 44 px to tap, with a smaller circle drawn inside
  remove: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeCircle: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
    backgroundColor: colors.plum,
  },

  note: { fontFamily: fonts.regular, fontSize: 14, color: colors.muted },
  error: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    lineHeight: 21,
    color: colors.roseDark,
  },
});
