export interface AppUser {
  uid: string;
  nickname: string;
  phoneNumber: string;
  avatarUrl: string;
  password?: string; // Only for local use/storage
  createdAt: string;
}

export interface Product {
  id: string;
  title: string;
  description: string;
  price: string;
  imageUrl: string;
  sellerId: string;
  sellerNickname: string;
  sellerAvatar: string;
  sellerPhone: string;
  country: string;
  city: string;
  likesCount?: number;
  createdAt: string;
}

export interface CartItem {
  id: string;
  productId: string;
  addedAt: string;
}

export interface Review {
  id: string;
  authorId: string;
  authorNickname: string;
  authorAvatar: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  participantIds: string[];
  participantNames: Record<string, string>;
  participantAvatars: Record<string, string>;
  lastMessage: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  createdAt: string;
}

export interface AISession {
  id: string;
  userId: string;
  title: string;
  messages: { role: 'user' | 'assistant', content: string }[];
  updatedAt: string;
}

export type FirestoreErrorInfo = {
  error: string;
  operationType: 'create' | 'update' | 'delete' | 'list' | 'get' | 'write';
  path: string | null;
  authInfo: {
    userId: string;
    email: string;
    emailVerified: boolean;
    isAnonymous: boolean;
    providerInfo: { providerId: string; displayName: string; email: string; }[];
  }
};
