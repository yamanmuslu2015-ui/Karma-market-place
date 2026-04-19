import { 
  collection, 
  doc, 
  getDoc, 
  setDoc, 
  addDoc, 
  query, 
  where, 
  getDocs, 
  orderBy, 
  deleteDoc,
  serverTimestamp,
  getDocFromServer,
  onSnapshot,
  runTransaction,
  increment,
  updateDoc
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { 
  AppUser, 
  Product, 
  CartItem,
  Review,
  Conversation,
  ChatMessage,
  AISession
} from '../types';

export const handleFirestoreError = (error: any, operationType: any, path: string | null = null): never => {
  const user = auth.currentUser;
  const errorInfo = {
    error: error.message || 'Unknown error',
    operationType,
    path,
    authInfo: {
      userId: user?.uid || 'anonymous',
      email: user?.email || '',
      emailVerified: user?.emailVerified || false,
      isAnonymous: user?.isAnonymous || false,
      providerInfo: user?.providerData.map(p => ({
        providerId: p.providerId,
        displayName: p.displayName || '',
        email: p.email || '',
      })) || [],
    }
  };
  throw new Error(JSON.stringify(errorInfo));
};

export const userService = {
  async getProfile(uid: string): Promise<AppUser | null> {
    try {
      const docRef = doc(db, 'users', uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return docSnap.data() as AppUser;
      }
      return null;
    } catch (e) {
      return handleFirestoreError(e, 'get', `users/${uid}`);
    }
  },

  async registerManual(profile: Omit<AppUser, 'uid' | 'createdAt'> & { uid?: string }): Promise<AppUser> {
    try {
      // Check if phone already exists (skip check for Google users with no phone)
      if (profile.phoneNumber && profile.phoneNumber !== 'Google User') {
        const q = query(collection(db, 'users'), where('phoneNumber', '==', profile.phoneNumber));
        const snap = await getDocs(q);
        if (!snap.empty) {
          throw new Error('Пользователь с таким номером уже существует');
        }
      }

      const uid = profile.uid || `u_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const newUser: AppUser = {
        ...profile,
        uid,
        createdAt: new Date().toISOString()
      };

      await setDoc(doc(db, 'users', uid), newUser);
      return newUser;
    } catch (e) {
      return handleFirestoreError(e, 'create', 'users');
    }
  },

  async loginManual(phone: string, password: string): Promise<AppUser | null> {
    try {
      const q = query(
        collection(db, 'users'), 
        where('phoneNumber', '==', phone),
        where('password', '==', password)
      );
      const snap = await getDocs(q);
      if (snap.empty) {
        throw new Error('Неверный номер телефона или пароль');
      }
      return snap.docs[0].data() as AppUser;
    } catch (e) {
      return handleFirestoreError(e, 'get', 'users/login');
    }
  },

  async createProfile(profile: Partial<AppUser>): Promise<void> {
    if (!profile.uid) return;
    try {
      await setDoc(doc(db, 'users', profile.uid), {
        ...profile,
        createdAt: new Date().toISOString()
      });
    } catch (e) {
      handleFirestoreError(e, 'create', `users/${profile.uid}`);
    }
  }
};

export const productService = {
  async getAll(): Promise<Product[]> {
    try {
      const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as Product);
    } catch (e) {
      return handleFirestoreError(e, 'list', 'products');
    }
  },

  async create(product: Omit<Product, 'id' | 'createdAt' | 'likesCount'>): Promise<string> {
    try {
      const docRef = await addDoc(collection(db, 'products'), {
        ...product,
        likesCount: 0,
        createdAt: new Date().toISOString()
      });
      return docRef.id;
    } catch (e) {
      return handleFirestoreError(e, 'create', 'products');
    }
  },

  async toggleLike(productId: string, userId: string): Promise<boolean> {
    const likeRef = doc(db, 'products', productId, 'likes', userId);
    const productRef = doc(db, 'products', productId);

    try {
      return await runTransaction(db, async (transaction) => {
        const likeDoc = await transaction.get(likeRef);
        const isLiking = !likeDoc.exists();

        if (isLiking) {
          transaction.set(likeRef, { likedAt: new Date().toISOString() });
          transaction.update(productRef, { likesCount: increment(1) });
        } else {
          transaction.delete(likeRef);
          transaction.update(productRef, { likesCount: increment(-1) });
        }
        return isLiking;
      });
    } catch (e) {
      return handleFirestoreError(e, 'update', `products/${productId}/likes`);
    }
  },

  async isLikedByUser(productId: string, userId: string): Promise<boolean> {
    try {
      const likeRef = doc(db, 'products', productId, 'likes', userId);
      const likeDoc = await getDoc(likeRef);
      return likeDoc.exists();
    } catch (e) {
      return false;
    }
  },

  async getByUser(uid: string): Promise<Product[]> {
    try {
      const q = query(collection(db, 'products'), where('sellerId', '==', uid), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as Product);
    } catch (e) {
      return handleFirestoreError(e, 'list', 'products');
    }
  },

  async delete(productId: string): Promise<void> {
    try {
      await deleteDoc(doc(db, 'products', productId));
    } catch (e) {
      handleFirestoreError(e, 'delete', `products/${productId}`);
    }
  }
};

export const cartService = {
  async getItems(uid: string): Promise<CartItem[]> {
    try {
      const q = query(collection(db, 'users', uid, 'cart'), orderBy('addedAt', 'desc'));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as CartItem);
    } catch (e) {
      return handleFirestoreError(e, 'list', `users/${uid}/cart`);
    }
  },

  async addToCart(uid: string, productId: string): Promise<void> {
    try {
      await addDoc(collection(db, 'users', uid, 'cart'), {
        productId,
        addedAt: new Date().toISOString()
      });
    } catch (e) {
      handleFirestoreError(e, 'create', `users/${uid}/cart`);
    }
  },

  async removeFromCart(uid: string, cartItemId: string): Promise<void> {
    try {
      await deleteDoc(doc(db, 'users', uid, 'cart', cartItemId));
    } catch (e) {
      handleFirestoreError(e, 'delete', `users/${uid}/cart/${cartItemId}`);
    }
  }
};

export const reviewService = {
  async getReviews(userId: string): Promise<Review[]> {
    try {
      const q = query(collection(db, 'users', userId, 'reviews'), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as Review);
    } catch (e) {
      return handleFirestoreError(e, 'list', `users/${userId}/reviews`);
    }
  },

  async addReview(userId: string, review: Omit<Review, 'id' | 'createdAt'>): Promise<void> {
    try {
      await addDoc(collection(db, 'users', userId, 'reviews'), {
        ...review,
        createdAt: new Date().toISOString()
      });
    } catch (e) {
      handleFirestoreError(e, 'create', `users/${userId}/reviews`);
    }
  },

  async getProductReviews(productId: string): Promise<Review[]> {
    try {
      const q = query(collection(db, 'products', productId, 'reviews'), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as Review);
    } catch (e) {
      return handleFirestoreError(e, 'list', `products/${productId}/reviews`);
    }
  },

  async addProductReview(productId: string, review: Omit<Review, 'id' | 'createdAt'>): Promise<void> {
    try {
      await addDoc(collection(db, 'products', productId, 'reviews'), {
        ...review,
        createdAt: new Date().toISOString()
      });
    } catch (e) {
      handleFirestoreError(e, 'create', `products/${productId}/reviews`);
    }
  }
};

export const chatService = {
  async getOrCreateConversation(currentUserId: string, targetUserId: string, names: Record<string, string>, avatars: Record<string, string>): Promise<string> {
    try {
      const q = query(
        collection(db, 'conversations'),
        where('participantIds', 'array-contains', currentUserId)
      );
      const querySnapshot = await getDocs(q);
      const existing = querySnapshot.docs.find(doc => {
        const data = doc.data() as Conversation;
        return data.participantIds.includes(targetUserId);
      });

      if (existing) return existing.id;

      const docRef = await addDoc(collection(db, 'conversations'), {
        participantIds: [currentUserId, targetUserId],
        participantNames: names,
        participantAvatars: avatars,
        lastMessage: '',
        updatedAt: new Date().toISOString()
      });
      return docRef.id;
    } catch (e) {
      return handleFirestoreError(e, 'write', 'conversations');
    }
  },

  listenRooms(userId: string, callback: (rooms: Conversation[]) => void) {
    const q = query(
      collection(db, 'conversations'),
      where('participantIds', 'array-contains', userId)
    );
    return onSnapshot(q, (snapshot) => {
      const rooms = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as Conversation);
      // Sort client-side by updatedAt descending
      rooms.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
      callback(rooms);
    });
  },

  listenMessages(conversationId: string, callback: (msgs: ChatMessage[]) => void) {
    const q = query(
      collection(db, 'conversations', conversationId, 'messages'),
      orderBy('createdAt', 'asc')
    );
    return onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as ChatMessage);
      callback(msgs);
    });
  },

  async sendMessage(conversationId: string, senderId: string, text: string): Promise<void> {
    try {
      const now = new Date().toISOString();
      await addDoc(collection(db, 'conversations', conversationId, 'messages'), {
        senderId,
        text,
        createdAt: now
      });
      await setDoc(doc(db, 'conversations', conversationId), {
        lastMessage: text,
        updatedAt: now
      }, { merge: true });
    } catch (e) {
      handleFirestoreError(e, 'create', `conversations/${conversationId}/messages`);
    }
  }
};

export const aiAssistantService = {
  async saveSession(userId: string, messages: { role: 'user' | 'assistant', content: string }[], title?: string, sessionId?: string): Promise<string> {
    try {
      const now = new Date().toISOString();
      // Use first user message as title if not provided
      const finalTitle = title || messages.find(m => m.role === 'user')?.content.substring(0, 30) || 'Новый чат';
      
      const sessionData = {
        userId,
        messages,
        title: finalTitle,
        updatedAt: now
      };

      if (sessionId) {
        await setDoc(doc(db, 'users', userId, 'ai_chats', sessionId), sessionData);
        return sessionId;
      } else {
        const docRef = await addDoc(collection(db, 'users', userId, 'ai_chats'), sessionData);
        return docRef.id;
      }
    } catch (e) {
      return handleFirestoreError(e, 'write', 'ai_chats');
    }
  },

  async getSessions(userId: string): Promise<AISession[]> {
    try {
      const q = query(collection(db, 'users', userId, 'ai_chats'), orderBy('updatedAt', 'desc'));
      const snap = await getDocs(q);
      return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }) as AISession);
    } catch (e) {
      return handleFirestoreError(e, 'list', 'ai_chats');
    }
  },

  async deleteSession(userId: string, sessionId: string): Promise<void> {
    try {
      await deleteDoc(doc(db, 'users', userId, 'ai_chats', sessionId));
    } catch (e) {
      handleFirestoreError(e, 'delete', `ai_chats/${sessionId}`);
    }
  }
};

export async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if(error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration.");
    }
  }
}
