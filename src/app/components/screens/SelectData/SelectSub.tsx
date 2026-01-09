import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, FlatList } from 'react-native';
import React, { useEffect, useState } from 'react';
import { MaterialIcons } from '@expo/vector-icons';
import { collection, getDocs } from 'firebase/firestore';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import db from '../../../utils/config/Firebasedb';
import { RootStackParamList } from "../../Navigation/types";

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

interface Subject {
  id: string;
  name: string;
}

const SelectSub = () => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList, 'SelectSub'>>();
  const route = useRoute<RouteProp<RootStackParamList, 'SelectSub'>>();
  
  // Extract params from route
  const { year, semester, department } = route.params;

  useEffect(() => {
    const fetchSubjects = async () => {
      setLoading(true);
      try {
        console.log('🔍 Fetching subjects for:', { year, semester, department });
        const dataSnapshot = await getDocs(collection(db, 'Data'));
        let foundSubjects: Subject[] = [];

        dataSnapshot.docs.forEach(doc => {
          const data = doc.data();
          
          // Navigate to the specific department in the data structure
          const deptData = data.Years?.[year]?.Semesters?.[semester]?.Depts?.[department];
          
          if (deptData) {
            console.log('📄 Found department data:', deptData);
            
            // Handle Subjects field
            if (deptData.Subjects && typeof deptData.Subjects === 'object') {
              Object.entries(deptData.Subjects).forEach(([key, value]) => {
                foundSubjects.push({
                  id: key,
                  name: value as string
                });
              });
            }

            // If it's a direct string reference
            if (typeof deptData === 'string') {
              foundSubjects.push({
                id: deptData,
                name: department
              });
            }
          }
        });

        console.log('✅ Found subjects:', foundSubjects);
        setSubjects(foundSubjects);
        setError(null);
      } catch (err) {
        console.error('❌ Error fetching subjects:', err);
        setError('Failed to load subjects. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    if (year && semester && department) {
      fetchSubjects();
    }
  }, [year, semester, department]);

  const handleSubjectSelect = (subject: Subject) => {
    navigation.navigate('PdfList', { 
      year: year,
      semester: semester,
      department: department,
      subject: subject.id
    });
  };

  const renderItem = ({ item, index }: { item: Subject; index: number }) => (
    <TouchableOpacity 
      style={[styles.itemContainer, { backgroundColor: getColorForIndex(index) }]}
      onPress={() => handleSubjectSelect(item)}
    >
      <View style={styles.iconContainer}>
        <MaterialIcons name="menu-book" size={40} color="white" />
      </View>
      <Text style={styles.title}>{item.name}</Text>
      <Text style={styles.subtitle}>Tap to view PDFs</Text>
      <MaterialIcons name="arrow-forward-ios" size={24} color="white" style={styles.arrowIcon} />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Select Subject</Text>
        <Text style={styles.headerSubtitle}>{department} - {semester}</Text>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1E40AF" />
        </View>
      ) : subjects.length === 0 ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.emptyText}>No subjects found</Text>
        </View>
      ) : (
        <FlatList
          data={subjects}
          renderItem={renderItem}
          keyExtractor={item => item.id}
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
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    padding: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
  },
});

export default SelectSub;