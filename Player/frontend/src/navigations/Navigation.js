import { createStackNavigator } from "react-navigation-stack";
import { createAppContainer } from "react-navigation";
import Login from "../screens/Login";
import Register from "../screens/Register";
import Welcome from "../screens/Welcome";
import List from "../screens/List";
import SampleForm from "../screens/SampleForm";
import UsersScreen from "../screens/UserScreen";
import FriendReqsScreen from "../screens/FriendReqScreen";
import FriendScreen from "../screens/FriendScreen";
import { COLORS } from "../config/constants";

const stackNavigatorOptions = {
  headerShown: true,
  headerStyle: {
    backgroundColor: COLORS.PRIMARY,
  },
  headerTintColor: "white",
  headerTitleStyle: {
    fontFamily: "Roboto-Bold",
  },
};

const AppNavigator = createStackNavigator(
  {
    Welcome: {
      screen: Welcome,
      navigationOptions: {
        headerShown: false,
      },
    },
    Register: {
      screen: Register,
      navigationOptions: {
        title: "Register",
      },
    },
    Login: {
      screen: Login,
      navigationOptions: {
        title: "Login",
      },
    },
    List: {
      screen: List,
      navigationOptions: {
        title: "Topic List",
      },
    },
    Friends: {
      screen: FriendScreen,
      navigationOptions: {
        title: "Friends List",
      },
    },
    Users: {
      screen: UsersScreen,
      navigationOptions: {
        title: "Users",
      },
    },
    FriendReq: {
      screen: FriendReqsScreen,
      navigationOptions: {
        title: "Friend Requests",
      },
    },
    SampleForm: {
      screen: SampleForm,
      navigationOptions: {
        title: "Sample Form",
      },
    },
  },
  {
    defaultNavigationOptions: stackNavigatorOptions,
  }
);

export default createAppContainer(AppNavigator);
