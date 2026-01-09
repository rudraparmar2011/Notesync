import React from 'react';
import { SafeAreaView, StatusBar } from 'react-native';
import Navigation from './src/app/components/Navigation/Navigation';

const App = () => {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <Navigation />
    </SafeAreaView>
  );
};

export default App;