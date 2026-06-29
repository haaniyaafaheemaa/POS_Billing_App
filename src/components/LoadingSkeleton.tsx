import React from 'react';
import { StyleSheet, View, Animated, StyleProp, ViewStyle } from 'react-native';
import { colors, spacing } from '../theme';

interface LoadingSkeletonProps {
  type?: 'card' | 'row' | 'grid';
  count?: number;
  style?: StyleProp<ViewStyle>;
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({
  type = 'card',
  count = 3,
  style,
}) => {
  const opacity = React.useRef(new Animated.Value(0.3)).current;

  React.useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.7,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  const renderSkeletonNode = (index: number) => {
    if (type === 'row') {
      return (
        <Animated.View key={`skel-row-${index}`} style={[styles.rowContainer, { opacity }]}>
          <View style={styles.avatarSkeleton} />
          <View style={styles.textSkeletonGroup}>
            <View style={styles.lineSkeletonLarge} />
            <View style={styles.lineSkeletonSmall} />
          </View>
        </Animated.View>
      );
    }

    if (type === 'grid') {
      return (
        <Animated.View key={`skel-grid-${index}`} style={[styles.cardContainer, styles.gridCard, { opacity }]}>
          <View style={styles.imageSkeleton} />
          <View style={styles.lineSkeletonLarge} />
          <View style={styles.lineSkeletonSmall} />
          <View style={styles.priceSkeleton} />
        </Animated.View>
      );
    }

    // Default card style
    return (
      <Animated.View key={`skel-card-${index}`} style={[styles.cardContainer, { opacity }]}>
        <View style={styles.imageSkeleton} />
        <View style={styles.lineSkeletonLarge} />
        <View style={styles.lineSkeletonSmall} />
        <View style={styles.priceSkeleton} />
      </Animated.View>
    );
  };

  return (
    <View style={[type === 'grid' ? styles.gridContainer : styles.listContainer, style]}>
      {Array.from({ length: count }).map((_, i) => renderSkeletonNode(i))}
    </View>
  );
};

const styles = StyleSheet.create({
  listContainer: {
    width: '100%',
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -spacing.xs,
  },
  rowContainer: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
    alignItems: 'center',
  },
  avatarSkeleton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.divider,
    marginRight: spacing.md,
  },
  textSkeletonGroup: {
    flex: 1,
    gap: spacing.xs,
  },
  cardContainer: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  gridCard: {
    flex: 1,
    minWidth: '45%',
    marginHorizontal: spacing.xs,
  },
  imageSkeleton: {
    height: 90,
    backgroundColor: colors.divider,
    borderRadius: 8,
  },
  lineSkeletonLarge: {
    height: 14,
    backgroundColor: colors.divider,
    borderRadius: 4,
    width: '75%',
  },
  lineSkeletonSmall: {
    height: 10,
    backgroundColor: colors.divider,
    borderRadius: 4,
    width: '45%',
  },
  priceSkeleton: {
    height: 16,
    backgroundColor: colors.divider,
    borderRadius: 4,
    width: '30%',
    marginTop: spacing.xxs,
  },
});
