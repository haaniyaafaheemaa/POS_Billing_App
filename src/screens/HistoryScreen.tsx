import React, { useState, useMemo } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  SafeAreaView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ChevronRight, ArrowUpDown, Receipt } from 'lucide-react-native';

import { useAppSelector } from '../hooks/useRedux';
import { selectInvoices, selectInvoiceLoading } from '../store/invoiceSlice';
import { selectSettings } from '../store/settingsSlice';
import { colors, spacing, textStyles } from '../theme';
import { SearchInput } from '../components/SearchInput';
import { EmptyState } from '../components/EmptyState';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { RootStackParamList } from '../navigation/types';
import { formatCurrency, getFullDateTimeString } from '../utils/formatters';
import { Invoice } from '../types';

type HistoryScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'MainTabs'>;

export const HistoryScreen: React.FC = () => {
  const navigation = useNavigation<HistoryScreenNavigationProp>();
  
  const invoices = useAppSelector(selectInvoices);
  const loading = useAppSelector(selectInvoiceLoading);
  const settings = useAppSelector(selectSettings);

  // States
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');

  // Filter & Sort Invoices
  const processedInvoices = useMemo(() => {
    let result = [...invoices];

    // 1. Search Query Filter
    if (searchQuery.trim().length > 0) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (inv) =>
          inv.invoiceNumber.toLowerCase().includes(query) ||
          (inv.customerName && inv.customerName.toLowerCase().includes(query)) ||
          (inv.customerPhone && inv.customerPhone.includes(query))
      );
    }

    // 2. Sort order
    result.sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
    });

    return result;
  }, [invoices, searchQuery, sortOrder]);

  const handleCardPress = (invoice: Invoice) => {
    navigation.navigate('ReceiptPreview', { invoice });
  };

  const toggleSortOrder = () => {
    setSortOrder((prev) => (prev === 'newest' ? 'oldest' : 'newest'));
  };

  const renderInvoiceCard = ({ item }: { item: Invoice }) => {
    const totalItemsCount = item.items.reduce((sum, it) => sum + it.quantity, 0);
    
    return (
      <Pressable
        onPress={() => handleCardPress(item)}
        style={({ pressed }) => [
          styles.card,
          { opacity: pressed ? 0.95 : 1, transform: [{ scale: pressed ? 0.99 : 1 }] },
        ]}
      >
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.invoiceNumberText}>{item.invoiceNumber}</Text>
            <Text style={styles.dateText}>{getFullDateTimeString(item.createdAt)}</Text>
          </View>
          <View style={styles.paidBadge}>
            <Text style={styles.paidBadgeText}>PAID</Text>
          </View>
        </View>

        <View style={styles.cardDivider} />

        <View style={styles.cardFooter}>
          <View style={styles.detailsGroup}>
            <Text style={styles.detailsLabel}>Items</Text>
            <Text style={styles.detailsValue}>{totalItemsCount} units</Text>
          </View>
          
          {item.customerName && (
            <View style={styles.detailsGroup}>
              <Text style={styles.detailsLabel}>Customer</Text>
              <Text style={styles.detailsValue} numberOfLines={1}>
                {item.customerName}
              </Text>
            </View>
          )}

          <View style={[styles.detailsGroup, styles.amountGroup]}>
            <Text style={styles.detailsLabel}>Grand Total</Text>
            <Text style={styles.amountText}>
              {formatCurrency(item.grandTotal, settings.currency)}
            </Text>
          </View>

          <ChevronRight size={18} color={colors.text.muted} style={styles.chevron} />
        </View>
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={styles.safeContainer}>
      {/* FILTER BAR SECTION */}
      <View style={styles.filterSection}>
        <SearchInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search by invoice #, name, or phone..."
          style={styles.searchBar}
        />
        
        <View style={styles.actionBar}>
          <Text style={styles.resultsCount}>
            Showing {processedInvoices.length} {processedInvoices.length === 1 ? 'ticket' : 'tickets'}
          </Text>
          
          <Pressable
            onPress={toggleSortOrder}
            style={({ pressed }) => [
              styles.sortButton,
              { opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <ArrowUpDown size={14} color={colors.primary} />
            <Text style={styles.sortButtonText}>
              Order: {sortOrder === 'newest' ? 'Newest' : 'Oldest'}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* CONTENT AREA */}
      {loading ? (
        <View style={styles.centered}>
          <LoadingSkeleton type="row" count={4} style={styles.skeleton} />
        </View>
      ) : processedInvoices.length > 0 ? (
        <FlatList
          data={processedInvoices}
          keyExtractor={(item) => item.id}
          renderItem={renderInvoiceCard}
          contentContainerStyle={styles.listContent}
        />
      ) : (
        <EmptyState
          title={searchQuery.length > 0 ? 'No Matches Found' : 'No History Recorded'}
          message={
            searchQuery.length > 0
              ? `We couldn't find any invoices matching "${searchQuery}".`
              : 'Transactions completed in the Register tab will be saved and listed here.'
          }
          icon={<Receipt size={48} color={colors.text.muted} />}
          actionLabel={searchQuery.length > 0 ? 'Clear Search' : undefined}
          onActionPress={searchQuery.length > 0 ? () => setSearchQuery('') : undefined}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  filterSection: {
    backgroundColor: colors.surface,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  searchBar: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  actionBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: spacing.lg,
    marginTop: spacing.xxs,
  },
  resultsCount: {
    ...textStyles.caption,
    color: colors.text.muted,
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primaryLight,
    paddingVertical: 6,
    paddingHorizontal: spacing.sm,
    borderRadius: 6,
  },
  sortButtonText: {
    ...textStyles.captionMedium,
    color: colors.primary,
    fontWeight: '600',
  },
  centered: {
    flex: 1,
    padding: spacing.lg,
  },
  skeleton: {
    marginTop: spacing.md,
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: spacing.giant,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 6,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  invoiceNumberText: {
    ...textStyles.bodyBold,
    color: colors.text.primary,
    marginBottom: 2,
  },
  dateText: {
    ...textStyles.caption,
    color: colors.text.muted,
  },
  paidBadge: {
    backgroundColor: colors.successLight,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.success,
  },
  paidBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.text.success,
  },
  cardDivider: {
    height: 1,
    backgroundColor: colors.divider,
    marginVertical: spacing.sm,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailsGroup: {
    marginRight: spacing.lg,
    flex: 1,
  },
  amountGroup: {
    marginRight: spacing.sm,
    flex: 1.2,
    alignItems: 'flex-end',
  },
  detailsLabel: {
    ...textStyles.small,
    color: colors.text.muted,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  detailsValue: {
    ...textStyles.captionMedium,
    color: colors.text.secondary,
  },
  amountText: {
    ...textStyles.bodyBold,
    color: colors.primary,
    fontWeight: '700',
  },
  chevron: {
    marginLeft: 'auto',
  },
});
export default HistoryScreen;
