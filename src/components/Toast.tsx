import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import { Animated, StyleSheet, Text, View, Platform } from 'react-native';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react-native';
import { colors, spacing, textStyles } from '../theme';

type ToastType = 'success' | 'error' | 'info';

interface ToastContextType {
  showToast: (message: string, type?: ToastType, duration?: number) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState('');
  const [type, setType] = useState<ToastType>('success');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Animation values
  const animatedValue = useRef(new Animated.Value(0)).current;

  const showToast = (msg: string, toastType: ToastType = 'success', duration: number = 2500) => {
    // Clear previous timer
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    setMessage(msg);
    setType(toastType);
    setVisible(true);

    // Slide/Fade In Animation
    Animated.spring(animatedValue, {
      toValue: 1,
      useNativeDriver: true,
      tension: 50,
      friction: 8,
    }).start();

    // Set auto-hide timer
    timerRef.current = setTimeout(() => {
      hideToast();
    }, duration);
  };

  const hideToast = () => {
    Animated.timing(animatedValue, {
      toValue: 0,
      duration: 250,
      useNativeDriver: true,
    }).start(() => {
      setVisible(false);
    });
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const getToastStyles = () => {
    switch (type) {
      case 'error':
        return {
          bg: colors.errorLight,
          border: colors.error,
          icon: <AlertCircle size={20} color={colors.error} />,
        };
      case 'info':
        return {
          bg: colors.primaryLight,
          border: colors.primary,
          icon: <Info size={20} color={colors.primary} />,
        };
      case 'success':
      default:
        return {
          bg: colors.successLight,
          border: colors.success,
          icon: <CheckCircle2 size={20} color={colors.success} />,
        };
    }
  };

  const toastTheme = getToastStyles();

  // Slide down from top of the screen (safely below status bar)
  const translateY = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [-100, 0],
  });

  const opacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {visible && (
        <Animated.View
          style={[
            styles.toastContainer,
            {
              backgroundColor: toastTheme.bg,
              borderColor: toastTheme.border,
              transform: [{ translateY }],
              opacity,
            },
          ]}
        >
          <View style={styles.contentRow}>
            {toastTheme.icon}
            <Text style={styles.toastText} numberOfLines={2}>
              {message}
            </Text>
          </View>
        </Animated.View>
      )}
    </ToastContext.Provider>
  );
};

const styles = StyleSheet.create({
  toastContainer: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : 30, // Position safely relative to status bar
    left: spacing.lg,
    right: spacing.lg,
    borderWidth: 1,
    borderRadius: 8,
    padding: spacing.md,
    zIndex: 9999,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 6,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  toastText: {
    ...textStyles.bodyBold,
    color: colors.text.primary,
    flex: 1,
  },
});
