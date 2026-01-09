import app from "../config/firebaseconfig";
import { getFirestore } from 'firebase/firestore';

const db = getFirestore(app);


export default db;