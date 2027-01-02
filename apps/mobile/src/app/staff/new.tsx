import { router } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { useState, type ReactNode } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../../components/Button';
import { DressImage } from '../../components/DressImage';
import { Icon } from '../../components/Icon';
import { formatPrice } from '../../lib/format';
import { useCategories, useCreateProduct } from '../../lib/queries';
import { colors, fonts, radius } from '../../lib/theme';
import type { Size } from '../../lib/types';

const ALL_SIZES: Size[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'FREE'];
const MAX_PHOTOS = 8;
const MAX_PRICE = 10_000_000;

const emptyStock: Record<Size, number> = {
  XS: 0,
  S: 0,
  M: 0,
  L: 0,
  XL: 0,
  XXL: 0,
  FREE: 0,
};

export default function AddDressScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const categoriesQuery = useCategories();
  const createProduct = useCreateProduct();

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [price, setPrice] = useState('');
  const [color, setColor] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [stock, setStock] = useState(emptyStock);
  const [imageText, setImageText] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Values worked out from the form
  const priceNumber = Number(price);
  const imageUrls = imageText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const stockItems = ALL_SIZES.filter((size) => stock[size] > 0).map((size) => ({
    size,
    quantity: stock[size],
  }));
  const totalPieces = stockItems.reduce((sum, item) => sum + item.quantity, 0);

  function changeQuantity(size: Size, change: number) {
    setStock((current) => ({
      ...current,
      [size]: Math.max(0, Math.min(1000, current[size] + change)),
    }));
  }

  // Quick friendly checks (the API checks everything again)
  function findProblem(): string | null {
    if (!name.trim()) return 'Enter the dress name';
    if (!/^[A-Z0-9-]{2,20}$/.test(code)) {
      return 'Shop code needs 2 to 20 letters or numbers, like A107';
    }
    if (!categoryId) return 'Choose a category';
    if (priceNumber < 1 || priceNumber > MAX_PRICE) {
      return 'Enter the price in rupees, like 4500';
    }
    if (stockItems.length === 0) return 'Add at least one size (tap +)';
    if (imageUrls.length > MAX_PHOTOS) return `Use up to ${MAX_PHOTOS} photos`;
    if (imageUrls.some((url) => !/^https?:\/\/\S+$/i.test(url))) {
      return 'Each photo link must start with https://';
    }
    return null;
  }

  function save() {
    Keyboard.dismiss();
    const problem = findProblem();
    setError(problem);
    if (problem) return;

    createProduct.mutate(
      {
        code,
        name: name.trim(),
        price: priceNumber,
        color: color.trim() || undefined,
        description: description.trim() || undefined,
        categoryId,
        stock: stockItems,
        imageUrls,
      },
      {
        // replace → Back goes to the home screen, not to the filled form
        onSuccess: (created) =>
          router.replace({
            pathname: '/dresses/[id]',
            params: { id: created.id },
          }),
        onError: (err) => setError(err.message),
      },
    );
  }

  return (
    <KeyboardAvoidingView
      behavior="padding"
      // The save bar already has space for the phone's bottom buttons
      keyboardVerticalOffset={headerHeight - insets.bottom}
      style={styles.screen}
    >
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Section title="Details">
          <Field
            label="Name"
            value={name}
            onChangeText={setName}
            placeholder="Red Bridal Saree"
            maxLength={100}
          />
          <View style={styles.pair}>
            <View style={styles.half}>
              <Field
                label="Shop code"
                value={code}
                onChangeText={(text) =>
                  setCode(text.toUpperCase().replace(/\s/g, ''))
                }
                placeholder="A107"
                autoCapitalize="characters"
                autoCorrect={false}
                maxLength={20}
              />
            </View>
            <View style={styles.half}>
              <Field
                label="Price (Rs.)"
                value={price}
                onChangeText={(text) => setPrice(text.replace(/\D/g, ''))}
                placeholder="4500"
                keyboardType="number-pad"
                maxLength={8}
                hint={priceNumber > 0 ? formatPrice(priceNumber) : undefined}
              />
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Category</Text>
            {categoriesQuery.isError ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => void categoriesQuery.refetch()}
                style={styles.retry}
              >
                <Text style={styles.retryText}>
                  Could not load categories. Tap to try again.
                </Text>
              </Pressable>
            ) : (
              <View style={styles.chips}>
                {categoriesQuery.data?.map((category) => {
                  const selected = category.id === categoryId;
                  return (
                    <Pressable
                      key={category.id}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: selected }}
                      onPress={() => setCategoryId(category.id)}
                      style={[styles.chip, selected && styles.chipSelected]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          selected && styles.chipTextSelected,
                        ]}
                      >
                        {category.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>

          <Field
            label="Colour"
            optional
            value={color}
            onChangeText={setColor}
            placeholder="Red"
            maxLength={30}
          />
          <Field
            label="Description"
            optional
            value={description}
            onChangeText={setDescription}
            placeholder="Pure silk with gold border…"
            maxLength={1000}
            multiline
          />
        </Section>

        <Section
          title="Sizes and stock"
          note={
            totalPieces > 0
              ? `${totalPieces} piece${totalPieces === 1 ? '' : 's'} in total`
              : 'Tap + for each piece'
          }
        >
          {ALL_SIZES.map((size) => (
            <View
              key={size}
              style={[styles.sizeRow, stock[size] > 0 && styles.sizeRowFilled]}
            >
              <Text style={styles.sizeName}>
                {size === 'FREE' ? 'Free size' : size}
              </Text>
              <StepButton
                icon="minus"
                label={`Less ${size}`}
                disabled={stock[size] === 0}
                onPress={() => changeQuantity(size, -1)}
              />
              <Text style={styles.quantity}>{stock[size]}</Text>
              <StepButton
                icon="plus"
                label={`More ${size}`}
                onPress={() => changeQuantity(size, 1)}
              />
            </View>
          ))}
        </Section>

        <Section title="Photos" note="The first one is the main photo">
          <Field
            label="Photo links, one per line"
            optional
            value={imageText}
            onChangeText={setImageText}
            placeholder="https://…"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="default"
            multiline
          />
          {imageUrls.length > 0 ? (
            <View style={styles.photos}>
              {imageUrls.slice(0, MAX_PHOTOS).map((url, index) => (
                <View key={`${index}-${url}`} style={styles.photo}>
                  <DressImage url={url} name={`Photo ${index + 1}`} color={color} />
                </View>
              ))}
            </View>
          ) : null}
        </Section>
      </ScrollView>

      {/* ---------- Save bar (always at the bottom) ---------- */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 12 }]}>
        {error ? (
          <Text
            accessibilityRole="alert"
            accessibilityLiveRegion="assertive"
            style={styles.error}
          >
            {error}
          </Text>
        ) : null}
        <Button
          label={createProduct.isPending ? 'Saving…' : 'Save dress'}
          disabled={createProduct.isPending}
          onPress={save}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

type SectionProps = { title: string; note?: string; children: ReactNode };

function Section({ title, note, children }: SectionProps) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionTop}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>
          {title}
        </Text>
        {note ? <Text style={styles.note}>{note}</Text> : null}
      </View>
      {children}
    </View>
  );
}

