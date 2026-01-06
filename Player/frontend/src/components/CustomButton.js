import React from "react";
import { Text, TouchableOpacity, StyleSheet } from "react-native";
import { COLORS } from "../config/constants";

const CustomButton = ({ label, onPress, disabled = false, style, textStyle }) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={disabled ? 1 : 0.7}
      style={[styles.button, disabled && styles.buttonDisabled, style]}
    >
      <Text style={[styles.buttonText, disabled && styles.buttonTextDisabled, textStyle]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    backgroundColor: COLORS.SECONDARY,
    padding: 5,
    borderRadius: 10,
    marginBottom: 10,
    width: 100,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonDisabled: {
    backgroundColor: COLORS.GREY,
    opacity: 0.6,
  },
  buttonText: {
    textAlign: "center",
    fontWeight: "700",
    fontSize: 16,
    color: COLORS.WHITE,
  },
  buttonTextDisabled: {
    color: COLORS.DARK_GREY,
  },
});

export default CustomButton;