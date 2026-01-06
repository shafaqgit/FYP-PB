import React, { useEffect, useState } from "react";
import { FlatList, ActivityIndicator, RefreshControl, Alert, View, Text, StyleSheet } from "react-native";
import UserCard from "../components/UserCard";
import apiClient from "../services/api";
import { Container } from "../styles/UserStyles";
import AsyncStorage from "@react-native-async-storage/async-storage";

const FriendScreen = ({ navigation }) => {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const getUserId = async () => {
      try {
        const storedUserId = await AsyncStorage.getItem("userId");
        if (storedUserId) {
          setUserId(storedUserId);
        } else {
          Alert.alert("Error", "Please login first");
          navigation.navigate("Login");
        }
      } catch (error) {
        console.error("Error getting user ID:", error);
        Alert.alert("Error", "Failed to get user information");
      }
    };
    getUserId();
  }, [navigation]);

  const fetchFriends = async () => {
    if (!userId) return;
    try {
      const response = await apiClient.get(`/api/friends/${userId}`);
      setUsers(response.data || []);
    } catch (error) {
      console.error("Error fetching friends:", error);
      Alert.alert("Error", "Failed to load friends. Please try again.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    if (userId) {
      fetchFriends();
    }
  }, [userId]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchFriends();
  };

  if (isLoading && !isRefreshing) {
    return (
      <Container>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" />
        </View>
      </Container>
    );
  }

  return (
    <Container>
      <FlatList
        data={users}
        keyExtractor={(item) => item._id || item.id}
        renderItem={({ item }) => (
          <UserCard user={item} showButton={false} />
        )}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.centerContainer}>
            <Text style={styles.emptyText}>No friends yet</Text>
          </View>
        }
      />
    </Container>
  );
};

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 100,
  },
  emptyText: {
    fontSize: 18,
    color: "#666",
  },
});

export default FriendScreen;
