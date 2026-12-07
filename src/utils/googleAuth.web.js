import {
  GoogleAuthProvider,
  signInWithPopup,
} from 'firebase/auth';

export async function signInWithGoogleProvider(auth) {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  const result = await signInWithPopup(auth, provider);
  return { user: result.user };
}
