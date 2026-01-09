// import React, { useEffect, useState } from 'react';
// import { View, StyleSheet, ActivityIndicator } from 'react-native';
// import { WebView } from 'react-native-webview';
// import { useRoute } from '@react-navigation/native';
// import db from "../../../utils/config/Firebasedb";
// import { getDoc, doc } from "firebase/firestore";

// interface RouteParams {
//   Pdfurl: string;
//   collectionId: string;
//   documentId: string;
// }

// const PdfScreen = () => {
//   const [pdfUrl, setPdfUrl] = useState<string>('');
//   const [loading, setLoading] = useState(true);
//   const route = useRoute();
//   const { Pdfurl, collectionId, documentId } = route.params as RouteParams;

//   useEffect(() => {
//     const fetchPdfUrl = async () => {
//       try {
//         const docRef = doc(db, collectionId, documentId);
//         const docSnap = await getDoc(docRef);

//         if (docSnap.exists()) {
//           const data = docSnap.data();
//           setPdfUrl(data.pdfUrl);
//         } else {
//           console.log("No such document!");
//           setPdfUrl(Pdfurl);
//         }
//       } catch (error) {
//         console.error("Error fetching PDF URL:", error);
//         setPdfUrl(Pdfurl);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchPdfUrl();
//   }, [collectionId, documentId]);

//   const injectedJavaScript = `
//     if (document.body.innerHTML === "No preview available") {
//       window.ReactNativeWebView.postMessage("no_preview");
//     }
//   `;

//   return (
//     <View style={styles.container}>
//       <WebView
//         source={{ uri: pdfUrl }}
//         style={styles.webview}
//         startInLoadingState={true}
//         renderLoading={() => <ActivityIndicator size="large" />}
//         javaScriptEnabled={true}
//         domStorageEnabled={true}
//         injectedJavaScript={injectedJavaScript}
//         onMessage={(event) => {
//           if (event.nativeEvent.data === "no_preview") {
//             // Handle no preview case
//             console.log("No preview available");
//           }
//         }}
//       />
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#fff',
//   },
//   webview: {
//     flex: 1,
//   },
// });

// export default PdfScreen;


// import React, { useEffect, useState } from 'react';
// import { View, StyleSheet, ActivityIndicator, Dimensions } from 'react-native';
// import Pdf from 'react-native-pdf';
// import { useRoute } from '@react-navigation/native';
// import db from "../../../utils/config/Firebasedb";
// import { getDoc, doc } from "firebase/firestore";

// interface RouteParams {
//   Pdfurl: string;
//   collectionId: string;
//   documentId: string;
// }

// const PdfScreen = () => {
//   const [pdfUrl, setPdfUrl] = useState<string>('');
//   const [loading, setLoading] = useState(true);
//   const route = useRoute();
//   const { Pdfurl, collectionId, documentId } = route.params as RouteParams;

//   useEffect(() => {
//     const fetchPdfUrl = async () => {
//       try {
//         const docRef = doc(db, collectionId, documentId);
//         const docSnap = await getDoc(docRef);
        
//         if (docSnap.exists()) {
//           const data = docSnap.data();
//           setPdfUrl(data.pdfUrl);
//         } else {
//           console.log("No such document!");
//           setPdfUrl(Pdfurl);
//         }
//       } catch (error) {
//         console.error("Error fetching PDF URL:", error);
//         setPdfUrl(Pdfurl);
//       } finally {
//         setLoading(false);
//       }
//     };
    
//     fetchPdfUrl();
//   }, [collectionId, documentId, Pdfurl]);

//   const source = { uri: pdfUrl, cache: true };
  
//   return (
//     <View style={styles.container}>
//       {loading ? (
//         <ActivityIndicator size="large" style={styles.loader} />
//       ) : (
//         <Pdf
//           source={source}
//           onLoadComplete={(numberOfPages, filePath) => {
//             console.log(`PDF loaded with ${numberOfPages} pages`);
//           }}
//           onPageChanged={(page, numberOfPages) => {
//             console.log(`Current page: ${page}`);
//           }}
//           onError={(error) => {
//             console.log(error);
//           }}
//           onPressLink={(uri) => {
//             console.log(`Link pressed: ${uri}`);
//           }}
//           style={styles.pdf}
//           trustAllCerts={false}
//           enablePaging={true}
//           horizontal={false}
//         />
//       )}
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#fff',
//   },
//   loader: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   pdf: {
//     flex: 1,
//     width: Dimensions.get('window').width,
//     height: Dimensions.get('window').height,
//   },
// });

// export default PdfScreen;


