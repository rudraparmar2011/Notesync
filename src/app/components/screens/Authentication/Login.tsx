import React, { useEffect, useState } from "react";
import { View, TextInput, Text, TouchableOpacity, StyleSheet, Image, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { getAuth } from 'firebase/auth';
import { signInWithEmailAndPassword, sendEmailVerification } from 'firebase/auth';
import { saveUserCredentials, getUserCredentials, clearUserCredentials } from '../../Cookies/saveCookie';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { RootStackParamList } from '../../Navigation/types';

const LoginScreen = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [usernameFocused, setUsernameFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  const auth = getAuth();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  const handleLogin = async () => {
    try {
      const { email, password } = formData;

      if (!email || !password) {
        Alert.alert('Error', 'Please fill in all fields');
        return;
      }

      const userCredential = await signInWithEmailAndPassword(auth, email, password);

      if (!userCredential.user.emailVerified) {
        Alert.alert(
          "Email Not Verified",
          "Please verify your email before logging in. Check your inbox for the verification link.",
          [
            {
              text: "Resend Email",
              onPress: async () => {
                try {
                  await sendEmailVerification(userCredential.user);
                  Alert.alert("Success", "Verification email has been resent");
                } catch (error) {
                  Alert.alert("Error", "Failed to resend verification email");
                }
              },
            },
            {
              text: "OK",
              style: "cancel"
            }
          ]
        );
        return;
      }

      if (userCredential.user) {
        try {
          await saveUserCredentials(email, password);

          Alert.alert(
            "Success",
            "Logged in successfully!",
            [
              {
                text: "OK",
                onPress: async () => {
                  navigation.reset({
                    index: 0,
                    routes: [{ name: "Home" as never }], // Replace with the Home screen
                  });
                },
              },
            ]
          );
        } catch (saveError) {
          console.error('Error saving credentials:', saveError);
          Alert.alert(
            "Warning",
            "Logged in successfully but failed to save credentials for auto-login.",
            [
              {
                text: "OK",
                onPress: () => navigation.reset({
                  index: 0,
                  routes: [{ name: "Home" as never }], // Replace with the Home screen
                }),
              },
            ]
          );
        }
      }
    } catch (error: any) {
      switch (error.code) {
        case 'auth/invalid-email':
          Alert.alert('Error', 'Invalid email address');
          break;
        case 'auth/user-disabled':
          Alert.alert('Error', 'This account has been disabled');
          break;
        case 'auth/user-not-found':
          Alert.alert('Error', 'No account found with this email');
          break;
        case 'auth/wrong-password':
          Alert.alert('Error', 'Incorrect password');
          break;
        default:
          Alert.alert('Error', 'An error occurred during login');
          break;
      }
      console.error(error);
    }
  };

  useEffect(() => {
    const checkSavedCredentials = async () => {
      const savedCredentials = await getUserCredentials();
      if (savedCredentials) {
        try {
          const userCredential = await signInWithEmailAndPassword(
            auth,
            savedCredentials.email,
            savedCredentials.password
          );

          if (userCredential.user) {
            console.log('Auto-login successful');
            navigation.reset({
              index: 0,
              routes: [{ name: "Home" as never }], 
            }); 
          }
        } catch (error) {
          console.error('Auto-login failed:', error);
          await clearUserCredentials();
        }
      }
    };

    checkSavedCredentials();
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.loginCard}>
        <Image source={require('../../../assets/Notesync.jpg')} style={styles.image} />
        <Text style={styles.welcomeText}>Welcome Back</Text>
        <Text style={styles.loginPrompt}>Enter your credential for login</Text>

        <View style={[styles.inputContainer, usernameFocused && styles.inputContainerFocused]}>
          <Ionicons name="person-outline" size={20} color="#07447c" />
          <TextInput
            placeholder="Email"
            style={styles.input}
            onFocus={() => setUsernameFocused(true)}
            onBlur={() => setUsernameFocused(false)}
            value={formData.email}
            onChangeText={(text) => setFormData({...formData, email: text})}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        <View style={[styles.inputContainer, passwordFocused && styles.inputContainerFocused]}>
          <Ionicons name="lock-closed-outline" size={20} color="#07447c" />
          <TextInput
            placeholder="Password"
            secureTextEntry={!showPassword}
            style={styles.input}
            onFocus={() => setPasswordFocused(true)}
            onBlur={() => setPasswordFocused(false)}
            value={formData.password}
            onChangeText={(text) => setFormData({...formData, password: text})}
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <Ionicons
              name={showPassword ? "eye-outline" : "eye-off-outline"}
              size={20}
              color="gray"
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
          <Text style={styles.loginButtonText}>Login</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => console.log("Forgot Password")}>
          <Text style={styles.forgotPassword}>Forgot Password?</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.signupContainer}>
        <Text>Don't have an account? </Text>
        <TouchableOpacity onPress={() => navigation.navigate("SignUp")}>
          <Text style={styles.signupText}>Sign Up</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#E5F0FF",
    justifyContent: "center",
    alignItems: "center",
  },
  loginCard: {
    backgroundColor: "#fff",
    padding: 20,
    width: "85%",
    borderRadius: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
    alignItems: "center",
  },
  image: {
    width: 100,
    height: 100,
    marginBottom: 20,
    resizeMode: 'contain',
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 10,
    textAlign: "center",
  },
  loginPrompt: {
    fontSize: 16,
    color: "gray",
    marginBottom: 20,
    textAlign: "center",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0F4FF",
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 8,
    marginBottom: 15,
  },
  inputContainerFocused: {
    backgroundColor: "#fff",
  },
  input: {
    flex: 1,
    marginLeft: 10,
  },
  loginButton: {
    backgroundColor: "#003399", 
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: "center",
    marginVertical: 10,
    width: "100%", 
  },
  loginButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  forgotPassword: {
    color: "#6E8BC3",
    textAlign: "center",
    marginVertical: 10,
  },
  signupContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 20,
  },
  signupText: {
    color: "#003399",
    fontWeight: "700", 
  },
});

export default LoginScreen;
