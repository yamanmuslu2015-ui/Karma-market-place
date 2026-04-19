import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from './lib/firebase';
import { AppUser, Product, CartItem, Review, Conversation, ChatMessage } from './types';
import { userService, productService, cartService, reviewService, chatService, testConnection } from './services/firebaseService';
import { Search, PlusCircle, ShoppingCart, User as UserIcon, LogOut, ArrowLeft, Phone, Heart, Star, MessageSquare, Trash2, MapPin, Sparkles, Lock, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import imageCompression from 'browser-image-compression';
import { AIAssistant } from './components/AIAssistant';

// --- Components ---

function Header({ user, onNavigate, cartCount }: { user: AppUser | null, onNavigate: (page: string) => void, cartCount: number }) {
  return (
    <header className="sticky top-0 z-50 w-full bg-secondary/80 backdrop-blur-md border-b border-primary/10 px-4 md:px-8 py-4 flex items-center justify-between">
      <div 
        className="flex items-center gap-2 cursor-pointer group" 
        onClick={() => onNavigate('feed')}
      >
        <div className="w-10 h-10 bg-primary flex items-center justify-center rounded-xl transition-transform group-hover:scale-105">
          <span className="text-secondary font-serif italic text-2xl">K</span>
        </div>
        <h1 className="text-2xl font-serif italic font-semibold tracking-tight">karma</h1>
      </div>
      
      <div className="flex items-center gap-4 md:gap-6">
        {user ? (
          <>
            <button 
              onClick={() => onNavigate('add')}
              className="hidden md:flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-full hover:bg-accent/90 transition-all font-medium"
            >
              <PlusCircle size={18} />
              <span>Опубликовать</span>
            </button>
            <button onClick={() => onNavigate('add')} className="md:hidden text-primary">
              <PlusCircle size={24} />
            </button>
            
            <button 
              onClick={() => onNavigate('cart')}
              className="relative p-2 text-primary hover:bg-primary/5 rounded-full transition-colors"
            >
              <ShoppingCart size={22} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-accent text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </button>
            
            <button 
              onClick={() => onNavigate('assistant')}
              className="p-2 text-primary hover:bg-primary/5 rounded-full transition-colors group relative"
              title="ИИ Помощник"
            >
              <Sparkles size={22} className="group-hover:text-accent transition-colors" />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-accent rounded-full animate-pulse" />
            </button>
            
            <button 
              onClick={() => onNavigate('profile')}
              className="w-10 h-10 rounded-full border-2 border-primary/10 overflow-hidden hover:border-accent transition-colors"
            >
              <img 
                src={user.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.nickname}`} 
                alt={user.nickname} 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </button>
          </>
        ) : (
          <button 
            onClick={() => onNavigate('login')}
            className="px-6 py-2 bg-primary text-secondary rounded-full font-medium hover:opacity-90 transition-opacity"
          >
            Войти
          </button>
        )}
      </div>
    </header>
  );
}

function ProductCard({ product, onAddToCart, onClick, isInCart, onDelete, onToggleLike, isLiked }: { product: Product, onAddToCart?: (e: React.MouseEvent) => void, onClick?: () => void, isInCart?: boolean, onDelete?: (e: React.MouseEvent) => void, onToggleLike?: (e: React.MouseEvent) => void, isLiked?: boolean, key?: string | number }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-3xl overflow-hidden group cursor-pointer border border-primary/5 hover:shadow-xl hover:shadow-primary/5 transition-all"
      onClick={onClick}
    >
      <div className="aspect-[4/5] relative overflow-hidden bg-secondary">
        <img 
          src={product.imageUrl} 
          alt={product.title} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
           {onToggleLike && (
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onToggleLike?.(e);
              }}
              className={`p-3 rounded-full backdrop-blur-md transition-all flex items-center gap-1.5 ${
                isLiked 
                ? 'bg-red-500 text-white shadow-lg shadow-red-500/30' 
                : 'bg-white/80 text-primary hover:bg-white'
              }`}
            >
              <Heart size={20} className={isLiked ? 'fill-current' : ''} />
              {product.likesCount && product.likesCount > 0 && (
                <span className="text-[10px] font-bold">{product.likesCount}</span>
              )}
            </button>
          )}
        </div>

        <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
          {onAddToCart && (
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onAddToCart?.(e);
              }}
              className={`p-3 rounded-full backdrop-blur-md transition-all ${
                isInCart 
                ? 'bg-accent text-white' 
                : 'bg-white/80 text-primary hover:bg-white'
              }`}
            >
              <ShoppingCart size={20} />
            </button>
          )}

          {onDelete && (
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onDelete?.(e);
              }}
              className="p-3 rounded-full bg-red-500/80 text-white backdrop-blur-md hover:bg-red-500 transition-all opacity-0 group-hover:opacity-100"
            >
              <Trash2 size={20} />
            </button>
          )}
        </div>
        <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end bg-gradient-to-t from-black/20 to-transparent p-4 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity">
           {/* Info overlay on hover if needed */}
        </div>
      </div>
      
      <div className="p-5">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-medium tracking-tight text-primary truncate max-w-[70%]">{product.title}</h3>
          <span className="text-lg font-serif italic text-accent font-semibold">{product.price}</span>
        </div>
        
        <div className="flex items-center gap-1 text-[10px] text-primary/40 font-bold uppercase tracking-wider mb-4">
          <MapPin size={10} />
          <span>{product.city}</span>
        </div>
        
        <div 
          className="flex items-center gap-2 mt-4 pt-4 border-t border-primary/5 cursor-pointer hover:opacity-70 transition-opacity"
          onClick={(e) => {
            e.stopPropagation();
            // Navigate to creator profile logic could go here
          }}
        >
          <div className="w-6 h-6 rounded-full overflow-hidden bg-secondary">
            <img 
              src={product.sellerAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${product.sellerNickname}`} 
              alt={product.sellerNickname} 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <span className="text-xs text-primary/60 font-medium">@{product.sellerNickname}</span>
        </div>
      </div>
    </motion.div>
  );
}

function StarRating({ rating, setRating, interactive = false }: { rating: number, setRating?: (r: number) => void, interactive?: boolean }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={!interactive}
          onClick={() => setRating?.(star)}
          className={`transition-colors ${interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'}`}
        >
          <Star
            size={interactive ? 24 : 16}
            className={`${star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-primary/20'}`}
          />
        </button>
      ))}
    </div>
  );
}

