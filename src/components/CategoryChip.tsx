import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, spacing, textStyles } from '../theme';

interface CategoryChipProps {
  label: string;
  active: boolean;
  onPress: () => void;
}

export const CategoryChip: React.FC<CategoryChipProps> = ({
  label,
  active,
  onPress,
}) => {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        active ? styles.activeChip : styles.inactiveChip,
        { opacity: pressed ? 0.8 : 1 },
      ]}
    >
      <Text
        style={[
          styles.text,
          active ? styles.activeText : styles.inactiveText,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    marginRight: spacing.sm,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeChip: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  inactiveChip: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  text: {
    ...textStyles.captionMedium,
  },
  activeText: {
    color: colors.primary,
    fontWeight: '600',
  },
  inactiveText: {
    color: colors.text.secondary,
  },
});
