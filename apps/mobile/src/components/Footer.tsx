import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { phoneLink, shop, steps, whatsappLink } from '../lib/shop';
import { colors, fonts } from '../lib/theme';
import type { Category } from '../lib/types';
import { TempleBorder } from './TempleBorder';
import { Woven } from './Woven';

// A long list would make the footer huge. The home screen shows all of them.
const MAX_CATEGORIES = 9;

const year = new Date().getFullYear();

type FooterProps = {
  categories: Category[];
  onSelectCategory: (slug: string) => void; // '' = all dresses
};

export function Footer({ categories, onSelectCategory }: FooterProps) {
  const insets = useSafeAreaInsets();

  const contacts = [
    shop.phone && { label: `Call ${shop.phone}`, url: phoneLink(shop.phone) },
    shop.whatsapp && { label: 'WhatsApp', url: whatsappLink(shop.whatsapp) },
    shop.mapUrl && { label: 'Get directions', url: shop.mapUrl },
    shop.facebookUrl && { label: 'Facebook', url: shop.facebookUrl },
    shop.instagramUrl && { label: 'Instagram', url: shop.instagramUrl },
  ].filter((contact) => contact !== '');
  const hasVisit = Boolean(shop.address || shop.hours || contacts.length > 0);

  return (
    <Woven>
      <TempleBorder style={styles.border} />

      <View style={styles.body}>
        <View style={styles.brand}>
          <Text accessibilityRole="header" style={styles.headline}>
            Found one you like? Come and try it on.
          </Text>
          <Text style={styles.text}>The latest dresses, live from our shop.</Text>
        </View>

        <FooterSection title="How it works">
          {steps.map((step, index) => (
            <View key={step} style={styles.step}>
              <Text style={styles.stepNumber}>{index + 1}.</Text>
              <Text style={[styles.text, styles.stepText]}>{step}</Text>
            </View>
          ))}
        </FooterSection>

        <FooterSection title="Shop">
          <View style={styles.links}>
            <FooterLink
              label="New arrivals"
              half
              onPress={() => onSelectCategory('')}
            />
            {categories.slice(0, MAX_CATEGORIES).map((category) => (
              <FooterLink
                key={category.id}
                label={category.name}
                half
                onPress={() => onSelectCategory(category.slug)}
              />
            ))}
          </View>
        </FooterSection>

        {hasVisit ? (
          <FooterSection title="Visit us">
            {shop.address ? <Text style={styles.text}>{shop.address}</Text> : null}
            {shop.hours ? <Text style={styles.text}>{shop.hours}</Text> : null}
            {contacts.map((contact) => (
              <FooterLink
                key={contact.label}
                label={contact.label}
                onPress={() => void openLink(contact.url)}
              />
            ))}
          </FooterSection>
        ) : null}
      </View>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.logo}>
          <Image
            source={require('../../assets/images/icon.png')}
            style={styles.logoMark}
          />
          <Text style={styles.logoText}>DressDrop</Text>
        </View>
        <Text style={styles.copyright}>© {year} DressDrop</Text>
      </View>
    </Woven>
  );
}

function FooterSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.sectionTitle}>
        {title}
      </Text>
      {children}
    </View>
  );
}

type FooterLinkProps = {
  label: string;
  half?: boolean;
  onPress: () => void;
};

function FooterLink({ label, half, onPress }: FooterLinkProps) {
  return (
    <Pressable
      accessibilityRole="link"
      onPress={onPress}
      style={({ pressed }) => [
        styles.link,
        half && styles.linkHalf,
        pressed && styles.linkPressed,
      ]}
    >
      <Text style={styles.linkText}>{label}</Text>
    </Pressable>
  );
}

async function openLink(url: string) {
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert('Could not open this link', 'Please try again later.');
  }
}

const styles = StyleSheet.create({
  border: { transform: [{ rotate: '180deg' }] },
  body: { paddingHorizontal: 16, paddingTop: 32, paddingBottom: 28, gap: 28 },
  brand: { gap: 10 },
  headline: {
    fontFamily: fonts.display,
    fontSize: 27,
    lineHeight: 34,
    color: colors.white,
  },
  logo: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoMark: { width: 32, height: 32, borderRadius: 6 },
  logoText: { fontFamily: fonts.display, fontSize: 20, color: colors.white },
  text: {
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 24,
    color: 'rgba(255,255,255,0.85)',
  },
  section: { gap: 6 },
  sectionTitle: {
    marginBottom: 2,
    fontFamily: fonts.bold,
    fontSize: 17,
    color: colors.zari,
  },
  step: { flexDirection: 'row' },
  stepNumber: {
    width: 24,
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 24,
    color: colors.zari,
  },
  stepText: { flex: 1 },
  links: { flexDirection: 'row', flexWrap: 'wrap' },
  link: { minHeight: 44, justifyContent: 'center' },
  linkHalf: { width: '50%' },
  linkPressed: { opacity: 0.6 },
  linkText: { fontFamily: fonts.semiBold, fontSize: 16, color: colors.white },
  bottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  copyright: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
  },
});
