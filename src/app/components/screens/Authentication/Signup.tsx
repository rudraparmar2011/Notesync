import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native'
import { useState, useEffect } from 'react'
import { MaterialIcons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'; // Changed from useRouter to useNavigation
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../Navigation/types';
import firebaseApp from '../../../utils/config/firebaseconfig'; // Import the Firebase app
import { getAuth } from 'firebase/auth'; // Import the getAuth function from Firebase Auth
import { createUserWithEmailAndPassword, updateProfile, sendEmailVerification } from 'firebase/auth';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'SignUp'>;
const auth = getAuth(firebaseApp);

const Signup = () => {
  const navigation = useNavigation<NavigationProp>(); 

  
  const [formData, setFormData] = useState({
    displayName: '',
    email: '',
    password: '',
    retypePassword: '',
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [showRetypePassword, setShowRetypePassword] = useState(false);
  const [errors, setErrors] = useState({
    displayName: '',
    email: '',
    password: '',
    retypePassword: '',
  });

  const resetFormFields = () => {
    setFormData({
      displayName: '',
      email: '',
      password: '',
      retypePassword: '',
    });
    setShowPassword(false);
    setShowRetypePassword(false);
    setErrors({
      displayName: '',
      email: '',
      password: '',
      retypePassword: '',
    });
  };

  const isValidEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleSignup = async () => {
    setErrors({
      displayName: '',
      email: '',
      password: '',
      retypePassword: '',
    });

    let hasErrors = false;
    const newErrors = { ...errors };

    // Username validation
    if (formData.displayName.length < 3) {
      newErrors.displayName = 'Display name must be at least 3 characters';
      hasErrors = true;
    }

    // Email validation
    if (!isValidEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email';
      hasErrors = true;
    }

    // Password validation - check each condition separately
    const password = formData.password;
    if (password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters long';
      hasErrors = true;
    } else if (!/[A-Z]/.test(password)) {
      newErrors.password = 'Password must contain at least one uppercase letter';
      hasErrors = true;
    } else if (!/[a-z]/.test(password)) {
      newErrors.password = 'Password must contain at least one lowercase letter';
      hasErrors = true;
    } else if (!/\d/.test(password)) {
      newErrors.password = 'Password must contain at least one number';
      hasErrors = true;
    } else if (!/[@$!%?&#]/.test(password)) {
      newErrors.password = 'Password must contain at least one special character (@$!%?&#)';
      hasErrors = true;
    }

    // Password match validation
    if (formData.password !== formData.retypePassword) {
      newErrors.retypePassword = 'Passwords do not match';
      hasErrors = true;
    }

    if (hasErrors) {
      setErrors(newErrors);
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      );

      // Send verification email immediately after account creation
      if (userCredential.user) {
        await sendEmailVerification(userCredential.user);

        // Update profile after email is sent
        await updateProfile(userCredential.user, {
          displayName: formData.displayName,
        });

        Alert.alert(
          "Verify Your Email",
          "A verification link has been sent to your email. Please verify your email to complete registration.",
          [
            {
              text: "OK",
              onPress: () => {
                resetFormFields();
                navigation.navigate("Login"); // Navigate to Login screen using navigation
              },
            },
          ]
        );
      }
    } catch (error: any) {
      switch (error.code) {
        case 'auth/email-already-in-use':
          setErrors(prev => ({
            ...prev,
            email: 'Email address is already in use'
          }));
          break;
        case 'auth/invalid-email':
          setErrors(prev => ({
            ...prev,
            email: 'Invalid email address format'
          }));
          break;
        case 'auth/operation-not-allowed':
          Alert.alert('Error', 'Email/password accounts are not enabled. Please contact support.');
          break;
        case 'auth/weak-password':
          setErrors(prev => ({
            ...prev,
            password: 'Password is too weak. Please use a stronger password'
          }));
          break;
        default:
          Alert.alert('Error', 'An error occurred during signup. Please try again.');
      }
      console.error(error);
    }
  };

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (Object.values(errors).some(error => error !== '')) {
      timer = setTimeout(() => {
        setErrors({
          displayName: '',
          email: '',
          password: '',
          retypePassword: '',
        });
      }, 3000); // Errors will clear after 3 seconds
    }

    return () => {
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [errors]);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user && !user.emailVerified) {
        console.log('Email not verified');
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView showsVerticalScrollIndicator={false}>

        <Text style={styles.title}>Create Your Account</Text>

        <View style={styles.inputContainer}>
          <View style={styles.inputWrapper}>
            <MaterialIcons name="person-outline" size={20} color="#666" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Username"
              placeholderTextColor="#666"
              value={formData.displayName}
              onChangeText={(text) => setFormData({...formData, displayName: text})}
              selectionColor="#9C27B0"
            />
          </View>
          {errors.displayName ? <Text style={styles.errorText}>{errors.displayName}</Text> : null}

          <View style={styles.inputWrapper}>
            <MaterialIcons name="email" size={20} color="#666" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor="#666"
              value={formData.email}
              onChangeText={(text) => setFormData({...formData, email: text})}
              selectionColor="#9C27B0"
            />
          </View>
          {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}

          <View style={styles.inputWrapper}>
            <MaterialIcons name="lock-outline" size={20} color="#666" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor="#666"
              secureTextEntry={!showPassword}
              value={formData.password}
              onChangeText={(text) => setFormData({...formData, password: text})}
              selectionColor="#9C27B0"
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <MaterialIcons
                name={showPassword ? "visibility" : "visibility-off"}
                size={24}
                color="#666"
              />
            </TouchableOpacity>
          </View>
          {errors.password ? <Text style={styles.errorText}>{errors.password}</Text> : null}

          <View style={styles.inputWrapper}>
            <MaterialIcons name="lock-outline" size={20} color="#07447c" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Retype password"
              placeholderTextColor="#666"
              secureTextEntry={!showRetypePassword}
              value={formData.retypePassword}
              onChangeText={(text) => setFormData({...formData, retypePassword: text})}
              selectionColor="#9C27B0"
            />
            <TouchableOpacity onPress={() => setShowRetypePassword(!showRetypePassword)}>
              <MaterialIcons
                name={showRetypePassword ? "visibility" : "visibility-off"}
                size={24}
                color="#666"
              />
            </TouchableOpacity>
          </View>
          {errors.retypePassword ? <Text style={styles.errorText}>{errors.retypePassword}</Text> : null}
        </View>

        <TouchableOpacity style={styles.signupButton} onPress={handleSignup}>
          <Text style={styles.signupButtonText}>Sign up</Text>
        </TouchableOpacity>

        <View style={styles.signinContainer}>
          <Text style={styles.signinText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.signinLink}>Sign in</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#07447c',
    textAlign: 'center',
    marginVertical: 10,
  },
  inputContainer: {
    marginTop: 10,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#07447c',
    borderRadius: 5,
    paddingHorizontal: 10,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 10,
    color: '#333',
  },
  errorText: {
    color: 'red',
    fontSize: 12,
    marginTop: -5,
    marginBottom: 10,
  },
  signupButton: {
    backgroundColor: '#07447c',
    padding: 15,
    borderRadius: 5,
    alignItems: 'center',
    marginVertical: 10,
  },
  signupButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  signinContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  signinText: {
    color: '#666',
  },
  signinLink: {
    color: '#07447c',
    fontWeight: 'bold',
  },
});

export default Signup;
