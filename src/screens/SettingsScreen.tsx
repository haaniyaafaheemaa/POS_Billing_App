import React, { useState, useEffect } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Switch,
  TouchableOpacity,
} from 'react-native';
import { RefreshCcw, Landmark, ReceiptText } from 'lucide-react-native';
import { useAppDispatch, useAppSelector } from '../hooks/useRedux';
import { selectSettings, updateSettings, resetSettings } from '../store/settingsSlice';
import { clearInvoices } from '../store/invoiceSlice';
import { colors, spacing, textStyles } from '../theme';
import { Button } from '../components/Button';
import { ConfirmationDialog } from '../components/ConfirmationDialog';
import { useToast } from '../components/Toast';
import { clearAllStorage } from '../storage';

export const SettingsScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const currentSettings = useAppSelector(selectSettings);
  const { showToast } = useToast();

  // Local Form State
  const [storeName, setStoreName] = useState(currentSettings.storeInfo.name);
  const [storeAddress, setStoreAddress] = useState(currentSettings.storeInfo.address);
  const [storePhone, setStorePhone] = useState(currentSettings.storeInfo.phone);
  const [taxEnabled, setTaxEnabled] = useState(currentSettings.taxEnabled);
  const [taxRate, setTaxRate] = useState(String(currentSettings.taxRate));
  const [currency, setCurrency] = useState(currentSettings.currency);
  const [receiptFooter, setReceiptFooter] = useState(currentSettings.receiptFooter);
  const [autoPrint, setAutoPrint] = useState(currentSettings.autoPrint);

  // Dialog states
  const [showResetDialog, setShowResetDialog] = useState(false);
  const [backupLoading, setBackupLoading] = useState(false);
  const [restoreLoading, setRestoreLoading] = useState(false);

  // Sync state if Redux changes (e.g. after reset)
  useEffect(() => {
    setStoreName(currentSettings.storeInfo.name);
    setStoreAddress(currentSettings.storeInfo.address);
    setStorePhone(currentSettings.storeInfo.phone);
    setTaxEnabled(currentSettings.taxEnabled);
    setTaxRate(String(currentSettings.taxRate));
    setCurrency(currentSettings.currency);
    setReceiptFooter(currentSettings.receiptFooter);
    setAutoPrint(currentSettings.autoPrint);
  }, [currentSettings]);

  const handleSave = () => {
    // Form Validations
    if (!storeName.trim()) {
      showToast('Store Name cannot be empty', 'error');
      return;
    }
    
    const parsedTaxRate = parseFloat(taxRate);
    if (taxEnabled && (isNaN(parsedTaxRate) || parsedTaxRate < 0 || parsedTaxRate > 100)) {
      showToast('Please enter a valid GST percentage (0-100%)', 'error');
      return;
    }

    dispatch(
      updateSettings({
        storeInfo: {
          name: storeName.trim(),
          address: storeAddress.trim(),
          phone: storePhone.trim(),
        },
        taxEnabled,
        taxRate: isNaN(parsedTaxRate) ? 0 : parsedTaxRate,
        currency,
        receiptFooter: receiptFooter.trim(),
        autoPrint,
      })
    );

    showToast('Settings saved successfully', 'success');
  };

  const handleResetConfirm = async () => {
    setShowResetDialog(false);
    dispatch(resetSettings());
    dispatch(clearInvoices());
    await clearAllStorage();
    showToast('Application reset to factory defaults', 'info');
  };

  const handleBackup = () => {
    setBackupLoading(true);
    setTimeout(() => {
      setBackupLoading(false);
      showToast('Data backup stored securely in cloud simulation', 'success');
    }, 1500);
  };

  const handleRestore = () => {
    setRestoreLoading(true);
    setTimeout(() => {
      setRestoreLoading(false);
      showToast('Mock restore completed. Database hydrated successfully.', 'success');
    }, 1500);
  };

  const currencies = [
    { label: '$ (USD)', value: '$' },
    { label: '₹ (INR)', value: '₹' },
    { label: '€ (EUR)', value: '€' },
    { label: '£ (GBP)', value: '£' },
  ];

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.flex}
    >
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        
        {/* SECTION 1: STORE PROFILE */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Store Details</Text>
          <View style={styles.card}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Store Name</Text>
              <TextInput
                style={styles.input}
                value={storeName}
                onChangeText={setStoreName}
                placeholder="The Artisanal Cup Café"
                placeholderTextColor={colors.text.disabled}
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Store Address</Text>
              <TextInput
                style={styles.input}
                value={storeAddress}
                onChangeText={setStoreAddress}
                placeholder="123 Coffee Lane, Seattle"
                placeholderTextColor={colors.text.disabled}
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Store Phone</Text>
              <TextInput
                style={styles.input}
                value={storePhone}
                onChangeText={setStorePhone}
                placeholder="(206) 555-0100"
                keyboardType="phone-pad"
                placeholderTextColor={colors.text.disabled}
              />
            </View>
          </View>
        </View>

        {/* SECTION 2: BILLING & TAX */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Billing & Taxes</Text>
          <View style={styles.card}>
            <View style={styles.rowItem}>
              <View style={styles.rowLabelContainer}>
                <Landmark size={18} color={colors.text.secondary} />
                <View>
                  <Text style={styles.rowTitle}>Enable GST / Tax</Text>
                  <Text style={styles.rowSubtitle}>Applies tax computations on final receipt</Text>
                </View>
              </View>
              <Switch
                value={taxEnabled}
                onValueChange={setTaxEnabled}
                trackColor={{ false: colors.border, true: colors.primaryLight }}
                thumbColor={taxEnabled ? colors.primary : colors.text.disabled}
              />
            </View>

            {taxEnabled && (
              <View style={[styles.inputGroup, styles.nestedInput]}>
                <Text style={styles.label}>Tax / GST Rate (%)</Text>
                <TextInput
                  style={styles.input}
                  value={taxRate}
                  onChangeText={setTaxRate}
                  keyboardType="numeric"
                  placeholder="8.5"
                  placeholderTextColor={colors.text.disabled}
                />
              </View>
            )}

            <View style={styles.divider} />

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Base Currency Symbol</Text>
              <View style={styles.currencyContainer}>
                {currencies.map((curr) => {
                  const isActive = currency === curr.value;
                  return (
                    <TouchableOpacity
                      key={curr.value}
                      onPress={() => setCurrency(curr.value)}
                      style={[
                        styles.currencyTab,
                        isActive && styles.activeCurrencyTab,
                      ]}
                    >
                      <Text
                        style={[
                          styles.currencyTabText,
                          isActive && styles.activeCurrencyTabText,
                        ]}
                      >
                        {curr.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </View>
        </View>

        {/* SECTION 3: RECEIPT PREFERENCE */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Receipt Design</Text>
          <View style={styles.card}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Footer Custom Message</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={receiptFooter}
                onChangeText={setReceiptFooter}
                placeholder="Thank you for your visit!"
                placeholderTextColor={colors.text.disabled}
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.rowItem}>
              <View style={styles.rowLabelContainer}>
                <ReceiptText size={18} color={colors.text.secondary} />
                <View>
                  <Text style={styles.rowTitle}>Auto-Print Receipt</Text>
                  <Text style={styles.rowSubtitle}>Simulate receipt print when checking out</Text>
                </View>
              </View>
              <Switch
                value={autoPrint}
                onValueChange={setAutoPrint}
                trackColor={{ false: colors.border, true: colors.primaryLight }}
                thumbColor={autoPrint ? colors.primary : colors.text.disabled}
              />
            </View>
          </View>
        </View>

        {/* SECTION 4: DATA UTILITIES */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Maintenance & Backup</Text>
          <View style={styles.card}>
            <View style={styles.rowButtons}>
              <Button
                title="Backup Database"
                onPress={handleBackup}
                variant="outline"
                loading={backupLoading}
                style={styles.utilityButton}
                textStyle={styles.utilityButtonText}
              />
              <Button
                title="Restore Database"
                onPress={handleRestore}
                variant="outline"
                loading={restoreLoading}
                style={styles.utilityButton}
                textStyle={styles.utilityButtonText}
              />
            </View>

            <View style={styles.divider} />

            <TouchableOpacity
              onPress={() => setShowResetDialog(true)}
              style={styles.resetButton}
            >
              <RefreshCcw size={16} color={colors.error} />
              <Text style={styles.resetButtonText}>Reset All Application Data</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Action Button */}
        <Button
          title="Save Settings"
          onPress={handleSave}
          variant="primary"
          style={styles.saveBtn}
        />

        {/* App Version Info */}
        <View style={styles.footerInfo}>
          <Text style={styles.versionText}>POS Billing App v1.0.0 (Production Build)</Text>
          <Text style={styles.authorText}>Strict TS • Redux Toolkit • AsyncStorage</Text>
        </View>

        {/* Modals */}
        <ConfirmationDialog
          visible={showResetDialog}
          title="Factory Reset Application?"
          message="This action will delete all active configurations, custom shop settings, and your entire billing/checkout history. This action is irreversible."
          confirmLabel="Reset Everything"
          cancelLabel="Cancel"
          variant="danger"
          onConfirm={handleResetConfirm}
          onCancel={() => setShowResetDialog(false)}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.giant,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionHeader: {
    ...textStyles.captionMedium,
    color: colors.text.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
    marginLeft: spacing.xs,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1,
  },
  inputGroup: {
    marginBottom: spacing.md,
  },
  nestedInput: {
    marginTop: spacing.sm,
    paddingLeft: spacing.lg,
    borderLeftWidth: 2,
    borderLeftColor: colors.primaryLight,
  },
  label: {
    ...textStyles.captionMedium,
    color: colors.text.secondary,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    color: colors.text.primary,
    ...textStyles.body,
    backgroundColor: colors.background,
  },
  textArea: {
    height: 72,
    textAlignVertical: 'top',
    paddingVertical: spacing.sm,
  },
  divider: {
    height: 1,
    backgroundColor: colors.divider,
    marginVertical: spacing.md,
  },
  rowItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },
  rowTitle: {
    ...textStyles.bodyBold,
    color: colors.text.primary,
  },
  rowSubtitle: {
    ...textStyles.caption,
    color: colors.text.muted,
  },
  currencyContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xxs,
  },
  currencyTab: {
    flex: 1,
    minWidth: 70,
    height: 40,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  activeCurrencyTab: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  currencyTabText: {
    ...textStyles.captionMedium,
    color: colors.text.secondary,
  },
  activeCurrencyTabText: {
    color: colors.primary,
    fontWeight: '600',
  },
  rowButtons: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  utilityButton: {
    flex: 1,
    height: 40,
    borderColor: colors.border,
  },
  utilityButtonText: {
    ...textStyles.captionMedium,
    color: colors.text.primary,
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  resetButtonText: {
    ...textStyles.bodyBold,
    color: colors.error,
  },
  saveBtn: {
    marginTop: spacing.md,
  },
  footerInfo: {
    marginTop: spacing.giant,
    alignItems: 'center',
    gap: spacing.xxs,
  },
  versionText: {
    ...textStyles.small,
    color: colors.text.muted,
  },
  authorText: {
    ...textStyles.small,
    color: colors.text.disabled,
  },
});
