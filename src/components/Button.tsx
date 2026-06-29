import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { colors, spacing, textStyles } from '../theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'outline';
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  children?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
  textStyle,
  children,
}) => {
  const getButtonStyles = (pressed: boolean): StyleProp<ViewStyle> => {
    const baseStyles: ViewStyle = {
      ...styles.button,
      opacity: disabled || loading ? 0.6 : pressed ? 0.9 : 1,
    };

    switch (variant) {
      case 'secondary':
        return [
          baseStyles,
          styles.secondaryButton,
          pressed && styles.secondaryButtonPressed,
          style,
        ];
      case 'danger':
        return [
          baseStyles,
          styles.dangerButton,
          pressed && styles.dangerButtonPressed,
          style,
        ];
      case 'outline':
        return [
          baseStyles,
          styles.outlineButton,
          pressed && styles.outlineButtonPressed,
          style,
        ];
      case 'primary':
      default:
        return [
          baseStyles,
          styles.primaryButton,
          pressed && styles.primaryButtonPressed,
          style,
        ];
    }
  };

  const getTextColor = (): string => {
    if (disabled) return colors.text.disabled;
    
    switch (variant) {
      case 'outline':
        return colors.primary;
      case 'secondary':
        return colors.text.primary;
      case 'danger':
      case 'primary':
      default:
        return colors.text.inverse;
    }
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => getButtonStyles(pressed)}
      android_ripple={{ color: colors.border }}
    >
      {loading ? (
        <ActivityIndicator size="small" color={getTextColor()} />
      ) : (
        <>
          {children}
          {children && <View style={{ width: spacing.xs }} />}
          <Text style={[styles.text, { color: getTextColor() }, textStyle]}>
            {title}
          </Text>
        </>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  primaryButton: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  primaryButtonPressed: {
    backgroundColor: colors.primaryPressed,
    borderColor: colors.primaryPressed,
  },
  secondaryButton: {
    backgroundColor: colors.divider,
    borderColor: colors.divider,
  },
  secondaryButtonPressed: {
    backgroundColor: colors.border,
    borderColor: colors.border,
  },
  dangerButton: {
    backgroundColor: colors.error,
    borderColor: colors.error,
  },
  dangerButtonPressed: {
    backgroundColor: colors.text.error,
    borderColor: colors.text.error,
  },
  outlineButton: {
    backgroundColor: 'transparent',
    borderColor: colors.primary,
  },
  outlineButtonPressed: {
    backgroundColor: colors.primaryLight,
  },
  text: {
    ...textStyles.bodyBold,
    textAlign: 'center',
  },
});
