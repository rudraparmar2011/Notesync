import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SplashScreen from '../screens/Home/Splash';
import HomeScreen from '../screens/Home/NotesyncHome';
import LoginScreen from '../screens/Authentication/Login';
import SignUpScreen from '../screens/Authentication/Signup';
import SelectDept from '../screens/SelectData/SelectDept';
import SelectSub from '../screens/SelectData/SelectSub';
import SelectSem from '../screens/SelectData/SelectSem';
import PdfList from '../screens/PdfScreens/PdfList';
import PdfScreen from '../screens/PdfScreens/PdfScreen';
import { RootStackParamList } from './types';

// Create the navigator with the correct type
const Stack = createNativeStackNavigator<RootStackParamList>();

const Navigation: React.FC = () => {
  return (
  
     <NavigationContainer>
       <Stack.Navigator initialRouteName="Home">
        <Stack.Screen
          name="Splash"
          component={SplashScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{  headerShown: false }}
        />
        <Stack.Screen
          name="SignUp"
          component={SignUpScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{  headerShown: false }}
        />
        <Stack.Screen
          name="SelectDept"
          component={SelectDept}
          options={{  headerShown: false }}
        />
        <Stack.Screen
          name="SelectSub"
          component={SelectSub}
          options={{  headerShown: false }}
        />
        <Stack.Screen
          name="PdfList"
          component={PdfList}
          options={{  headerShown: false }}/>
        <Stack.Screen
          name="SelectSem"
          component={SelectSem}
          options={{  headerShown: false }}
        />
        <Stack.Screen
         name = "PdfScreen"
         component = {PdfScreen}
         options = {{ headerShown: false}}
         />

      </Stack.Navigator>
    </NavigationContainer>

  );
};

export default Navigation;