type FieldProps = TextInputProps & {
  label: string;
  optional?: boolean;
  hint?: string;
};

function Field({ label, optional, hint, multiline, ...input }: FieldProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.field}>
      <Text style={styles.label}>
        {label}
        {optional ? <Text style={styles.optional}> (optional)</Text> : null}
      </Text>
      <TextInput
        {...input}
        multiline={multiline}
        accessibilityLabel={label}
        placeholderTextColor={colors.muted}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[
          styles.input,
          multiline && styles.inputTall,
          focused && styles.inputFocused,
        ]}
      />
      {hint ? <Text style={styles.note}>{hint}</Text> : null}
    </View>
  );
}

type StepButtonProps = {
  icon: 'plus' | 'minus';
  label: string;
  disabled?: boolean;
  onPress: () => void;
};

function StepButton({ icon, label, disabled, onPress }: StepButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.step,
        icon === 'plus' && styles.stepPlus,
        pressed && styles.stepPressed,
        disabled && styles.stepDisabled,
      ]}
    >
      <Icon name={icon} size={22} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 32, gap: 32 },

  section: { gap: 14 },
  sectionTop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    columnGap: 12,
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: 22,
    lineHeight: 28,
    color: colors.plum,
  },
  note: { fontFamily: fonts.regular, fontSize: 14, color: colors.muted },

  pair: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
  field: { gap: 6 },
  label: { fontFamily: fonts.semiBold, fontSize: 16, color: colors.plum },
  optional: { fontFamily: fonts.regular, color: colors.muted },
  input: {
    minHeight: 50,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius,
    backgroundColor: colors.white,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.ink,
  },
  inputTall: { minHeight: 96, textAlignVertical: 'top' },
  inputFocused: { borderColor: colors.plum },

  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    minHeight: 44,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 999,
    backgroundColor: colors.white,
    paddingHorizontal: 18,
  },
  chipSelected: { borderColor: colors.plum, backgroundColor: colors.plum },
  chipText: { fontFamily: fonts.semiBold, fontSize: 15, color: colors.plum },
  chipTextSelected: { color: colors.white },
  retry: { minHeight: 44, justifyContent: 'center' },
  retryText: { fontFamily: fonts.semiBold, fontSize: 15, color: colors.roseDark },

  sizeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius,
    paddingLeft: 16,
    paddingRight: 8,
    paddingVertical: 7,
  },
  sizeRowFilled: { borderColor: colors.plum, backgroundColor: colors.white },
  sizeName: {
    flex: 1,
    fontFamily: fonts.semiBold,
    fontSize: 17,
    color: colors.plum,
  },
  quantity: {
    width: 48,
    textAlign: 'center',
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.ink,
  },
  step: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    backgroundColor: colors.line,
  },
  stepPlus: { backgroundColor: colors.zari },
  stepPressed: { opacity: 0.6 },
  stepDisabled: { opacity: 0.4 },

  photos: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  photo: {
    width: 72,
    height: 96,
    overflow: 'hidden',
    borderRadius: radius,
    backgroundColor: colors.line,
  },

  bottomBar: {
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: colors.white,
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 10,
  },
  error: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    lineHeight: 21,
    color: colors.roseDark,
    textAlign: 'center',
  },
});
