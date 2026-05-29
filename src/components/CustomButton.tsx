import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  StyleProp
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

interface CustomButtonProps {
  title: string;
  onPress: () => void;
  type?: 'primary' | 'secondary' | 'outline' | 'text' | 'danger';
  icon?: keyof typeof MaterialIcons.glyphMap;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export const CustomButton: React.FC<CustomButtonProps> = ({
  title,
  onPress,
  type = 'primary',
  icon,
  loading = false,
  disabled = false,
  style,
  textStyle
}) => {
  const getButtonStyles = (): ViewStyle => {
    return StyleSheet.flatten([
      styles.button,
      type === 'primary' && styles.primaryButton,
      type === 'secondary' && styles.secondaryButton,
      type === 'outline' && styles.outlineButton,
      type === 'text' && styles.textButton,
      type === 'danger' && styles.dangerButton,
      disabled && styles.disabledButton,
      style
    ]);
  };

  const getTextStyle = (): TextStyle => {
    return StyleSheet.flatten([
      styles.text,
      type === 'primary' && styles.primaryText,
      type === 'secondary' && styles.secondaryText,
      type === 'outline' && styles.outlineText,
      type === 'text' && styles.textBtnText,
      type === 'danger' && styles.primaryText,
      disabled && styles.disabledText,
      textStyle
    ]);
  };

  const getIconColor = (): string => {
    if (disabled) return '#A0AEC0';
    switch (type) {
      case 'primary':
      case 'danger':
        return '#FFFFFF';
      case 'secondary':
        return '#FFFFFF';
      case 'outline':
        return '#2B6CB0';
      case 'text':
        return '#2B6CB0';
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      style={getButtonStyles()}
      onPress={onPress}
      disabled={disabled || loading}
    >
      {loading ? (
        <ActivityIndicator size="small" color={getIconColor()} />
      ) : (
        <>
          {icon && (
            <MaterialIcons
              name={icon}
              size={18}
              color={getIconColor()}
              style={styles.icon}
            />
          )}
          <Text style={getTextStyle()}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 24,
    minHeight: 48,
    marginVertical: 4,
  },
  primaryButton: {
    backgroundColor: '#2B6CB0', // Premium Marin Blue
    elevation: 2,
    shadowColor: '#2B6CB0',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  secondaryButton: {
    backgroundColor: '#DD6B20', // Günbatımı Turuncusu
    elevation: 2,
    shadowColor: '#DD6B20',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  outlineButton: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: '#2B6CB0',
  },
  textButton: {
    backgroundColor: 'transparent',
    paddingHorizontal: 12,
  },
  dangerButton: {
    backgroundColor: '#E53E3E',
    elevation: 2,
  },
  disabledButton: {
    backgroundColor: '#E2E8F0',
    borderColor: '#E2E8F0',
    elevation: 0,
    shadowOpacity: 0,
  },
  text: {
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  primaryText: {
    color: '#FFFFFF',
  },
  secondaryText: {
    color: '#FFFFFF',
  },
  outlineText: {
    color: '#2B6CB0',
  },
  textBtnText: {
    color: '#2B6CB0',
  },
  disabledText: {
    color: '#A0AEC0',
  },
  icon: {
    marginRight: 8,
  },
});
