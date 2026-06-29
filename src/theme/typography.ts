import { Platform } from 'react-native';

const fontFamily = Platform.select({
  ios: 'System',
  android: 'sans-serif',
  default: 'System',
});

export const typography = {
  fontFamilies: {
    regular: fontFamily,
    medium: Platform.select({ ios: 'System', android: 'sans-serif-medium' }) || fontFamily,
    semiBold: Platform.select({ ios: 'System', android: 'sans-serif-medium' }) || fontFamily,
    bold: Platform.select({ ios: 'System', android: 'sans-serif' }) || fontFamily,
  },
  sizes: {
    display: 32,
    h1: 24,
    h2: 20,
    title: 16,
    body: 14,
    caption: 12,
    small: 10,
  },
  lineHeights: {
    display: 40,
    h1: 30,
    h2: 26,
    title: 22,
    body: 20,
    caption: 16,
    small: 14,
  },
  weights: {
    regular: '400' as const,
    medium: '500' as const,
    semiBold: '600' as const,
    bold: '700' as const,
  },
};

// Export styles ready to be used inside StyleSheet
export const textStyles = {
  display: {
    fontFamily: typography.fontFamilies.bold,
    fontSize: typography.sizes.display,
    lineHeight: typography.lineHeights.display,
    fontWeight: typography.weights.bold,
  },
  h1: {
    fontFamily: typography.fontFamilies.bold,
    fontSize: typography.sizes.h1,
    lineHeight: typography.lineHeights.h1,
    fontWeight: typography.weights.bold,
  },
  h2: {
    fontFamily: typography.fontFamilies.semiBold,
    fontSize: typography.sizes.h2,
    lineHeight: typography.lineHeights.h2,
    fontWeight: typography.weights.semiBold,
  },
  title: {
    fontFamily: typography.fontFamilies.medium,
    fontSize: typography.sizes.title,
    lineHeight: typography.lineHeights.title,
    fontWeight: typography.weights.medium,
  },
  body: {
    fontFamily: typography.fontFamilies.regular,
    fontSize: typography.sizes.body,
    lineHeight: typography.lineHeights.body,
    fontWeight: typography.weights.regular,
  },
  bodyMedium: {
    fontFamily: typography.fontFamilies.medium,
    fontSize: typography.sizes.body,
    lineHeight: typography.lineHeights.body,
    fontWeight: typography.weights.medium,
  },
  bodyBold: {
    fontFamily: typography.fontFamilies.bold,
    fontSize: typography.sizes.body,
    lineHeight: typography.lineHeights.body,
    fontWeight: typography.weights.bold,
  },
  caption: {
    fontFamily: typography.fontFamilies.regular,
    fontSize: typography.sizes.caption,
    lineHeight: typography.lineHeights.caption,
    fontWeight: typography.weights.regular,
  },
  captionMedium: {
    fontFamily: typography.fontFamilies.medium,
    fontSize: typography.sizes.caption,
    lineHeight: typography.lineHeights.caption,
    fontWeight: typography.weights.medium,
  },
  small: {
    fontFamily: typography.fontFamilies.regular,
    fontSize: typography.sizes.small,
    lineHeight: typography.lineHeights.small,
    fontWeight: typography.weights.regular,
  },
};
