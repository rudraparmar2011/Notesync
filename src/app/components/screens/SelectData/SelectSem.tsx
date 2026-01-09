import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import React, { useEffect, useState } from "react";
import { useRoute, RouteProp, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { collection, getDocs } from 'firebase/firestore';
import { MaterialIcons } from '@expo/vector-icons';
import db from '../../../utils/config/Firebasedb';
import { RootStackParamList } from "../../Navigation/types";

const colors: { [key: string]: string } = {
  'First Sem': '#FF6B6B',
  'Second Sem': '#4ECDC4',
  'Third Sem': '#45B7D1',
  'Fourth Sem': '#FFB74D',
  'Fifth Sem': '#AB47BC',
  'Sixth Sem': '#26A69A',
};

const SelectSemester = () => {
  const [semesters, setSemesters] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList, 'SelectSemester'>>();
  const route = useRoute<RouteProp<RootStackParamList, 'SelectSemester'>>();
  const { year, yearId } = route.params;

  // Function to order semesters for each year
  const getSemesterOrder = (year: string): { id: string; display: string }[] => {
    switch (year) {
      case 'First Year':
        return [
          { id: 'First Sem', display: '1st Semester' },
          { id: 'Second Sem', display: '2nd Semester' }
        ];
      case 'Second Year':
        return [
          { id: 'Third Sem', display: '3rd Semester' },
          { id: 'Fourth Sem', display: '4th Semester' }
        ];
      case 'Third Year':
        return [
          { id: 'Fifth Sem', display: '5th Semester' },
          { id: 'Sixth Sem', display: '6th Semester' }
        ];
      default:
        return [];
    }
  };

  // Fetch semesters from Firestore and sort them
  useEffect(() => {
    const fetchSemesters = async () => {
      setLoading(true);
      try {
        console.log('🔍 Fetching semesters for year:', year);
        const dataSnapshot = await getDocs(collection(db, 'Data'));
        let foundSemesters: string[] = [];

        dataSnapshot.docs.forEach(doc => {
          const data = doc.data();
          const yearData = data.Years?.[year];
          
          if (yearData?.Semesters) {
            foundSemesters = Object.keys(yearData.Semesters);
          }
        });

        const orderedSemesters = getSemesterOrder(year);
        const sortedSemesters = foundSemesters
          .filter(sem => orderedSemesters.some(ordered => ordered.id === sem))
          .sort((a, b) => {
            const aIndex = orderedSemesters.findIndex(s => s.id === a);
            const bIndex = orderedSemesters.findIndex(s => s.id === b);
            return aIndex - bIndex;
          });

        console.log(`✅ Found semesters for ${year}:`, sortedSemesters);
        setSemesters(sortedSemesters);
      } catch (error) {
        console.error('❌ Error fetching semesters:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSemesters();
  }, [year]);

  // Handle semester selection and navigate to SelectDept
  const handleSemesterSelect = (semester: string) => {
    navigation.navigate('SelectDept', {
      year,
      yearId,
      semester
    });
  };

  // Render each semester as a touchable item
  const renderItem = ({ item }: { item: string }) => {
    const semesterInfo = getSemesterOrder(year).find(s => s.id === item);
    
    return (
      <TouchableOpacity
        style={[styles.itemContainer, { backgroundColor: colors[item] || '#9C27B0' }]}
        onPress={() => handleSemesterSelect(item)}
      >
        <View style={styles.iconContainer}>
          <MaterialIcons name="menu-book" size={40} color="white" />
        </View>
        <Text style={styles.title}>{semesterInfo?.display || item}</Text>
        <Text style={styles.subtitle}>Tap to view subjects</Text>
        <MaterialIcons name="arrow-forward-ios" size={24} color="white" style={styles.arrowIcon} />
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Select Semester</Text>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1E40AF" />
        </View>
      ) : (
        <FlatList
          data={semesters}
          keyExtractor={(item) => item}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 24,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  itemContainer: {
    margin: 8,
    padding: 20,
    borderRadius: 15,
    minHeight: 120,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    marginHorizontal: 16,
  },
  iconContainer: {
    marginBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  arrowIcon: {
    position: 'absolute',
    right: 20,
    top: '50%',
    marginTop: -12,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    padding: 8,
  },
});

export default SelectSemester;
