// API Configuration
// Use environment variables with fallback
// For production, set EXPO_PUBLIC_API_URL and EXPO_PUBLIC_SOCKET_URL in .env file
const getBaseURL = () => {
  // Check for environment variable first
  if (typeof process !== 'undefined' && process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }
  // Default fallback - update this to your server IP or use localhost for development
  // For physical device testing, use your computer's local IP address
  return "http://192.168.42.232:3000"; // Change to localhost:3000 for emulator
};

const getSocketURL = () => {
  // Check for environment variable first
  if (typeof process !== 'undefined' && process.env.EXPO_PUBLIC_SOCKET_URL) {
    return process.env.EXPO_PUBLIC_SOCKET_URL;
  }
  // Default fallback - update this to your server IP or use localhost for development
  return "http://192.168.42.232:8080"; // Change to localhost:8080 for emulator
};

export const API_CONFIG = {
  BASE_URL: getBaseURL(),
  SOCKET_URL: getSocketURL(),
};

// App Constants
export const APP_CONSTANTS = {
  DEFAULT_USER_IMAGE: require("../../assets/images/user.png"),
};

// Colors
export const COLORS = {
  PRIMARY: "#3486A7",
  SECONDARY: "#2596be",
  SUCCESS: "green",
  WHITE: "#ffffff",
  BLACK: "#000000",
  BEIGE: "beige",
  GREY: "#cccccc",
  LIGHT_GREY: "#666666",
  DARK_GREY: "#333333",
};