function ReviewsSection({ reviews, targetUserId, currentUser, onReviewAdded, isProduct = false }: { reviews: Review[], targetUserId: string, currentUser: AppUser | null, onReviewAdded: () => void, isProduct?: boolean }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !comment) return;

    setSubmitting(true);
    try {
      const reviewData = {
        authorId: currentUser.uid,
        authorNickname: currentUser.nickname,
        authorAvatar: currentUser.avatarUrl,
        rating,
        comment
      };

      if (isProduct) {
        await reviewService.addProductReview(targetUserId, reviewData);
      } else {
        await reviewService.addReview(targetUserId, reviewData);
      }
      
      setComment('');
      setRating(5);
      onReviewAdded();
    } catch (error) {
      console.error("Review submission error:", error);
      alert("Не удалось отправить отзыв. Пожалуйста, попробуйте позже.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {currentUser && currentUser.uid !== targetUserId && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-3xl border border-primary/5 shadow-sm">
          <h4 className="text-lg font-bold mb-4">Оставить отзыв</h4>
          <div className="mb-4">
            <StarRating rating={rating} setRating={setRating} interactive />
          </div>
          <textarea
            placeholder="Что вы думаете об этом продавце?"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="w-full p-4 bg-secondary/50 rounded-2xl border-2 border-transparent focus:border-accent/30 focus:bg-white outline-none transition-all resize-none mb-4"
            rows={3}
            required
          />
          <button
            type="submit"
            disabled={submitting}
            className="px-8 py-3 bg-primary text-secondary rounded-xl font-bold hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {submitting ? 'Отправка...' : 'Отправить'}
          </button>
        </form>
      )}

      <div className="space-y-4">
        {reviews.length > 0 ? (
          reviews.map((review) => (
            <div key={review.id} className="bg-white p-6 rounded-3xl border border-primary/5 shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <img
                  src={review.authorAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${review.authorNickname}`}
                  alt={review.authorNickname}
                  className="w-10 h-10 rounded-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <div className="font-bold">@{review.authorNickname}</div>
                  <StarRating rating={review.rating} />
                </div>
              </div>
              <p className="text-primary/80">{review.comment}</p>
            </div>
          ))
        ) : (
          <div className="text-center py-12 text-primary/30 italic">
            Отзывов пока нет. Будьте первым!
          </div>
        )}
      </div>
    </div>
  );
}

function ChatRoom({ conversation, currentUser, onBack }: { conversation: Conversation, currentUser: AppUser, onBack: () => void, key?: string | number }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');
  
  useEffect(() => {
    const unsub = chatService.listenMessages(conversation.id, setMessages);
    return () => unsub();
  }, [conversation.id]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    await chatService.sendMessage(conversation.id, currentUser.uid, text.trim());
    setText('');
  };

  const otherId = conversation.participantIds.find(id => id !== currentUser.uid) || '';

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 h-[calc(100vh-180px)] flex flex-col">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={onBack} className="p-2 hover:bg-primary/5 rounded-full"><ArrowLeft size={20} /></button>
        <div className="flex items-center gap-3">
          <img 
            src={conversation.participantAvatars[otherId]} 
            className="w-10 h-10 rounded-full object-cover" 
            alt={conversation.participantNames[otherId]}
          />
          <h3 className="font-bold text-xl">{conversation.participantNames[otherId]}</h3>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 mb-6 pr-2">
        {messages.map(m => (
          <div key={m.id} className={`flex ${m.senderId === currentUser.uid ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[70%] p-4 rounded-3xl ${m.senderId === currentUser.uid ? 'bg-primary text-secondary rounded-tr-none' : 'bg-white border border-primary/5 shadow-sm rounded-tl-none'}`}>
              <p>{m.text}</p>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={handleSend} className="flex gap-4">
        <input 
          type="text" 
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Напишите сообщение..."
          className="flex-1 p-4 bg-white rounded-2xl border border-primary/5 focus:outline-none focus:border-accent/40 shadow-sm"
        />
        <button type="submit" className="px-8 py-2 bg-accent text-white rounded-2xl font-bold">Отправить</button>
      </form>
    </div>
  );
}

function ConversationsList({ currentUser, onSelect }: { currentUser: AppUser, onSelect: (c: Conversation) => void, key?: string | number }) {
  const [conversations, setConversations] = useState<Conversation[]>([]);

  useEffect(() => {
    const unsub = chatService.listenRooms(currentUser.uid, setConversations);
    return () => unsub();
  }, [currentUser.uid]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h2 className="text-4xl font-serif italic font-bold mb-8">Ваши диалоги</h2>
      <div className="space-y-4">
        {conversations.map(c => {
          const otherId = c.participantIds.find(id => id !== currentUser.uid) || '';
          return (
            <div 
              key={c.id} 
              onClick={() => onSelect(c)}
              className="bg-white p-6 rounded-[2rem] border border-primary/5 shadow-sm hover:shadow-md transition-all cursor-pointer flex items-center gap-6"
            >
              <img src={c.participantAvatars[otherId]} className="w-16 h-16 rounded-full object-cover" alt={c.participantNames[otherId]} />
              <div className="flex-1">
                <h4 className="font-bold text-lg">{c.participantNames[otherId]}</h4>
                <p className="text-primary/50 truncate max-w-sm">{c.lastMessage || 'Начните общение...'}</p>
              </div>
              <div className="text-xs text-primary/20">{new Date(c.updatedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
            </div>
          );
        })}
        {conversations.length === 0 && (
          <div className="text-center py-24 text-primary/20 italic">Здесь пока пусто...</div>
        )}
      </div>
    </div>
  );
}

function Feed({ products, onAddToCart, onProductClick, cartItems, onToggleLike, likedProductIds }: { products: Product[], onAddToCart: (p: Product) => void, onProductClick: (p: Product) => void, cartItems: CartItem[], onToggleLike: (id: string) => void, likedProductIds: Set<string>, key?: string | number }) {
  const [searchTerm, setSearchTerm] = useState('');
  
  const filteredProducts = products.filter(p => 
    p.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
      <div className="mb-12 max-w-2xl mx-auto relative group">
        <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none text-primary/30 group-focus-within:text-accent transition-colors">
          <Search size={22} />
        </div>
        <input 
          type="text" 
          placeholder="Искать сокровища..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full py-5 pl-16 pr-6 bg-white border-2 border-primary/5 rounded-3xl text-lg focus:outline-none focus:border-accent/40 shadow-sm transition-all"
        />
      </div>
      
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
          {filteredProducts.map(p => (
            <ProductCard 
              key={p.id} 
              product={p} 
              onAddToCart={(e) => { e.stopPropagation(); onAddToCart(p); }}
              onClick={() => onProductClick(p)}
              isInCart={cartItems.some(item => item.productId === p.id)}
              onToggleLike={(e) => { e.stopPropagation(); onToggleLike(p.id); }}
              isLiked={likedProductIds.has(p.id)}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-24">
          <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center mx-auto mb-6">
            <Search size={32} className="text-primary/20" />
          </div>
          <h3 className="text-2xl font-serif italic mb-2">Ничего не найдено</h3>
          <p className="text-primary/50">Попробуйте изменить запрос</p>
        </div>
      )}
    </div>
  );
}

function ProductDetail({ product, onBack, onAddToCart, isInCart, viewProfile, currentUser, onCall, onToggleLike, isLiked }: { product: Product, onBack: () => void, onAddToCart: () => void, isInCart: boolean, viewProfile: (uid: string) => void, currentUser: AppUser | null, onCall: (p: Product) => void, onToggleLike: () => void, isLiked: boolean, key?: string | number }) {
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    const loadReviews = async () => {
      const data = await reviewService.getProductReviews(product.id);
      setReviews(data);
    };
    loadReviews();
  }, [product.id]);

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }}
      className="max-w-6xl mx-auto px-4 py-8"
    >
      <button 
        onClick={onBack}
        className="mb-8 flex items-center gap-2 text-primary/60 hover:text-primary transition-colors font-medium"
      >
        <ArrowLeft size={20} />
        <span>Назад к поиску</span>
      </button>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="rounded-3xl overflow-hidden bg-white shadow-2xl shadow-primary/5 aspect-square">
          <img 
            src={product.imageUrl} 
            alt={product.title} 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
        
        <div className="flex flex-col">
          <div className="mb-8">
            <h2 className="text-4xl md:text-5xl font-serif italic font-bold mb-4 tracking-tight leading-tight">{product.title}</h2>
            <div className="flex flex-col gap-2 py-4 border-y border-primary/5">
              <div className="flex items-center justify-between">
                <span className="text-3xl font-serif text-accent font-bold italic">{product.price}</span>
                <button 
                  onClick={onToggleLike}
                  className={`flex items-center gap-2 px-6 py-3 rounded-full transition-all border-2 ${
                    isLiked 
                    ? 'bg-red-500 border-red-500 text-white shadow-lg shadow-red-500/20' 
                    : 'bg-white border-primary/5 text-primary/60 hover:border-red-500 hover:text-red-500'
                  }`}
                >
                  <Heart size={20} className={isLiked ? 'fill-current' : ''} />
                  <span className="font-bold">{product.likesCount || 0}</span>
                </button>
              </div>
              <div className="flex items-center gap-2 text-primary/50 text-sm font-medium">
                <MapPin size={14} />
                <span>{product.country}, {product.city}</span>
              </div>
            </div>
          </div>
          
          <div className="mb-8">
            <h4 className="text-xs uppercase tracking-widest font-bold text-primary/30 mb-4">Описание</h4>
            <p className="text-lg text-primary/80 leading-relaxed whitespace-pre-wrap">{product.description}</p>
          </div>
          
          <div className="flex items-center justify-between p-6 bg-white rounded-3xl border border-primary/5 mb-8 transition-all">
            <div 
              className="flex items-center gap-4 cursor-pointer hover:opacity-70 transition-opacity"
              onClick={() => viewProfile(product.sellerId)}
            >
              <div className="w-16 h-16 rounded-full overflow-hidden bg-secondary">
                <img 
                  src={product.sellerAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${product.sellerNickname}`} 
                  alt={product.sellerNickname} 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div>
                <div className="text-lg font-bold">{product.sellerNickname}</div>
                <div className="text-sm text-primary/60 font-medium italic underline decoration-dotted">Профиль продавца</div>
              </div>
            </div>
          </div>
          
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <button 
              onClick={() => onCall(product)}
              className="flex items-center justify-center gap-3 px-6 py-5 bg-primary text-secondary rounded-2xl font-bold hover:scale-[1.02] transition-transform shadow-xl shadow-primary/10 sm:col-span-1"
            >
              <Phone size={20} />
              <span>Позвонить</span>
            </button>
            <button 
              onClick={onAddToCart}
              className={`flex items-center justify-center gap-3 px-6 py-5 rounded-2xl font-bold transition-all border-2 border-primary sm:col-span-1 lg:col-span-2 ${
                isInCart 
                ? 'bg-transparent text-primary' 
                : 'bg-accent border-accent text-white hover:opacity-90 shadow-xl shadow-accent/10'
              }`}
            >
              <ShoppingCart size={20} />
              <span>{isInCart ? 'В корзине' : 'В корзину'}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mt-20 max-w-2xl">
        <div className="flex items-center gap-4 mb-10">
          <h3 className="text-4xl font-serif italic font-bold">Отзывы об этом товаре</h3>
          <div className="flex-1 h-px bg-primary/5" />
        </div>
        <ReviewsSection 
          reviews={reviews} 
          targetUserId={product.id} // Reusing ID for product context
          currentUser={currentUser} 
          onReviewAdded={async () => {
            const data = await reviewService.getProductReviews(product.id);
            setReviews(data);
          }}
          isProduct
        />
      </div>
    </motion.div>
  );
}

function SoldPrompt({ product, onClose, onConfirm }: { product: {id: string, title: string}, onClose: () => void, onConfirm: () => void }) {
  return (
    <div className="fixed inset-0 z-[200] bg-primary/40 backdrop-blur-md flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white max-w-md w-full rounded-[2.5rem] p-10 text-center shadow-2xl"
      >
        <div className="w-20 h-20 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <Heart size={40} className="text-accent" />
        </div>
        <h3 className="text-2xl font-serif italic font-bold mb-4">Вы продали "{product.title}"?</h3>
        <p className="text-primary/60 mb-8 leading-relaxed">Система Karma заметила, что по этому товару поступал звонок. Если предмет продан, мы можем убрать его из ленты.</p>
        
        <div className="flex flex-col gap-3">
          <button 
            onClick={onConfirm}
            className="w-full py-4 bg-primary text-secondary rounded-2xl font-bold hover:opacity-90 transition-opacity"
          >
            Да, убрать товар
          </button>
          <button 
            onClick={onClose}
            className="w-full py-4 bg-secondary text-primary rounded-2xl font-bold hover:bg-primary/5 transition-colors"
          >
            Еще нет
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function LoginForm({ onLogin, onSwitchToRegister, onGoogleLogin }: { onLogin: (user: AppUser) => void, onSwitchToRegister: () => void, onGoogleLogin: () => void }) {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || !password) return;
    setLoading(true);
    setError('');
    try {
      const user = await userService.loginManual(phone, password);
      if (user) {
        onLogin(user);
        localStorage.setItem('karma_user', JSON.stringify(user));
      }
    } catch (err: any) {
      setError('Ошибка входа. Проверьте номер и пароль.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-primary/20 backdrop-blur-xl flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="bg-white w-full max-w-md rounded-[2.5rem] p-10 shadow-2xl max-h-full overflow-y-auto custom-scrollbar"
      >
        <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <Lock size={30} className="text-accent" />
        </div>
        <h2 className="text-3xl font-serif italic font-bold mb-2 text-center">Вход в Karma</h2>
        <p className="text-primary/50 text-center mb-8">Введите свои данные для входа</p>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest font-bold text-primary/40 pl-2">Номер телефона</label>
            <input 
              type="tel" 
              placeholder="+7 (___) ___ __ __" 
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full p-4 bg-secondary/50 rounded-2xl border-2 border-transparent focus:border-accent/30 focus:bg-white outline-none transition-all"
              required
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest font-bold text-primary/40 pl-2">Пароль</label>
            <input 
              type="password" 
              placeholder="••••••••" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-4 bg-secondary/50 rounded-2xl border-2 border-transparent focus:border-accent/30 focus:bg-white outline-none transition-all"
              required
            />
          </div>

          {error && <p className="text-red-500 text-sm text-center font-bold font-serif italic">{error}</p>}
          
          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-5 bg-primary text-secondary rounded-2xl font-bold hover:opacity-90 transition-opacity flex items-center justify-center shadow-xl shadow-primary/10 disabled:opacity-50"
          >
            {loading ? 'Входим...' : 'Войти'}
          </button>

          <p className="text-center text-primary/40 text-sm">
            Нет аккаунта? <button type="button" onClick={onSwitchToRegister} className="text-accent font-bold hover:underline">Зарегистрироваться</button>
          </p>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-primary/10"></span>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-4 text-primary/30 font-bold tracking-widest">или</span>
            </div>
          </div>

          <button 
            type="button"
            onClick={onGoogleLogin}
            className="w-full py-4 bg-white border-2 border-primary/10 text-primary rounded-2xl font-bold hover:bg-secondary transition-all flex items-center justify-center gap-3 shadow-sm hover:shadow-md"
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="Google" />
            <span>Войти через Google</span>
          </button>
        </form>
      </motion.div>
    </div>
  );
}

function RegisterForm({ onUpdate, onBackToLogin, onGoogleLogin }: { onUpdate: (user: AppUser) => void, onBackToLogin: () => void, onGoogleLogin: () => void }) {
  const [nickname, setNickname] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [avatar, setAvatar] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname || !phone || !password) return;
    
    setLoading(true);
    setError('');
    try {
      const newUser = await userService.registerManual({
        nickname,
        phoneNumber: phone,
        password,
        avatarUrl: avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${nickname}`,
      });
      localStorage.setItem('karma_user', JSON.stringify(newUser));
      onUpdate(newUser);
    } catch (err: any) {
      setError(err.message || 'Ошибка регистрации');
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const options = {
          maxSizeMB: 0.1,
          maxWidthOrHeight: 400,
          useWebWorker: true,
        };
        const compressedFile = await imageCompression(file, options);
        const reader = new FileReader();
        reader.onloadend = () => setAvatar(reader.result as string);
        reader.readAsDataURL(compressedFile);
      } catch (error) {
        console.error('Avatar compression error:', error);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-primary/20 backdrop-blur-xl flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="bg-white w-full max-w-md rounded-[2.5rem] p-10 shadow-2xl border border-primary/5 max-h-full overflow-y-auto custom-scrollbar"
      >
        <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <ShieldCheck size={30} className="text-accent" />
        </div>
        <h2 className="text-3xl font-serif italic font-bold mb-2 text-center">Регистрация</h2>
        <p className="text-primary/50 text-center mb-8">Создайте свой профиль Karma</p>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex flex-col items-center mb-4">
            <div className="relative group">
              <div className="w-24 h-24 rounded-full overflow-hidden bg-secondary border-4 border-secondary shadow-inner">
                <img 
                  src={avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${nickname || 'karma'}`} 
                  alt="Avatar" 
                  className="w-full h-full object-cover"
                />
              </div>
              <label 
                htmlFor="avatar-upload" 
                className="absolute inset-0 flex items-center justify-center bg-black/40 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-xs font-bold uppercase tracking-wider"
              >
                Изменить
              </label>
              <input 
                id="avatar-upload" 
                type="file" 
                accept="image/*" 
                onChange={handleAvatarChange} 
                className="hidden" 
              />
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest font-bold text-primary/40 pl-2">Никнейм</label>
              <input 
                type="text" 
                placeholder="Как вас называть?" 
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className="w-full p-4 bg-secondary/50 rounded-2xl border-2 border-transparent focus:border-accent/30 focus:bg-white outline-none transition-all"
                required
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest font-bold text-primary/40 pl-2">Номер телефона</label>
              <input 
                type="tel" 
                placeholder="+7 (___) ___ __ __" 
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full p-4 bg-secondary/50 rounded-2xl border-2 border-transparent focus:border-accent/30 focus:bg-white outline-none transition-all"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest font-bold text-primary/40 pl-2">Пароль</label>
              <input 
                type="password" 
                placeholder="Минимум 6 символов" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-4 bg-secondary/50 rounded-2xl border-2 border-transparent focus:border-accent/30 focus:bg-white outline-none transition-all"
                required
              />
            </div>
          </div>

          {error && <p className="text-red-500 text-sm text-center font-bold font-serif italic">{error}</p>}
          
          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-5 bg-primary text-secondary rounded-2xl font-bold hover:opacity-90 transition-opacity flex items-center justify-center shadow-xl shadow-primary/10 disabled:opacity-50"
          >
            {loading ? 'Создаем...' : 'Зарегистрироваться'}
          </button>

          <p className="text-center text-primary/40 text-sm">
            Уже есть аккаунт? <button type="button" onClick={onBackToLogin} className="text-accent font-bold hover:underline">Войти</button>
          </p>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-primary/10"></span>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-4 text-primary/30 font-bold tracking-widest">или</span>
            </div>
          </div>

          <button 
            type="button"
            onClick={onGoogleLogin}
            className="w-full py-4 bg-white border-2 border-primary/10 text-primary rounded-2xl font-bold hover:bg-secondary transition-all flex items-center justify-center gap-3 shadow-sm hover:shadow-md"
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="Google" />
            <span>Регистрация через Google</span>
          </button>
        </form>
      </motion.div>
    </div>
  );
}

function AddProductForm({ user, onComplete }: { user: AppUser, onComplete: () => void, key?: string | number }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [image, setImage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const options = {
          maxSizeMB: 0.1,
          maxWidthOrHeight: 800,
          useWebWorker: true,
        };
        const compressedFile = await imageCompression(file, options);
        const reader = new FileReader();
        reader.onloadend = () => setImage(reader.result as string);
        reader.readAsDataURL(compressedFile);
      } catch (error) {
        console.error('Compression error:', error);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !image) return;
    
    setLoading(true);
    await productService.create({
      title,
      description,
      price: price || 'Договорная',
      imageUrl: image,
      sellerId: user.uid,
      sellerNickname: user.nickname,
      sellerAvatar: user.avatarUrl,
      sellerPhone: user.phoneNumber,
      country: country || 'Не указана',
      city: city || 'Не указан'
    });
    setLoading(false);
    onComplete();
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="bg-white rounded-[2.5rem] p-8 md:p-12 shadow-2xl shadow-primary/5 border border-primary/5">
        <h2 className="text-4xl font-serif italic font-bold mb-8 text-center leading-tight">Что вы хотите опубликовать?</h2>
        
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="flex flex-col items-center">
            <div className={`w-full aspect-video rounded-3xl overflow-hidden bg-secondary border-2 border-dashed border-primary/10 relative group transition-all hover:border-accent/30 ${image ? 'border-none shadow-xl' : ''}`}>
              {image ? (
                <>
                  <img src={image} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <label htmlFor="p-img" className="px-6 py-2 bg-white text-primary rounded-full cursor-pointer font-bold text-sm">Сменить фото</label>
                  </div>
                </>
              ) : (
                <label htmlFor="p-img" className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer p-6 text-center">
                  <div className="w-16 h-16 bg-primary/5 rounded-full flex items-center justify-center mb-4 transition-transform group-hover:scale-110">
                    <PlusCircle size={32} className="text-primary/30" />
                  </div>
                  <span className="text-lg font-medium text-primary/60">Загрузите красивое фото</span>
                  <span className="text-xs text-primary/30 mt-2 uppercase tracking-widest font-bold">Фото будет сжато автоматически</span>
                </label>
              )}
              <input id="p-img" type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest font-bold text-primary/40 pl-2">Страна</label>
              <input 
                type="text" 
                placeholder="Напр., Россия" 
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full p-4 bg-secondary/50 rounded-2xl border-2 border-transparent focus:border-accent/30 focus:bg-white outline-none transition-all"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest font-bold text-primary/40 pl-2">Город</label>
              <input 
                type="text" 
                placeholder="Напр., Москва" 
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full p-4 bg-secondary/50 rounded-2xl border-2 border-transparent focus:border-accent/30 focus:bg-white outline-none transition-all"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest font-bold text-primary/40 pl-2">Название</label>
              <input 
                type="text" 
                placeholder="Напр., Винтажное кресло" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full p-4 bg-secondary/50 rounded-2xl border-2 border-transparent focus:border-accent/30 focus:bg-white outline-none transition-all"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest font-bold text-primary/40 pl-2">Цена</label>
              <input 
                type="text" 
                placeholder="1000₽ / Бесплатно / Договор" 
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full p-4 bg-secondary/50 rounded-2xl border-2 border-transparent focus:border-accent/30 focus:bg-white outline-none transition-all"
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest font-bold text-primary/40 pl-2">Описание</label>
            <textarea 
              placeholder="Расскажите историю этого предмета..." 
              value={description}
              rows={4}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-4 bg-secondary/50 rounded-2xl border-2 border-transparent focus:border-accent/30 focus:bg-white outline-none transition-all resize-none"
            />
          </div>
          
          <div className="flex justify-center pt-8">
            <button 
              type="submit" 
              disabled={loading}
              className="px-12 py-5 bg-primary text-secondary rounded-2xl font-bold hover:scale-[1.02] transition-all flex items-center gap-3 shadow-xl shadow-primary/10 disabled:opacity-50"
            >
              {loading ? 'Публикация...' : (
                <>
                  <PlusCircle size={20} />
                  <span>Опубликовать в Karma</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ProfileView({ user, products, isOwn, onLogout, currentUser, reviews, onReviewAdded, onDeleteProduct, onToggleLike, likedProductIds, onWrite, loadingWrite, onProductClick }: { user: AppUser, products: Product[], isOwn?: boolean, onLogout?: () => void, key?: string | number, currentUser: AppUser | null, reviews: Review[], onReviewAdded: () => void, onDeleteProduct?: (id: string) => void, onToggleLike?: (id: string) => void, likedProductIds?: Set<string>, onWrite?: (uid: string) => void, loadingWrite?: boolean, onProductClick?: (p: Product) => void }) {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="bg-white rounded-[3rem] p-10 md:p-16 mb-16 shadow-2xl shadow-primary/5 border border-primary/5 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-accent/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row items-center gap-10">
          <div className="w-48 h-48 rounded-full overflow-hidden border-4 border-secondary shadow-2xl relative group">
            <img 
              src={user.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.nickname}`} 
              alt={user.nickname} 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          
          <div className="flex-1 text-center md:text-left">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mb-4">
              <h2 className="text-5xl font-serif italic font-bold tracking-tight">{user.nickname}</h2>
              {isOwn && (
                <button 
                  onClick={onLogout}
                  className="p-3 bg-secondary text-primary/40 hover:text-red-500 rounded-full transition-colors"
                >
                  <LogOut size={20} />
                </button>
              )}
            </div>
            <div className="flex flex-wrap justify-center md:justify-start items-center gap-6 text-primary/60 font-medium">
              <div className="flex items-center gap-2">
                <Phone size={16} />
                <span>{user.phoneNumber}</span>
              </div>
              <div className="flex items-center gap-2">
                <Heart size={16} />
                <span>{products.length} объявлений</span>
              </div>
              <div className="flex items-center gap-2">
                <Star size={16} className="fill-yellow-400 text-yellow-400" />
                <span>{reviews.length} отзывов</span>
              </div>
            </div>
            
            {!isOwn && onWrite && (
              <div className="mt-8 flex justify-center md:justify-start">
                <button 
                  onClick={() => onWrite(user.uid)}
                  disabled={loadingWrite}
                  className="flex items-center gap-3 px-8 py-4 bg-primary text-secondary rounded-2xl font-bold hover:scale-[1.02] transition-all disabled:opacity-50 shadow-xl shadow-primary/10"
                >
                  <MessageSquare size={20} />
                  <span>{loadingWrite ? 'Загрузка...' : 'Написать продавцу'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-4 mb-10">
            <h3 className="text-2xl font-serif italic font-bold">Опубликованные товары</h3>
            <div className="flex-1 h-px bg-primary/5" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            {products.map(p => (
              <ProductCard 
                key={p.id} 
                product={p} 
                onDelete={isOwn ? (e) => { e.stopPropagation(); onDeleteProduct?.(p.id); } : undefined}
                onToggleLike={(e) => { e.stopPropagation(); onToggleLike?.(p.id); }}
                isLiked={likedProductIds?.has(p.id)}
                onClick={() => onProductClick?.(p)}
              />
            ))}
            {products.length === 0 && (
              <div className="col-span-full py-12 text-center text-primary/30 italic">
                Здесь пока ничего нет...
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="flex items-center gap-4 mb-10">
            <h3 className="text-2xl font-serif italic font-bold">Отзывы</h3>
            <div className="flex-1 h-px bg-primary/5" />
          </div>
          <ReviewsSection 
            reviews={reviews} 
            targetUserId={user.uid} 
            currentUser={currentUser} 
            onReviewAdded={onReviewAdded}
          />
        </div>
      </div>
    </div>
  );
}

function CartView({ items, products, onRemove, onCheckout, viewProduct }: { items: CartItem[], products: Product[], onRemove: (id: string) => void, onCheckout: () => void, viewProduct: (p: Product) => void, key?: string | number }) {
  const cartProducts = items.map(item => ({
    ...item,
    info: products.find(p => p.id === item.productId)
  })).filter(item => item.info);

  const totalCount = cartProducts.length;

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="flex items-end justify-between mb-12">
        <div>
          <h2 className="text-5xl font-serif italic font-bold mb-2 tracking-tight">Ваша корзина</h2>
          <p className="text-primary/50 font-medium">{totalCount} предметов сохранено</p>
        </div>
      </div>
      
      {totalCount > 0 ? (
        <div className="space-y-4">
          {cartProducts.map((item: any) => (
            <motion.div 
              key={item.id}
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white p-6 rounded-[2rem] flex items-center gap-6 border border-primary/5 shadow-sm hover:shadow-md transition-shadow group"
            >
              <div 
                className="w-24 h-24 rounded-2xl overflow-hidden cursor-pointer"
                onClick={() => viewProduct(item.info)}
              >
                <img src={item.info.imageUrl} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1">
                <h3 
                  className="text-xl font-bold mb-1 cursor-pointer hover:text-accent transition-colors"
                  onClick={() => viewProduct(item.info)}
                >{item.info.title}</h3>
                <span className="text-lg font-serif italic text-accent font-semibold">{item.info.price}</span>
              </div>
              <button 
                onClick={() => onRemove(item.id)}
                className="p-4 text-primary/20 hover:text-red-500 rounded-full hover:bg-red-50 transition-all"
              >
                <LogOut size={20} className="rotate-180" />
              </button>
            </motion.div>
          ))}
          
          <div className="mt-12 pt-12 border-t border-primary/5 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="text-center md:text-left">
              <p className="text-primary/50 text-sm font-medium uppercase tracking-widest mb-1">Финальный шаг</p>
              <p className="text-lg font-medium">Свяжитесь с владельцами для покупки</p>
            </div>
            <button 
              onClick={onCheckout}
              className="px-12 py-5 bg-primary text-secondary rounded-2xl font-bold text-lg hover:scale-[1.02] transition-transform shadow-2xl shadow-primary/10"
            >
              Перейти к оформлению
            </button>
          </div>
        </div>
      ) : (
        <div className="text-center py-32 bg-white rounded-[3rem] border border-dashed border-primary/10">
          <div className="w-24 h-24 bg-primary/5 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingCart size={40} className="text-primary/10" />
          </div>
          <h3 className="text-2xl font-serif italic mb-2">Корзина пуста</h3>
          <p className="text-primary/50 mb-8">Исследуйте Karma, чтобы найти что-то особенное</p>
          <button 
            onClick={() => window.location.reload()} // Just reset view to feed
            className="px-8 py-3 bg-secondary border border-primary text-primary rounded-full font-bold hover:bg-primary hover:text-secondary transition-colors"
          >
            Начать поиск
          </button>
        </div>
      )}
    </div>
  );
}

// --- Main App ---

export default function App() {
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [view, setView] = useState<'feed' | 'add' | 'profile' | 'cart' | 'detail' | 'other-profile' | 'assistant'>('feed');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedProfile, setSelectedProfile] = useState<{user: AppUser, products: Product[], reviews: Review[]} | null>(null);
  const [likedProductIds, setLikedProductIds] = useState<Set<string>>(new Set());
  const [showRegister, setShowRegister] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    testConnection();
    const storedUser = localStorage.getItem('karma_user');
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
      setLoading(false);
    } else {
      setLoading(false);
    }
    loadProducts();
  }, []);

  const loadProducts = async () => {
    const data = await productService.getAll();
    setProducts(data);
  };

  const loadLikes = async (uid: string) => {
    // This is a simplified way to fetch likes if we had a user-likes collection
    // But since we use product subcollections, we'll fetch them as we load products or on demand.
    // For now, let's keep it empty and fetch per product in ProductCard/Detail for simplicity
    // or fetch from a global query if needed.
  };

  const handleToggleLike = async (productId: string) => {
    if (!currentUser) {
      handleLogin();
      return;
    }

    // Optimistic UI update
    const isLiking = !likedProductIds.has(productId);
    setLikedProductIds(prev => {
      const next = new Set(prev);
      if (isLiking) next.add(productId);
      else next.delete(productId);
      return next;
    });

    // Background update
    await productService.toggleLike(productId, currentUser.uid);
    
    // Refresh products to ensure sync
    loadProducts();
  };

  const loadCart = async (uid: string) => {
    const items = await cartService.getItems(uid);
    setCartItems(items);
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!window.confirm('Вы уверены, что хотите удалить этот товар?')) return;
    await productService.delete(productId);
    loadProducts();
    if (currentUser) loadCart(currentUser.uid);
  };

  const handleCall = (product: Product) => {
    window.location.href = `tel:${product.sellerPhone}`;
    // Track that we called about this product
    localStorage.setItem('lastCalledProduct', JSON.stringify({
      id: product.id,
      title: product.title,
      time: Date.now()
    }));
  };

  const [showSoldPrompt, setShowSoldPrompt] = useState<{id: string, title: string} | null>(null);

  useEffect(() => {
    const checkSold = () => {
      const stored = localStorage.getItem('lastCalledProduct');
      if (stored) {
        const product = JSON.parse(stored);
        // Show prompt if 1 minute has passed since call (for demo purposes, usually longer)
        if (Date.now() - product.time > 60000) {
          setShowSoldPrompt(product);
          localStorage.removeItem('lastCalledProduct');
        }
      }
    };
    const interval = setInterval(checkSold, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleLogin = () => {
    setShowLogin(true);
    setShowRegister(false);
  };

  const handleGoogleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const googleUser = result.user;
      
      // Try to find manual user with this UID or email first
      // Actually, my manual auth stores users by phone. Google users don't have phone necessarily.
      // So I'll check if a profile exists by UID.
      let appUser = await userService.getProfile(googleUser.uid);
      
      if (!appUser) {
        // Auto-register if not found
        appUser = await userService.registerManual({
          uid: googleUser.uid, // Ensuring it uses the same UID
          nickname: googleUser.displayName || 'Пользователь',
          phoneNumber: googleUser.phoneNumber || 'Google User',
          password: 'google_authenticated',
          avatarUrl: googleUser.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${googleUser.uid}`,
        });
      }

      setCurrentUser(appUser);
      localStorage.setItem('karma_user', JSON.stringify(appUser));
      setShowLogin(false);
      setShowRegister(false);
      loadCart(appUser.uid);
    } catch (error: any) {
      console.error('Google login error:', error);
      alert('Ошибка при входе через Google: ' + error.message);
    }
  };
  
  const handleLogout = () => {
    auth.signOut();
    localStorage.removeItem('karma_user');
    setCurrentUser(null);
    setView('feed');
  };

  const handleAddToCart = async (product: Product) => {
    if (!currentUser) {
      setShowRegister(true);
      return;
    }
    
    const alreadyInCart = cartItems.find(item => item.productId === product.id);
    if (!alreadyInCart) {
      await cartService.addToCart(currentUser.uid, product.id);
      loadCart(currentUser.uid);
    } else {
      setView('cart');
    }
  };

  const viewOtherProfile = async (uid: string) => {
    if (currentUser && uid === currentUser.uid) {
      setView('profile');
      return;
    }
    const profile = await userService.getProfile(uid);
    const userProducts = await productService.getByUser(uid);
    const reviews = await reviewService.getReviews(uid);
    if (profile) {
      setSelectedProfile({ user: profile, products: userProducts, reviews });
      setView('other-profile');
    }
  };

  const [profileLoading, setProfileLoading] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-secondary">
        <motion.div 
          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center shadow-2xl"
        >
          <span className="text-secondary font-serif italic text-3xl">K</span>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <Header 
        user={currentUser} 
        cartCount={cartItems.length}
        onNavigate={(p) => {
          if (p === 'login') {
            handleLogin();
          } else if (['add', 'cart', 'profile'].includes(p) && !currentUser) {
            handleLogin();
          } else {
            setView(p as any);
          }
        }} 
      />

      <AnimatePresence mode="wait">
        {view === 'feed' && (
          <Feed 
            key="feed"
            products={products} 
            cartItems={cartItems}
            onAddToCart={handleAddToCart}
            onProductClick={(p) => {
              setSelectedProduct(p);
              setView('detail');
            }}
            onToggleLike={handleToggleLike}
            likedProductIds={likedProductIds}
          />
        )}
        
        {view === 'add' && currentUser && (
          <AddProductForm 
            key="add"
            user={currentUser} 
            onComplete={() => {
              loadProducts();
              setView('feed');
            }} 
          />
        )}
        
        {view === 'profile' && currentUser && (
          <ProfileView 
            key="profile"
            user={currentUser} 
            products={products.filter(p => p.sellerId === currentUser.uid)}
            isOwn
            onLogout={handleLogout}
            currentUser={currentUser}
            reviews={[]} // Personal profile reviews can be fetched but usually users look at own products mostly.
            onReviewAdded={() => {}}
            onDeleteProduct={handleDeleteProduct}
            onToggleLike={handleToggleLike}
            likedProductIds={likedProductIds}
            onProductClick={(p) => {
              setSelectedProduct(p);
              setView('detail');
            }}
          />
        )}

        {view === 'other-profile' && selectedProfile && (
          <ProfileView 
            key="other"
            user={selectedProfile.user} 
            products={selectedProfile.products}
            currentUser={currentUser}
            reviews={selectedProfile.reviews}
            onReviewAdded={() => viewOtherProfile(selectedProfile.user.uid)}
            onToggleLike={handleToggleLike}
            likedProductIds={likedProductIds}
            onProductClick={(p) => {
              setSelectedProduct(p);
              setView('detail');
            }}
          />
        )}

        {view === 'cart' && currentUser && (
          <CartView 
            key="cart"
            items={cartItems}
            products={products}
            onRemove={async (id) => {
              await cartService.removeFromCart(currentUser.uid, id);
              loadCart(currentUser.uid);
            }}
            onCheckout={() => {
              alert('В Karma покупка происходит напрямую. Позвоните владельцам товаров!');
            }}
            viewProduct={(p) => {
              setSelectedProduct(p);
              setView('detail');
            }}
          />
        )}

        {view === 'detail' && selectedProduct && (
          <ProductDetail 
            key={`detail-${selectedProduct.id}`}
            product={selectedProduct}
            onBack={() => setView('feed')}
            onAddToCart={() => handleAddToCart(selectedProduct)}
            isInCart={cartItems.some(i => i.productId === selectedProduct.id)}
            viewProfile={viewOtherProfile}
            currentUser={currentUser}
            onCall={handleCall}
            onToggleLike={() => handleToggleLike(selectedProduct.id)}
            isLiked={likedProductIds.has(selectedProduct.id)}
          />
        )}

        {view === 'assistant' && (
          <AIAssistant 
            key="assistant"
            user={currentUser}
            products={products}
            onBack={() => setView('feed')}
            onProductClick={(p) => {
              setSelectedProduct(p);
              setView('detail');
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showRegister && (
          <RegisterForm 
            onUpdate={(user) => {
              setCurrentUser(user);
              setShowRegister(false);
              setView('feed');
            }} 
            onBackToLogin={() => {
              setShowRegister(false);
              setShowLogin(true);
            }}
            onGoogleLogin={handleGoogleLogin}
          />
        )}

        {showLogin && (
          <LoginForm 
            onLogin={(user) => {
              setCurrentUser(user);
              setShowLogin(false);
              setView('feed');
              loadCart(user.uid);
            }}
            onSwitchToRegister={() => {
              setShowLogin(false);
              setShowRegister(true);
            }}
            onGoogleLogin={handleGoogleLogin}
          />
        )}
      </AnimatePresence>

      {showSoldPrompt && (
        <SoldPrompt 
          product={showSoldPrompt}
          onClose={() => setShowSoldPrompt(null)}
          onConfirm={async () => {
            await productService.delete(showSoldPrompt.id);
            loadProducts();
            setShowSoldPrompt(null);
          }}
        />
      )}

      {/* Mobile Nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-t border-primary/5 flex items-center justify-around py-4 z-50">
        <button onClick={() => setView('feed')} className={`p-2 ${view === 'feed' ? 'text-accent' : 'text-primary'}`}>
          <Search size={24} />
        </button>
        <button 
          onClick={() => currentUser ? setView('add') : handleLogin()} 
          className={`p-2 ${view === 'add' ? 'text-accent' : 'text-primary'}`}
        >
          <PlusCircle size={24} />
        </button>
        <button onClick={() => setView('assistant')} className={`p-2 ${view === 'assistant' ? 'text-accent' : 'text-primary'}`}>
          <Sparkles size={24} />
        </button>
        <button 
          onClick={() => currentUser ? setView('cart') : handleLogin()} 
          className={`p-2 relative ${view === 'cart' ? 'text-accent' : 'text-primary'}`}
        >
          <ShoppingCart size={24} />
          {cartItems.length > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-accent rounded-full" />}
        </button>
        <button 
          onClick={() => currentUser ? setView('profile') : handleLogin()} 
          className={`p-2 ${view === 'profile' ? 'text-accent' : 'text-primary'}`}
        >
          <UserIcon size={24} />
        </button>
      </div>
    </div>
  );
}

