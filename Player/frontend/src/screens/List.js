import React, { useState, useEffect } from "react";
import {
  SafeAreaView,
  StyleSheet,
  View,
  Image,
  Text,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from "react-native";

const List = () => {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    getListPhotos();
  }, []);

  const getListPhotos = async () => {
    try {
      const apiURL = "https://jsonplaceholder.typicode.com/photos";
      const response = await fetch(apiURL);
      const resJSON = await response.json();
      setData(resJSON);
    } catch (error) {
      console.error("API ERROR", error);
      Alert.alert("Error", "Failed to load data. Please try again.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    getListPhotos();
  };

  const renderItem = ({ item, index }) => {
    return (
      <View style={styles.item}>
        <Image
          style={styles.image}
          source={{ uri: item.url }}
          resizeMode="cover"
        />
        <View style={styles.wrapText}>
          <Text style={styles.textStyle}>
            {index + 1}. {item.title}
          </Text>
        </View>
      </View>
    );
  };

  const renderEmpty = () => {
    if (isLoading) {
      return (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" />
        </View>
      );
    }
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyText}>No data available</Text>
      </View>
    );
  };
  return (
    <SafeAreaView style={styles.container}>
      <Image
        source={require("../../assets/images/bg.jpg")}
        style={StyleSheet.absoluteFillObject}
        blurRadius={70}
      />
      <FlatList
        data={data}
        keyExtractor={(item) => `key-${item.id}`}
        renderItem={renderItem}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    padding: 10,
    flexGrow: 1,
  },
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
  textStyle: {
    fontSize: 18,
    color: "#333",
  },
  image: {
    width: 100,
    height: 100,
    borderRadius: 20,
  },
  wrapText: {
    flex: 1,
    marginLeft: 10,
    justifyContent: "center",
  },
  item: {
    flexDirection: "row",
    marginBottom: 20,
    borderRadius: 10,
    backgroundColor: "white",
    shadowColor: "grey",
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    padding: 10,
    elevation: 5,
  },
});

export default List;
