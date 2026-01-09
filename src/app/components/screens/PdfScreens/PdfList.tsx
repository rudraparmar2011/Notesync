import React, { useEffect, useState } from 'react';
import { View, FlatList, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { collection, getDocs } from 'firebase/firestore';
import * as SecureStore from 'expo-secure-store';
import db from '../../../utils/config/Firebasedb';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../Navigation/types'; 

type PdfListNavigationProp = NativeStackNavigationProp<RootStackParamList, 'PdfList'>;
type PdfListRouteProp = RouteProp<RootStackParamList, 'PdfList'>;

const colorPalette = [
  '#FF6B6B',  // Red
  '#4ECDC4',  // Teal
  '#45B7D1',  // Blue
  '#FFB74D',  // Orange
  '#AB47BC',  // Purple
  '#26A69A',  // Green
];

interface PdfItem {
  id: string;
  name: string;
  url: string;
}

const PdfList = () => {
  const [pdfItems, setPdfItems] = useState<PdfItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recents, setRecents] = useState<PdfItem[]>([]);
  const navigation = useNavigation<PdfListNavigationProp>();
  const route = useRoute<PdfListRouteProp>();

  const { year, semester, department, subject } = route.params;

  useEffect(() => {
    const fetchPdfData = async () => {
      try {
        const dataSnapshot = await getDocs(collection(db, 'Data'));
        let pdfUrls: PdfItem[] = [];

        for (const doc of dataSnapshot.docs) {
          const data = doc.data();
          const collectionId = data.Years?.[year]?.Semesters?.[semester]?.Depts?.[department]?.Subjects?.[subject];

          if (collectionId) {
            const urlsSnapshot = await getDocs(collection(db, collectionId));
            urlsSnapshot.docs.forEach((urlDoc) => {
              const urlData = urlDoc.data();
              if (urlData.Urls) {
                Object.entries(urlData.Urls).forEach(([name, url]) => {
                  pdfUrls.push({
                    id: `${urlDoc.id}_${name}`,
                    name: name,
                    url: url as string,
                  });
                });
              }
            });
          }
        }
        setPdfItems(pdfUrls);
      } catch (error) {
        console.error('Error fetching PDFs:', error);
      } finally {
        setLoading(false);
      }
    };

    const fetchFavoritesAndRecents = async () => {
      try {
        const favoriteItems = await SecureStore.getItemAsync('favorites');
        const recentItems = await SecureStore.getItemAsync('recents');
        setFavorites(favoriteItems ? JSON.parse(favoriteItems) : []);
        setRecents(recentItems ? JSON.parse(recentItems).slice(0, 5) : []);
      } catch (error) {
        console.error('Error fetching favorites and recents:', error);
      }
    };

    fetchPdfData();
    fetchFavoritesAndRecents();
  }, [year, semester, department, subject]);

  const addToRecents = async (item: PdfItem) => {
    try {
      const updatedRecents = [item, ...recents.filter((recent) => recent.id !== item.id)].slice(0, 5);
      setRecents(updatedRecents);
      await SecureStore.setItemAsync('recents', JSON.stringify(updatedRecents));
    } catch (error) {
      console.error('Error saving recents:', error);
    }
  };

  const toggleFavorite = async (id: string) => {
    try {
      const updatedFavorites = favorites.includes(id)
        ? favorites.filter((favId) => favId !== id)
        : [...favorites, id];
      setFavorites(updatedFavorites);
      await SecureStore.setItemAsync('favorites', JSON.stringify(updatedFavorites));
    } catch (error) {
      console.error('Error updating favorites:', error);
    }
  };

  const renderPdfCard = ({ item, index }: { item: PdfItem; index: number }) => (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colorPalette[index % colorPalette.length] }]}
      onPress={() => {
        navigation.navigate('PdfScreen', {
          url: item.url,
          name: item.name,
        });
        addToRecents(item);
      }}
    >
      <View style={styles.cardContent}>
        <MaterialIcons name="picture-as-pdf" size={32} color="white" />
        <Text style={styles.name}>{item.name}</Text>
        <TouchableOpacity onPress={() => toggleFavorite(item.id)}>
          <MaterialIcons
            name={favorites.includes(item.id) ? 'favorite' : 'favorite-border'}
            size={24}
            color={favorites.includes(item.id) ? 'red' : 'white'}
            style={styles.favoriteIcon}
          />
        </TouchableOpacity>
        <MaterialIcons name="arrow-forward-ios" size={24} color="white" style={styles.arrowIcon} />
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF6B6B" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{subject}</Text>
        <Text style={styles.headerSubtitle}>
          {department} • {semester}
        </Text>
      </View>

      {pdfItems.length === 0 ? (
        <View style={styles.emptyContainer}>
          <MaterialIcons name="folder-open" size={48} color="#666" />
          <Text style={styles.emptyText}>No PDFs available</Text>
        </View>
      ) : (
        <FlatList
          data={pdfItems}
          renderItem={renderPdfCard}
          keyExtractor={(item) => item.id}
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
    padding: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  listContainer: {
    padding: 16,
  },
  card: {
    marginBottom: 16,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  cardContent: {
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  name: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
    marginLeft: 12,
  },
  favoriteIcon: {
    marginLeft: 8,
  },
  arrowIcon: {
    marginLeft: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
});

export default PdfList;
