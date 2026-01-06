import React, { useEffect, useRef } from "react";
import { Text, View, StyleSheet, Button } from "react-native";
import io from "socket.io-client";
import { API_CONFIG } from "../config/constants";

const Welcome = ({ navigation }) => {
  const socketRef = useRef(null);

  useEffect(() => {
    // Initialize socket connection
    socketRef.current = io(API_CONFIG.SOCKET_URL);

    // Set up socket event listeners
    socketRef.current.on("hello", (arg) => {
      console.log("Socket message:", arg);
    });

    socketRef.current.emit("howdy", "Stranger");

    // Cleanup on unmount
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome Screen</Text>
      <View style={styles.buttonContainer}>
        <Button
          onPress={() => navigation.navigate("Login")}
          title="To Login Screen"
          color={styles.buttonColor.color}
        />
        <Button
          onPress={() => navigation.navigate("Users")}
          title="To Display Available Users"
          color={styles.buttonColor.color}
        />
        <Button
          onPress={() => navigation.navigate("FriendReq")}
          title="To Display all Friend Requests"
          color={styles.buttonColor.color}
        />
        <Button
          onPress={() => navigation.navigate("Friends")}
          title="To Display all Friends"
          color={styles.buttonColor.color}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#3486A7",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontFamily: "Roboto-Black",
    fontSize: 24,
    color: "#ffffff",
    marginBottom: 30,
  },
  buttonContainer: {
    width: "100%",
    gap: 15,
  },
  buttonColor: {
    color: "#ffffff",
  },
});

export default Welcome;

