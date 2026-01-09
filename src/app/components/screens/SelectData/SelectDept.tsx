import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import React, { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { MaterialIcons } from '@expo/vector-icons';
import db from '../../../utils/config/Firebasedb';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../Navigation/types';

const colorPalette = [
  '#FF6B6B',  // Red
  '#4ECDC4',  // Teal
  '#45B7D1',  // Blue
  '#FFB74D',  // Orange
  '#AB47BC',  // Purple
  '#26A69A',  // Green
  '#5C6BC0',  // Indigo
  '#EC407A',  // Pink
];

const getColorForIndex = (index: number): string => {
  return colorPalette[index % colorPalette.length];
};

const SelectDept = () => {
  const [departmentList, setDepartmentList] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList, 'SelectDept'>>();
  const route = useRoute<RouteProp<RootStackParamList, 'SelectDept'>>();
  const { yearId, year, semester } = route.params;

  useEffect(() => {
    const fetchDepartments = async () => {
      setLoading(true);
      try {
        console.log('🔍 Fetching departments for:', { year, semester });
        const dataSnapshot = await getDocs(collection(db, 'Data'));
        let foundDepartments = new Set<string>();

        dataSnapshot.docs.forEach(doc => {
          const data = doc.data();
          
          // Access the specific semester's departments
          const semesterData = data.Years?.[year]?.Semesters?.[semester];
          if (semesterData?.Depts) {
            // Filter out Subjects and get only department keys
            const deptKeys = Object.keys(semesterData.Depts).filter(key => 
              key !== 'Subjects' && semesterData.Depts[key]
            );
            
            deptKeys.forEach(dept => {
              foundDepartments.add(dept);
            });
          }
        });

        const departmentsArray = Array.from(foundDepartments);
        console.log(`✅ Found departments for ${semester}:`, departmentsArray);
        setDepartmentList(departmentsArray);
      } catch (error) {
        console.error('❌ Error fetching departments:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDepartments();
  }, [year, semester]);

  const handleDepartmentSelect = (department: string) => {
    navigation.navigate('SelectSub', {
      year,
      department,
      yearId,
      semester
    });
  };

  const renderItem = ({ item, index }: { item: string; index: number }) => (
    <TouchableOpacity
      style={[styles.itemContainer, { backgroundColor: getColorForIndex(index) }]}
      onPress={() => handleDepartmentSelect(item)}
    >
      <View style={styles.iconContainer}>
        <MaterialIcons name="engineering" size={40} color="white" />
      </View>
      <Text style={styles.title}>{item}</Text>
      <Text style={styles.subtitle}>Tap to view subjects</Text>
      <MaterialIcons name="arrow-forward-ios" size={24} color="white" style={styles.arrowIcon} />
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color="#1E40AF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Select Department</Text>
        <Text style={styles.headerSubtitle}>{year} - {semester}</Text>
      </View>
      <FlatList
        data={departmentList}
        keyExtractor={(item) => item}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />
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
  headerSubtitle: {
    fontSize: 16,
    color: '#666',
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
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    padding: 8,
  }
});

export default SelectDept;