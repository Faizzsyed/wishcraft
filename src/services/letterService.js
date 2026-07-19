import { db, firebaseConfigError, ensureAuthenticatedUser } from './firebase';
import { collection, doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';

const normalizeImageList = (images = []) => images
  .map((img) => {
    const url = typeof img === 'string' ? img : (img.imageUrl || img.url);
    if (typeof url !== 'string') return null;
    return url.startsWith('blob:') ? null : url;
  })
  .filter(Boolean);

export const saveLetterDraft = async (draftId, letterData) => {
  if (!db) {
    throw new Error(firebaseConfigError || 'Firebase is not configured.');
  }

  try {
    const currentUser = await ensureAuthenticatedUser();
    const docRef = draftId ? doc(db, 'letters', draftId) : doc(collection(db, 'letters'));
    const finalDraftId = docRef.id;
    const existingSnap = draftId ? await getDoc(docRef) : null;
    const existingData = existingSnap?.exists() ? existingSnap.data() : null;

    let localMp3Playlist = [];
    if (letterData.mp3Playlist && letterData.mp3Playlist.length > 0) {
      localMp3Playlist = letterData.mp3Playlist.map(track => ({
        id: track.id,
        name: track.name,
        url: track.url
      }));
    }

    const payload = {
      lovedOneName: letterData.lovedOneName,
      petName: letterData.petName,
      templateType: letterData.theme || 'cinematic',
      designStyle: letterData.designStyle || 'classic',
      birthdayDate: letterData.specialDate || '',
      birthdayTime: '00:00',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      countdownEnabled: !!letterData.specialDate,
      lockEnabled: letterData.lockEnabled === true,
      ...(letterData.unlockAt && { unlockAt: letterData.unlockAt }),
      ownerUid: existingData?.ownerUid || currentUser.uid,
      
      greeting: letterData.greeting,
      message: letterData.message,
      signoff: letterData.signoff,
      senderName: letterData.senderName || '',
      images: normalizeImageList(letterData.images),
      
      musicSource: letterData.musicSource,
      mp3ActiveTrackIndex: letterData.mp3ActiveTrackIndex,
      mp3Playlist: localMp3Playlist,
      spotifyId: letterData.spotifyId,
      youtubeId: letterData.youtubeId,
      
      updatedAt: serverTimestamp(),
      ...(!existingData && { createdAt: serverTimestamp() })
    };
    
    // Save to Firestore. Security rules require ownerUid to match the signed-in creator.
    await setDoc(docRef, payload, { merge: true });

    return finalDraftId;
  } catch (error) {
    console.error("Error saving draft:", error);
    throw error;
  }
};

export const getLetterById = async (id) => {
  if (!db) {
    throw new Error(firebaseConfigError || 'Firebase is not configured.');
  }

  try {
    const docRef = doc(db, 'letters', id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }
    return null;
  } catch (error) {
    console.error("Error fetching letter:", error);
    throw error;
  }
};
