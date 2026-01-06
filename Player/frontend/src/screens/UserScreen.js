import React, { useEffect, useState } from "react";
import { FlatList, ActivityIndicator, RefreshControl, Alert, View, Text, StyleSheet } from "react-native";
import UserCard from "../components/UserCard";
import apiClient from "../services/api";
import { Container } from "../styles/UserStyles";
import AsyncStorage from "@react-native-async-storage/async-storage";

const UsersScreen = ({ navigation }) => {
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

  const fetchUsers = async () => {
    if (!userId) return;
    try {
      const response = await apiClient.get(`/api/nonFriends/${userId}`);
      setUsers(response.data || []);
    } catch (error) {
      console.error("Error fetching users:", error);
      Alert.alert("Error", "Failed to load users. Please try again.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    if (userId) {
      fetchUsers();
    }
  }, [userId]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchUsers();
  };

  const handleAddFriend = async (friendId) => {
    if (!userId) return;
    try {
      await apiClient.put(`/api/${friendId}/request`, { userId: userId });
      Alert.alert("Success", "Friend request sent!");
      fetchUsers(); // Refresh the list
    } catch (error) {
      console.error("Error sending friend request:", error);
      Alert.alert("Error", "Failed to send friend request. Please try again.");
    }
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
          <UserCard
            user={item}
            onButtonPress={handleAddFriend}
            buttonLabel="Add Friend"
            showButton={true}
          />
        )}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.centerContainer}>
            <Text style={styles.emptyText}>No users available</Text>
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

export default UsersScreen;
