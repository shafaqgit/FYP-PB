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
  Image,
  ActivityIndicator,
  Alert,
} from "react-native";
import { COLORS } from "../config/constants";
import apiClient from "../services/api";
import AsyncStorage from "@react-native-async-storage/async-storage";

const Login = ({ navigation }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiClient.post("/api/player/signin", {
        email: email.trim(),
        password: password.trim(),
      });

      if (response.data && response.data.token) {
        // Store token and user data
        await AsyncStorage.setItem("token", response.data.token);
        await AsyncStorage.setItem("user", JSON.stringify(response.data.user));
        await AsyncStorage.setItem("userId", response.data.user._id);

        Alert.alert("Success", "Login successful!", [
          {
            text: "OK",
            onPress: () => navigation.navigate("List"),
          },
        ]);
      } else {
        Alert.alert("Error", "Invalid response from server");
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Login failed. Please try again.";
      Alert.alert("Error", errorMessage);
      console.error("Login error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.textStyle}>WELCOME</Text>
      <Animated.Image
        style={[styles.logo, { transform: [{ rotate: rotateData }] }]}
        source={require("../../assets/images/coding.png")}
        resizeMode="contain"
      />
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

      <TouchableHighlight
        onPress={handleLogin}
        disabled={isLoading}
        style={[styles.buttonStyle, isLoading && styles.buttonDisabled]}
        underlayColor={COLORS.SUCCESS}
      >
        {isLoading ? (
          <ActivityIndicator color={COLORS.WHITE} />
        ) : (
          <Text style={styles.buttonTextStyle}>LOGIN</Text>
        )}
      </TouchableHighlight>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.PRIMARY,
    padding: 20,
  },
  logo: {
    width: 200,
    height: 200,
    marginBottom: 40,
  },
  inputContainer: {
    flexDirection: "row",
    marginHorizontal: 40,
    alignItems: "center",
    padding: 10,
    borderWidth: 2,
    borderRadius: 35,
    shadowOpacity: 0.2,
    marginBottom: 20,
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

export default Login;
