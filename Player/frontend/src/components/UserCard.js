import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import CustomButton from "./CustomButton";
import {
  Container,
  Card,
  UserInfo,
  UserImgWrapper,
  UserImg,
  UserInfoText,
  UserName,
  PostTime,
  UserText,
  TextSection,
} from "../styles/UserStyles";
import { APP_CONSTANTS } from "../config/constants";

const UserCard = ({ user, onButtonPress, buttonLabel, showButton = true }) => {
  return (
    <Card>
      <UserInfo>
        <UserImgWrapper>
          <UserImg source={APP_CONSTANTS.DEFAULT_USER_IMAGE} />
        </UserImgWrapper>
        <TextSection>
          <UserInfoText>
            <UserName>{user.userfirstName || user.firstName || "Unknown"}</UserName>
            <PostTime>{user.updatedAt || ""}</PostTime>
          </UserInfoText>
          <UserText>{user.email || ""}</UserText>
          {showButton && buttonLabel && (
            <CustomButton label={buttonLabel} onPress={() => onButtonPress(user._id || user.id)} />
          )}
        </TextSection>
      </UserInfo>
    </Card>
  );
};

export default UserCard;

