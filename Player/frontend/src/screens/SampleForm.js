import React from "react";
import { TextInput, Text, Button, Alert, View, StyleSheet, ScrollView } from "react-native";
import * as yup from "yup";
import { Formik } from "formik";
import { LogBox } from "react-native";
import { COLORS } from "../config/constants";

// Suppress specific warnings instead of disabling all
LogBox.ignoreLogs(["Warning: ..."]);

const SampleForm = () => {
  const validationSchema = yup.object().shape({
    firstname: yup.string().required("Please, provide your first name!"),
    lastname: yup.string().required("Please, provide your last name!"),
    email: yup.string().email("Invalid email").required("Email is required"),
    contact: yup
      .string()
      .matches(/^\d+$/, "Contact must be a valid number")
      .required("Contact is required"),
    password: yup
      .string()
      .min(4, "Password must be at least 4 characters")
      .max(10, "Password should not exceed 10 chars.")
      .required("Password is required"),
  });

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <Formik
        initialValues={{
          firstname: "",
          lastname: "",
          email: "",
          password: "",
          contact: "",
        }}
        validationSchema={validationSchema}
        onSubmit={(values) => {
          Alert.alert("Form Submitted", JSON.stringify(values, null, 2));
        }}
      >
        {({
          values,
          handleChange,
          errors,
          setFieldTouched,
          touched,
          isValid,
          handleSubmit,
        }) => (
          <View style={styles.formContainer}>
            <TextInput
              value={values.firstname}
              style={styles.input}
              onChangeText={handleChange("firstname")}
              onBlur={() => setFieldTouched("firstname")}
              placeholder="First Name"
              placeholderTextColor={COLORS.LIGHT_GREY}
            />
            {touched.firstname && errors.firstname && (
              <Text style={styles.errorText}>{errors.firstname}</Text>
            )}

            <TextInput
              value={values.lastname}
              style={styles.input}
              onChangeText={handleChange("lastname")}
              onBlur={() => setFieldTouched("lastname")}
              placeholder="Last Name"
              placeholderTextColor={COLORS.LIGHT_GREY}
            />
            {touched.lastname && errors.lastname && (
              <Text style={styles.errorText}>{errors.lastname}</Text>
            )}

            <TextInput
              value={values.email}
              style={styles.input}
              onChangeText={handleChange("email")}
              onBlur={() => setFieldTouched("email")}
              placeholder="E-mail"
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor={COLORS.LIGHT_GREY}
            />
            {touched.email && errors.email && (
              <Text style={styles.errorText}>{errors.email}</Text>
            )}

            <TextInput
              value={values.password}
              style={styles.input}
              onChangeText={handleChange("password")}
              placeholder="Password"
              onBlur={() => setFieldTouched("password")}
              secureTextEntry={true}
              placeholderTextColor={COLORS.LIGHT_GREY}
            />
            {touched.password && errors.password && (
              <Text style={styles.errorText}>{errors.password}</Text>
            )}

            <TextInput
              value={values.contact}
              style={styles.input}
              onChangeText={handleChange("contact")}
              onBlur={() => setFieldTouched("contact")}
              placeholder="Contact"
              keyboardType="phone-pad"
              placeholderTextColor={COLORS.LIGHT_GREY}
            />
            {touched.contact && errors.contact && (
              <Text style={styles.errorText}>{errors.contact}</Text>
            )}

            <Button
              color={COLORS.SECONDARY}
              title="Submit"
              disabled={!isValid}
              onPress={handleSubmit}
            />
          </View>
        )}
      </Formik>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
  },
  formContainer: {
    padding: 20,
    backgroundColor: COLORS.WHITE,
  },
  input: {
    borderWidth: 1,
    borderColor: "#4e4e4e",
    padding: 12,
    marginBottom: 5,
    borderRadius: 5,
    fontSize: 16,
  },
  errorText: {
    fontSize: 12,
    color: "#FF0D10",
    marginBottom: 10,
  },
});

export default SampleForm;
