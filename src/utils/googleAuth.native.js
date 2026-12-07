import {
  GoogleAuthProvider,
  signInWithCredential,
} from 'firebase/auth';
import {
  GoogleSignin,
  isSuccessResponse,
} from '@react-native-google-signin/google-signin';
import { Platform } from 'react-native';

export async function signInWithGoogleProvider(auth) {
  const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;

  if (!webClientId) {
    throw new Error(
      'Google Sign-In is not configured. Set EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID and rebuild the app.'
    );
  }

  const configuration = { webClientId };
  if (Platform.OS === 'ios') {
    const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
    if (!iosClientId) {
      throw new Error(
        'Google Sign-In is not configured for iOS. Set EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID and rebuild the app.'
      );
    }
    configuration.iosClientId = iosClientId;
  }

  GoogleSignin.configure(configuration);
  await GoogleSignin.hasPlayServices();

  const response = await GoogleSignin.signIn();
  if (!isSuccessResponse(response)) {
    return { cancelled: true };
  }

  const { idToken } = response.data;
  if (!idToken) {
    throw new Error(
      'Google did not return an ID token. Check your Google OAuth client configuration.'
    );
  }

  const credential = GoogleAuthProvider.credential(idToken);
  const result = await signInWithCredential(auth, credential);
  return { user: result.user };
}
