import React, { useState, useRef, useEffect } from "react";
import Ionicons from "@expo/vector-icons/Ionicons";
import {
  TextInput,
  StyleSheet,
  View,
  Animated,
  Easing,
  TouchableHighlight,
  Text,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { COLORS, API_CONFIG } from "../config/constants";
import apiClient from "../services/api";

const Register = ({ navigation }) => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [contact, setContact] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const rotateValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Start continuous rotation animation
    const startRotation = () => {
      rotateValue.setValue(0);
      Animated.timing(rotateValue, {
        toValue: 1,
        duration: 5000,
        easing: Easing.linear,
        useNativeDriver: true,
      }).start(() => startRotation());
    };
    startRotation();
  }, [rotateValue]);

  const rotateData = rotateValue.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  const validateForm = () => {
    if (!firstName.trim() || !lastName.trim() || !email.trim() || !password.trim()) {
      Alert.alert("Error", "Please fill in all required fields");
      return false;
    }
    if (password.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters");
      return false;
    }
    if (contact && !/^\d+$/.test(contact)) {
      Alert.alert("Error", "Contact must be a valid number");
      return false;
    }
    return true;
  };

  const registerUser = async () => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiClient.post("/api/signup", {
        firstName,
        lastName,
        email,
        password,
        contact: contact || undefined,
      });

      if (response.data) {
        Alert.alert("Success", "Registration successful!", [
          { text: "OK", onPress: () => navigation.navigate("Login") },
        ]);
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Registration failed. Please try again.";
      Alert.alert("Error", errorMessage);
      console.error("Registration error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContainer}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.container}>
        <Text style={styles.textStyle}>REGISTRATION</Text>
        <Animated.Image
          style={[styles.logo, { transform: [{ rotate: rotateData }] }]}
          source={require("../../assets/images/coding.png")}
          resizeMode="contain"
        />
        <View style={styles.inputContainer}>
          <Ionicons name="md-person" size={32} color={COLORS.BLACK} />
          <TextInput
            placeholder="First Name"
            placeholderTextColor={COLORS.LIGHT_GREY}
            value={firstName}
            onChangeText={setFirstName}
            style={styles.input}
            autoCapitalize="words"
          />
        </View>
        <View style={styles.inputContainer}>
          <Ionicons name="md-person" size={32} color={COLORS.BLACK} />
          <TextInput
            placeholder="Last Name"
            placeholderTextColor={COLORS.LIGHT_GREY}
            value={lastName}
            onChangeText={setLastName}
            style={styles.input}
            autoCapitalize="words"
          />
        </View>
        <View style={styles.inputContainer}>
          <Ionicons name="md-mail" size={32} color={COLORS.BLACK} />
          <TextInput
            placeholder="Email"
            placeholderTextColor={COLORS.LIGHT_GREY}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.input}
          />
        </View>
        <View style={styles.inputContainer}>
          <Ionicons name="md-key" size={32} color={COLORS.BLACK} />
          <TextInput
            placeholder="Password"
            placeholderTextColor={COLORS.LIGHT_GREY}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            style={styles.input}
          />
        </View>
        <View style={styles.inputContainer}>
          <Ionicons name="md-call" size={32} color={COLORS.BLACK} />
          <TextInput
            placeholder="Contact (Optional)"
            placeholderTextColor={COLORS.LIGHT_GREY}
            value={contact}
            onChangeText={setContact}
            keyboardType="phone-pad"
            style={styles.input}
          />
        </View>

        <TouchableHighlight
          onPress={registerUser}
          disabled={isLoading}
          style={[styles.buttonStyle, isLoading && styles.buttonDisabled]}
          underlayColor={COLORS.SUCCESS}
        >
          {isLoading ? (
            <ActivityIndicator color={COLORS.WHITE} />
          ) : (
            <Text style={styles.buttonTextStyle}>REGISTER</Text>
          )}
        </TouchableHighlight>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.PRIMARY,
    padding: 20,
    paddingTop: 40,
  },
  logo: {
    width: 150,
    height: 150,
    marginBottom: 30,
  },
  inputContainer: {
    flexDirection: "row",
    marginHorizontal: 40,
    alignItems: "center",
    padding: 10,
    borderWidth: 2,
    borderRadius: 35,
    shadowOpacity: 0.2,
    marginBottom: 15,
    backgroundColor: COLORS.WHITE,
    shadowColor: COLORS.BLACK,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 3,
  },
  input: {
    padding: 2,
    flex: 1,
    marginLeft: 10,
    fontFamily: "Roboto-Light",
    color: COLORS.BLACK,
    fontSize: 20,
  },
  textStyle: {
    marginBottom: 30,
    fontFamily: "Roboto-Black",
    color: COLORS.BEIGE,
    fontSize: 40,
    textAlign: "center",
  },
  buttonStyle: {
    backgroundColor: COLORS.SUCCESS,
    height: 55,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 35,
    marginHorizontal: 20,
    marginVertical: 10,
    borderWidth: 1,
    minWidth: 250,
    shadowOpacity: 0.3,
    shadowColor: COLORS.BLACK,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 3,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonTextStyle: {
    fontFamily: "Roboto-Black",
    fontSize: 20,
    padding: 5,
    color: COLORS.WHITE,
    textAlign: "center",
  },
});

export default Register;
