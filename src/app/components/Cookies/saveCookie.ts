import * as SecureStore from 'expo-secure-store';

interface UserCredentials {
  email: string;
  password: string;
  lastLogin: string;
  expirationDate: string;
}

const CREDENTIALS_KEY = 'user_credentials';
const EXPIRATION_DAYS = 15;

export const saveUserCredentials = async (email: string, password: string): Promise<void> => {
  try {
    const now = new Date();
    const expirationDate = new Date();
    expirationDate.setDate(now.getDate() + EXPIRATION_DAYS);

    const credentials: UserCredentials = {
      email,
      password,
      lastLogin: now.toISOString(),
      expirationDate: expirationDate.toISOString()
    };

    await SecureStore.setItemAsync(
      CREDENTIALS_KEY,
      JSON.stringify(credentials)
    );
  } catch (error) {
    console.error('Error saving credentials:', error);
    throw new Error('Failed to save credentials');
  }
};

export const getUserCredentials = async (): Promise<UserCredentials | null> => {
  try {
    const credentials = await SecureStore.getItemAsync(CREDENTIALS_KEY);
    
    if (credentials) {
      const parsedCredentials = JSON.parse(credentials) as UserCredentials;
      const now = new Date();
      const expirationDate = new Date(parsedCredentials.expirationDate);

      // Check if credentials have expired
      if (now > expirationDate) {
        await clearUserCredentials();
        return null;
      }

      // Update last login time
      await saveUserCredentials(parsedCredentials.email, parsedCredentials.password);
      return parsedCredentials;
    }
    return null;
  } catch (error) {
    console.error('Error retrieving credentials:', error);
    return null;
  }
};

export const clearUserCredentials = async (): Promise<void> => {
  try {
    await SecureStore.deleteItemAsync(CREDENTIALS_KEY);
    
  } catch (error) {
    console.error('Error clearing credentials:', error);
    throw new Error('Failed to clear credentials');
  }
};