import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { collection, getDocs } from 'firebase/firestore';
import db from '../../../utils/config/Firebasedb';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native'; // Import useNavigation hook
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../Navigation/types';

type NavigationProps = NativeStackNavigationProp<RootStackParamList, 'Home'>;

// Define a color palette at the top of the file
const colors: { [key: string]: string } = {
  'Second Year': '#4ECDC4', // Teal
  'Third Year': '#45B7D1',  // Blue
};

function NotesyncHome() {
  const navigation = useNavigation<NavigationProps>();
  const [years, setYears] = useState<{ id: string; title: string }[]>([]);
  const [loading, setLoading] = useState(true); 

  const formatYearTitle = (yearKey: string): string => {
    // Convert camelCase to space-separated words and handle special cases
    return yearKey
      .replace(/([A-Z])/g, ' $1') // Add space before capital letters
      .replace('First Year', '1st Year')
      .replace('Second Year', '2nd Year')
      .replace('Third Year', '3rd Year')
      .trim();
  };

  useEffect(() => {
    const fetchYears = async () => {
      setLoading(true);
      try {
        const dataSnapshot = await getDocs(collection(db, 'Data'));
        let foundYears: { id: string; title: string }[] = [];

        dataSnapshot.docs.forEach(doc => {
          const data = doc.data();
          console.log('📄 Document data:', data);

          // Check if Years object exists
          if (data.Years) {
            // Get all year keys from the Years object
            Object.keys(data.Years).forEach(yearKey => {
              foundYears.push({
                id: yearKey,
                title: yearKey
              });
            });
          }
        });

        // Sort years in logical order
        foundYears.sort((a, b) => {
          const order = ['First Year', 'Second Year', 'Third Year'];
          return order.indexOf(a.title) - order.indexOf(b.title);
        });

        console.log('✅ Found Years:', foundYears);
        setYears(foundYears);
      } catch (error) {
        console.error('❌ Error fetching years:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchYears();
  }, []); // Empty dependency array since we only want to fetch once

  const handleYearSelect = (item: { id: string, title: string }) => {
      navigation.navigate('SelectSem',{yearId : item.id, year : item.title});   
  };

  const renderItem = ({ item }: { item: { id: string; title: string } }) => (
    <TouchableOpacity 
      onPress={() => handleYearSelect(item)} 
      style={[
        styles.itemContainer,
        { backgroundColor: colors[item.title] || '#AB47BC' } // Fallback to purple if no color found
      ]}
    >
      <MaterialIcons name="school" size={32} color="white" />
      <Text style={styles.title}>{formatYearTitle(item.title)}</Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#9C27B0" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={years}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    backgroundColor: 'white',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 5,
  },
  grid: {
    padding: 10,
  },
  listContainer: {
    padding: 8,
  },
  itemContainer: {
    margin: 8,
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 12,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default NotesyncHome;
