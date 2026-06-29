import React from 'react';
import { Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ShoppingBag, History, Settings as SettingsIcon } from 'lucide-react-native';

import { BillingScreen } from '../screens/BillingScreen';
import { HistoryScreen } from '../screens/HistoryScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { ReceiptScreen } from '../screens/ReceiptScreen';

import { BottomTabParamList, RootStackParamList } from './types';
import { colors, spacing, textStyles } from '../theme';

const Tab = createBottomTabNavigator<BottomTabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

const BillingIcon = ({ color, size }: { color: string; size: number }) => (
  <ShoppingBag size={size} color={color} />
);
const HistoryIcon = ({ color, size }: { color: string; size: number }) => (
  <History size={size} color={color} />
);
const SettingsIconTab = ({ color, size }: { color: string; size: number }) => (
  <SettingsIcon size={size} color={color} />
);

const TabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.text.muted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          height: Platform.OS === 'ios' ? 88 : 64,
          paddingBottom: Platform.OS === 'ios' ? 28 : spacing.sm,
          paddingTop: spacing.sm,
        },
        tabBarLabelStyle: {
          ...textStyles.captionMedium,
          marginTop: 2,
        },
        headerStyle: {
          backgroundColor: colors.surface,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
          shadowOpacity: 0, // Remove iOS header shadow
          elevation: 0, // Remove Android header shadow
        },
        headerTitleStyle: {
          ...textStyles.title,
          fontWeight: '700',
          color: colors.text.primary,
        },
      }}
    >
      <Tab.Screen
        name="BillingTab"
        component={BillingScreen}
        options={{
          title: 'Register',
          headerTitle: 'Register Billing',
          tabBarLabel: 'Register',
          tabBarIcon: BillingIcon,
        }}
      />
      <Tab.Screen
        name="HistoryTab"
        component={HistoryScreen}
        options={{
          title: 'Invoices',
          headerTitle: 'Billing History',
          tabBarLabel: 'Invoices',
          tabBarIcon: HistoryIcon,
        }}
      />
      <Tab.Screen
        name="SettingsTab"
        component={SettingsScreen}
        options={{
          title: 'Settings',
          headerTitle: 'POS Settings',
          tabBarLabel: 'Settings',
          tabBarIcon: SettingsIconTab,
        }}
      />
    </Tab.Navigator>
  );
};

export const RootNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.surface,
        },
        headerTitleStyle: {
          ...textStyles.title,
          fontWeight: '700',
          color: colors.text.primary,
        },
        headerTintColor: colors.primary,
        headerBackTitle: '',
      }}
    >
      <Stack.Screen
        name="MainTabs"
        component={TabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ReceiptPreview"
        component={ReceiptScreen}
        options={{
          title: 'Receipt Preview',
          headerTitle: 'Customer Receipt',
          presentation: 'modal',
        }}
      />
    </Stack.Navigator>
  );
};