// --------------------------------------------------------------------------------------------------------------------------------------


import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ActivityIndicator, Dimensions, TouchableOpacity, Text, Alert } from 'react-native';
import Pdf from 'react-native-pdf';
import { useRoute } from '@react-navigation/native';
import db from "../../../utils/config/Firebasedb";
import { getDoc, doc } from "firebase/firestore";
import * as FileSystem from 'expo-file-system';

interface RouteParams {
  Pdfurl: string;
  collectionId: string;
  documentId: string;
}

const PdfScreen = () => {
  const [pdfUrl, setPdfUrl] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const route = useRoute();
  
  // Use optional chaining to safely access params
  const params = route.params as RouteParams;
  const Pdfurl = params?.Pdfurl || '';
  const collectionId = params?.collectionId || '';
  const documentId = params?.documentId || '';

  useEffect(() => {
    const fetchPdfUrl = async () => {
      try {
        // Check if we have required params
        if (!collectionId || !documentId) {
          // If no collection/document ID, use the direct URL
          if (Pdfurl) {
            setPdfUrl(Pdfurl);
          } else {
            throw new Error("No PDF URL or document reference provided");
          }
          return;
        }

        const docRef = doc(db, collectionId, documentId);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.pdfUrl) {
            setPdfUrl(data.pdfUrl);
          } else {
            // Fallback to the URL passed via params if document exists but no pdfUrl
            setPdfUrl(Pdfurl);
          }
        } else {
          console.log("No such document!");
          if (Pdfurl) {
            setPdfUrl(Pdfurl);
          } else {
            throw new Error("Document not found and no fallback URL provided");
          }
        }
      } catch (error) {
        console.error("Error fetching PDF URL:", error);
        setError("Failed to load PDF document");
        // Still try using the passed URL as fallback
        if (Pdfurl) {
          setPdfUrl(Pdfurl);
        }
      } finally {
        setLoading(false);
      }
    };
    
    fetchPdfUrl();
  }, [collectionId, documentId, Pdfurl]);

  // const downloadPdf = async () => {
  //   if (!pdfUrl) {
  //     Alert.alert('Download Failed', 'No PDF URL available');
  //     return;
  //   }
    
  //   try {
  //     const fileUri = `${FileSystem.documentDirectory}downloaded_${Date.now()}.pdf`;
  //     const downloadResumable = FileSystem.createDownloadResumable(
  //       pdfUrl,
  //       fileUri,
  //       {},
  //       (downloadProgress) => {
  //         const progress = downloadProgress.totalBytesWritten / downloadProgress.totalBytesExpectedToWrite;
  //         console.log(`Download progress: ${progress * 100}%`);
  //       }
  //     );
      
  //     const result = await downloadResumable.downloadAsync();
  //     if (result && result.uri) {
  //       Alert.alert('Download Complete', 'PDF downloaded successfully');
  //     } else {
  //       Alert.alert('Download Failed', 'Unable to download the PDF.');
  //     }
  //   } catch (error) {
  //     console.error('Error downloading PDF:', error);
  //     Alert.alert('Download Failed', 'An error occurred while downloading the PDF.');
  //   }
  // };

  // Only create source object if pdfUrl is available
  const source = pdfUrl ? { uri: pdfUrl, cache: true } : undefined;
  
  return (
    <View style={styles.container}>
      {loading ? (
        <ActivityIndicator size="large" color="#2196F3" style={styles.loader} />
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : !source ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>No PDF URL available</Text>
        </View>
      ) : (
        <>
          <Pdf
            source={source}
            onLoadComplete={(numberOfPages, filePath) => {
              console.log(`PDF loaded with ${numberOfPages} pages`);
            }}
            onPageChanged={(page, numberOfPages) => {
              console.log(`Current page: ${page}`);
            }}
            onError={(error) => {
              console.log('PDF rendering error:', error);
              setError(`Failed to render PDF: ${error}`);
            }}
            onPressLink={(uri) => {
              console.log(`Link pressed: ${uri}`);
            }}
            style={styles.pdf}
            trustAllCerts={false}
            enablePaging={true}
            horizontal={false}
          />
          <TouchableOpacity 
            style={styles.downloadButton} 
            onPress={() => console.log('Download PDF pressed')}
            disabled={!pdfUrl}
          >
            <Text style={styles.downloadText}>Download PDF</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pdf: {
    flex: 1,
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
  },
  downloadButton: {
    backgroundColor: '#2196F3',
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 10,
    borderRadius: 5,
  },
  downloadText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: 'red',
    fontSize: 16,
    textAlign: 'center',
  },
});

export default PdfScreen;