import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Zap, 
  Coins, 
  Wallet, 
  ShieldCheck, 
  TrendingUp, 
  ArrowDownCircle, 
  ArrowUpCircle, 
  HelpCircle,
  Menu,
  X,
  Lock,
  User,
  Unlock,
  Copy,
  Gift,
  Share2,
  LogOut,
  ChevronRight,
  Eye,
  EyeOff,
  CheckCircle,
  Clock,
  Sparkles,
  Award,
  Volume2,
  VolumeX
} from 'lucide-react';
import { UserProfile, Transaction, GameHistoryEntry, ChatMessage } from './types';
import CrashGame from './components/CrashGame';
import SlotGame from './components/SlotGame';
import LotteryGame from './components/LotteryGame';
import UserDashboard from './components/UserDashboard';
import AdminPanel from './components/AdminPanel';

export default function App() {
  // Global sound muted state
  const [isMuted, setIsMuted] = useState<boolean>(() => {
    return localStorage.getItem('cv666_sound_muted') === 'true';
  });

  // --- AUTH ENTITY MANAGEMENT ---
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('cv666_logged_in') === 'true';
  });
  
  const [authView, setAuthView] = useState<'register' | 'login'>('register');
  const [regPhone, setRegPhone] = useState<string>('');
  const [regPassword, setRegPassword] = useState<string>('');
  const [regConfirmPassword, setRegConfirmPassword] = useState<string>('');
  const [termsAccepted, setTermsAccepted] = useState<boolean>(true);
  const [promoSubscribed, setPromoSubscribed] = useState<boolean>(true);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [authMessage, setAuthMessage] = useState<string>('');

  // Active User Profile Loaded from dynamic phone registers
  const [user, setUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('casino_user');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return {
      email: '01987624041@cv666.com',
      name: '01987624041',
      role: 'admin', // starting is admin so they have ready access to the Approvals Desk
      balance: 1000, 
      totalDeposited: 0,
      totalWithdrawn: 0,
      phone: '01987624041'
    };
  });

  // Database of all locally registered user profiles mapped by Phone
  const [accounts, setAccounts] = useState<Record<string, UserProfile>>(() => {
    const saved = localStorage.getItem('cv666_accounts_db');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    const demoUserEn = {
      email: '01987624041@cv666.com',
      name: '01987624041',
      role: 'admin' as const,
      balance: 1000,
      totalDeposited: 0,
      totalWithdrawn: 0,
      phone: '01987624041',
      password: 'password'
    };
    return { '01987624041': demoUserEn };
  });

  // --- STANDARD TRANSACTIONS AND GAMES LEDGER ---
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('casino_txs');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [
      {
        id: 'TX-1001',
        type: 'deposit',
        amount: 200,
        method: 'bKash',
        accountNumber: '01312019163',
        transactionId: 'BK630485F',
        status: 'approved',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        userEmail: '01314940236@cv666.com'
      }
    ];
  });

  const [gameHistory, setGameHistory] = useState<GameHistoryEntry[]>(() => {
    const saved = localStorage.getItem('casino_game_history');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [];
  });

  // --- NAVIGATION STATE DRIVERS ---
  // NAV TAB: 'home' | 'cashier' | 'promotion' | 'invite' | 'member' | 'operator'
  const [bottomNavTab, setBottomNavTab] = useState<'home' | 'cashier' | 'promotion' | 'invite' | 'member' | 'operator'>('home');
  const [cashierInferredMode, setCashierInferredMode] = useState<'deposit' | 'withdraw'>('deposit');
  
  // Immersive active game screen overlays trigger: null | 'crash' | 'slots' | 'lottery' | 'aviator' | 'cricket' | 'super_ace' | 'wild_bounty' | 'reel_royale'
  const [activePlayOverlay, setActivePlayOverlay] = useState<null | 'crash' | 'slots' | 'lottery' | 'aviator' | 'cricket' | 'super_ace' | 'wild_bounty' | 'reel_royale'>(null);

  // Support chat popup controllers
  const [showSupportChat, setShowSupportChat] = useState<boolean>(false);
  const [supportMessageText, setSupportMessageText] = useState<string>('');

  // --- CASHIER ROTATION, ANNOUNCEMENTS & LIVE CHAT STATE INTEGRATIONS ---
  const [bkashNumbers, setBkashNumbers] = useState<string[]>(() => {
    const saved = localStorage.getItem('cv666_bkash_numbers');
    return saved ? JSON.parse(saved) : ["01312019163", "01729481920", "01923184920"];
  });

  const [nagadNumbers, setNagadNumbers] = useState<string[]>(() => {
    const saved = localStorage.getItem('cv666_nagad_numbers');
    return saved ? JSON.parse(saved) : ["01629482910", "01529124911"];
  });

  const [globalNotification, setGlobalNotification] = useState<string>(() => {
    const saved = localStorage.getItem('cv666_global_notif');
    return saved || "🎉 স্বাগতম! CV666 এ প্রথম ডিপোজিট সম্পন্ন করলে ১০০% স্বয়ংক্রিয় বোনাস নিশ্চিত ডাবল লাভ!";
  });

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('cv666_chat_msgs');
    if (saved) {
      try { return JSON.parse(saved); } catch (_) {}
    }
    return [
      {
        id: "chat-system-welcome",
        sender: "admin",
        userPhone: "SYSTEM",
        text: "CV666 কাস্টমার কেয়ারে স্বাগতম! যেকোনো বিকাশ বা নগদ ডিপোজিট সমস্যা হলে নিচে যোগাযোগ করুন।",
        timestamp: new Date().toISOString()
      }
    ];
  });

  const [tickerTime, setTickerTime] = useState<number>(Date.now());

  // Dynamic automatic state counters
  const currentBkashIndex = bkashNumbers.length ? Math.floor(tickerTime / 15000) % bkashNumbers.length : 0;
  const currentNagadIndex = nagadNumbers.length ? Math.floor(tickerTime / 15000) % nagadNumbers.length : 0;
  const activeBkashNumber = bkashNumbers[currentBkashIndex] || "01312019163";
  const activeNagadNumber = nagadNumbers[currentNagadIndex] || "01629482910";

  // Synchronization side effects
  useEffect(() => {
    localStorage.setItem('cv666_bkash_numbers', JSON.stringify(bkashNumbers));
  }, [bkashNumbers]);

  useEffect(() => {
    localStorage.setItem('cv666_nagad_numbers', JSON.stringify(nagadNumbers));
  }, [nagadNumbers]);

  useEffect(() => {
    localStorage.setItem('cv666_global_notif', globalNotification);
  }, [globalNotification]);

  useEffect(() => {
    localStorage.setItem('cv666_chat_msgs', JSON.stringify(chatMessages));
  }, [chatMessages]);

  useEffect(() => {
    const clock = setInterval(() => {
      setTickerTime(Date.now());
    }, 15000);
    return () => clearInterval(clock);
  }, []);

  const handleSendChatMessage = (text: string, userPhone: string, sender: 'user' | 'admin') => {
    const newMsg: ChatMessage = {
      id: 'MSG-' + Math.floor(10000 + Math.random() * 90000),
      sender,
      userPhone,
      text,
      timestamp: new Date().toISOString()
    };
    setChatMessages(prev => [...prev, newMsg]);
  };
  
  // Custom decorative states
  const [showAppBanner, setShowAppBanner] = useState<boolean>(true);
  const [marqueeIndex, setMarqueeIndex] = useState<number>(0);
  const [categoryTag, setCategoryTag] = useState<'HOT' | 'SLOTS' | 'WINGO'>('HOT');

  // --- PERSISTENCE SYNCHRONIZERS ---
  useEffect(() => {
    localStorage.setItem('casino_user', JSON.stringify(user));
    // sync back user change into target register accounts list
    if (user.phone) {
      setAccounts(prev => {
        const payload = { ...prev, [user.phone!]: user };
        localStorage.setItem('cv666_accounts_db', JSON.stringify(payload));
        return payload;
      });
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('casino_txs', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('casino_game_history', JSON.stringify(gameHistory));
  }, [gameHistory]);

  // Autoplay sliding VIP banner ticker
  useEffect(() => {
    const interval = setInterval(() => {
      setMarqueeIndex(prev => (prev + 1) % 3);
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  // --- HANDLERS ---
  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthMessage('');

    if (!regPhone || regPhone.length < 8) {
      setAuthMessage('সঠিক মোবাইল নম্বর প্রদান করুন!');
      return;
    }
    if (!regPassword || regPassword.length < 4) {
      setAuthMessage('পাসওয়ার্ডটি ৪ সংখ্যার বেশি হতে হবে!');
      return;
    }

    if (authView === 'register') {
      if (regPassword !== regConfirmPassword) {
        setAuthMessage('উভয় পাসওয়ার্ড সুষম হতে হবে!');
        return;
      }
      if (!termsAccepted) {
        setAuthMessage('অনুগ্রহ করে ১৮+ বয়স নিশ্চিত করুন!');
        return;
      }

      // Check if duplicate
      if (accounts[regPhone]) {
        setAuthMessage('এই নাম্বার দিয়ে ইতিমধ্যে একটি একাঙ্গ খুলো হয়েছে!');
        return;
      }

      const freshProfile: UserProfile = {
        email: `${regPhone}@cv666.com`,
        name: regPhone,
        role: regPhone === '01987624041' ? 'admin' : 'user',
        balance: 0, // starts with a clean 0 BDT balance on registration
        totalDeposited: 0,
        totalWithdrawn: 0,
        phone: regPhone,
        password: regPassword
      };

      setAccounts(prev => {
        const payload = { ...prev, [regPhone]: freshProfile };
        localStorage.setItem('cv666_accounts_db', JSON.stringify(payload));
        return payload;
      });

      setUser(freshProfile);
      setIsLoggedIn(true);
      localStorage.setItem('cv666_logged_in', 'true');
    } else {
      // Login Check matches
      const existingUser = accounts[regPhone];
      if (!existingUser || existingUser.password !== regPassword) {
        setAuthMessage('মোবাইল নম্বর অথবা পাসওয়ার্ডটি সঠিক নয়!');
        return;
      }

      setUser(existingUser);
      setIsLoggedIn(true);
      localStorage.setItem('cv666_logged_in', 'true');
    }
  };

  const handleLogOut = () => {
    setIsLoggedIn(false);
    localStorage.setItem('cv666_logged_in', 'false');
    setRegPhone('');
    setRegPassword('');
    setRegConfirmPassword('');
    setBottomNavTab('home');
    setActivePlayOverlay(null);
  };

  const handleUpdateBalance = (
    balanceDelta: number,
    gameType: 'crash' | 'slots' | 'lottery',
    betAmount: number,
    payout: number,
    multiplier: number,
    details: string
  ) => {
    setUser(prev => ({
      ...prev,
      balance: Math.max(0, prev.balance + balanceDelta),
    }));

    const entry: GameHistoryEntry = {
      id: 'GM-' + Math.floor(1000 + Math.random() * 9000),
      game: gameType,
      userEmail: user.email,
      betAmount,
      outcome: payout > 0 ? 'win' : 'loss',
      multiplier,
      payout,
      details,
      timestamp: new Date().toISOString(),
    };

    setGameHistory(prev => [entry, ...prev]);
  };

  const handleAddTransactionRequest = (tx: Omit<Transaction, 'id' | 'timestamp' | 'status' | 'userEmail'>) => {
    const isWithdraw = tx.type === 'withdraw';
    
    if (isWithdraw) {
      setUser(prev => ({
        ...prev,
        balance: Math.max(0, prev.balance - tx.amount),
      }));
    }

    const newTx: Transaction = {
      ...tx,
      id: 'TX-' + Math.floor(1000 + Math.random() * 9000),
      status: 'pending',
      timestamp: new Date().toISOString(),
      userEmail: user.email,
    };

    setTransactions(prev => [newTx, ...prev]);
  };

  const handleResolveTransaction = (id: string, status: 'approved' | 'rejected') => {
    setTransactions(prev => 
      prev.map(tx => {
        if (tx.id !== id) return tx;

        if (status === 'approved') {
          if (tx.type === 'deposit') {
            setUser(u => ({
              ...u,
              balance: u.balance + tx.amount,
              totalDeposited: u.totalDeposited + tx.amount,
            }));
          } else {
            setUser(u => ({
              ...u,
              totalWithdrawn: u.totalWithdrawn + tx.amount,
            }));
          }
        } else {
          // Refund withdraw stakes on reject
          if (tx.type === 'withdraw') {
            setUser(u => ({
              ...u,
              balance: u.balance + tx.amount,
            }));
          }
        }
        return { ...tx, status };
      })
    );
  };

  const forceTriggerRefreshBalance = () => {
    setUser(prev => ({
      ...prev,
      balance: prev.balance
    }));
  };

  return (
    <div className="min-h-screen bg-[#032219] text-gray-200 font-sans flex flex-col justify-between" id="cv666-viewport">
      
      {/* 🚀 SCREEN A: IF NOT LOGGED IN, RENDER THE BEAUTIFUL SWEEP REGISTRATION/LOGIN ENGINE */}
      {!isLoggedIn ? (
        <div className="flex-grow flex items-center justify-center p-3 relative bg-[#021a13]" id="cv666-auth-overlay">
          
          {/* Green soccer cricket background graphics elements */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(5,59,44,0.4),rgba(2,26,19,0.95))] pointer-events-none" />
          
          <motion.div 
            initial={{ opacity: 0, y: 30 }} 
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-sm bg-[#042d20] border border-emerald-950 rounded-3xl p-5 shadow-2xl relative z-10 space-y-5"
          >
            {/* Top Brand Block */}
            <div className="text-center space-y-1">
              <div className="inline-flex gap-0.5" id="brand-blocks">
                <span className="bg-[#fcc111] text-[#031d14] font-black text-xl px-2 py-0.5 rounded-lg shadow font-display">C</span>
                <span className="bg-[#fcc111] text-[#031d14] font-black text-xl px-2 py-0.5 rounded-lg shadow font-display">V</span>
                <span className="bg-emerald-950 text-[#fcc111] font-black text-xl px-2.5 py-0.5 rounded-lg border border-yellow-500/20 shadow font-display">6</span>
                <span className="bg-emerald-950 text-[#fcc111] font-black text-xl px-2.5 py-0.5 rounded-lg border border-yellow-500/20 shadow font-display">6</span>
                <span className="bg-emerald-950 text-[#fcc111] font-black text-xl px-2.5 py-0.5 rounded-lg border border-yellow-500/20 shadow font-display">6</span>
              </div>
              <span className="text-[10px] tracking-widest uppercase font-black text-[#fcc111] block mt-1.5 font-mono">CV666.COM CASINO DECK</span>
            </div>

            {/* View selectors */}
            <div className="flex bg-[#031d14] p-1 rounded-xl border border-emerald-950 justify-between">
              <button
                type="button"
                onClick={() => { setAuthView('register'); setAuthMessage(''); }}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  authView === 'register' ? 'bg-[#fcc111] text-[#031d14]' : 'text-gray-400'
                }`}
              >
                Register / রেজিস্ট্রেশন
              </button>
              <button
                type="button"
                onClick={() => { setAuthView('login'); setAuthMessage(''); }}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  authView === 'login' ? 'bg-[#fcc111] text-[#031d14]' : 'text-gray-400'
                }`}
              >
                Login / লগইন
              </button>
            </div>

            {/* Dynamic Message logs */}
            {authMessage && (
              <div className="bg-rose-950/40 border border-rose-500/30 p-2.5 rounded-xl text-center text-xs text-rose-400 font-semibold leading-tight">
                ⚠️ {authMessage}
              </div>
            )}

            {/* Standard auth forms */}
            <form onSubmit={handleAuthSubmit} className="space-y-3">
              
              {/* Phone number element input */}
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 uppercase font-black block tracking-wider font-mono">মোবাইল নম্বর / Phone Number (BDT):</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-2 ml-0.5 text-xs font-mono font-bold text-gray-400">+880</span>
                  <input
                    type="tel"
                    required
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value.replace(/\D/g, ''))}
                    className="w-full bg-[#031d14] text-white pl-14 pr-4 py-2 rounded-xl border border-emerald-950 text-xs font-mono font-bold outline-none focus:border-yellow-500"
                    placeholder="যেমন: 01314940236"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 uppercase font-black block tracking-wider font-mono">পাসওয়ার্ড / Password:</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full bg-[#031d14] text-white px-4 py-2 rounded-xl border border-emerald-950 text-xs font-bold outline-none focus:border-yellow-500"
                    placeholder="Password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-2 text-gray-400 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Confirm password in Registration */}
              {authView === 'register' && (
                <div className="space-y-1 animate-fade-in">
                  <label className="text-[10px] text-gray-400 uppercase font-black block tracking-wider font-mono">পাসওয়ার্ড নিশ্চিত করুন / Confirm Password:</label>
                  <input
                    type="password"
                    required
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    className="w-full bg-[#031d14] text-white px-4 py-2 rounded-xl border border-emerald-950 text-xs font-bold outline-none focus:border-yellow-500"
                    placeholder="Confirm password"
                  />
                </div>
              )}

              {/* Policy tick validations in Registration */}
              {authView === 'register' && (
                <div className="space-y-2 pt-1">
                  <label className="flex items-start gap-2.5 text-[9px] text-gray-400 leading-normal select-none cursor-pointer">
                    <input
                      type="checkbox"
                      checked={termsAccepted}
                      onChange={(e) => setTermsAccepted(e.target.checked)}
                      className="mt-0.5 rounded text-yellow-500 focus:ring-0 cursor-pointer"
                    />
                    <span>
                      ১৮+ বয়স এবং নিয়ম ও শর্তাবলী (Terms & Conditions) নীতিতে সম্মত আছি।
                    </span>
                  </label>

                  <label className="flex items-start gap-2.5 text-[9px] text-gray-400 leading-normal select-none cursor-pointer">
                    <input
                      type="checkbox"
                      checked={promoSubscribed}
                      onChange={(e) => setPromoSubscribed(e.target.checked)}
                      className="mt-0.5 rounded text-yellow-500 focus:ring-0 cursor-pointer"
                    />
                    <span>
                      বিশেষ প্রমোশন অফার এবং ফ্রি বোনাস বিষয়ক মেসেজ পেতে ইচ্ছুক।
                    </span>
                  </label>
                </div>
              )}

              {/* Trigger Submit Yellow Button styled identically */}
              <button
                type="submit"
                className="w-full bg-[#fcc111] hover:bg-yellow-400 text-[#031d14] font-black py-3 rounded-xl uppercase tracking-wider text-xs font-mono shadow-md transition-transform hover:scale-[1.01] flex items-center justify-center gap-1 cursor-pointer"
              >
                <span>{authView === 'register' ? 'Register Account' : 'Login CV666'}</span>
              </button>

            </form>

            {/* Swapping hints */}
            <div className="text-center text-[10px] text-gray-400 font-mono">
              {authView === 'register' ? (
                <div>
                  ইতিমধ্যে একাউন্ট আছে?{' '}
                  <button onClick={() => setAuthView('login')} className="text-[#fcc111] font-bold uppercase underline">
                    লগইন করুন
                  </button>
                </div>
              ) : (
                <div>
                  নতুন একাউন্ট খুলতে চান?{' '}
                  <button onClick={() => setAuthView('register')} className="text-[#fcc111] font-bold uppercase underline">
                    এখানে ক্লিক করুন
                  </button>
                </div>
              )}
            </div>

            {/* Secure certification icons footer banner */}
            <div className="pt-2 border-t border-emerald-950 text-center text-[8px] text-gray-500 font-mono flex justify-center items-center gap-1.5">
              <span>🛡️ Secured Provably Fair Engine</span>
              <span>•</span>
              <span>18+ Responsible Gaming</span>
            </div>

          </motion.div>
        </div>
      ) : (
        
        // --- SCREEN B: MAIN APP FRAME (Lobby, cashier, panels accounts etc) ---
        <div className="flex-grow flex flex-col justify-between" id="applet-dashboard-scrolling">
          
          {/* Top special banner (APP UP TO 18 BDT) */}
          {showAppBanner && (
            <div className="bg-gradient-to-r from-red-600 via-yellow-600 to-red-600 px-3 py-1.5 text-center text-xs text-white font-extrabold relative flex items-center justify-center gap-1.5 animate-pulse" id="dismissible-top-ribbon">
              <span>🎁 APP UP TO ৳১৮ {user.phone} &gt;&gt;&gt; Download VIP Player Client Suite!</span>
              <button 
                type="button" 
                onClick={() => setShowAppBanner(false)}
                className="absolute right-3 text-white font-black hover:scale-110"
              >
                ✕
              </button>
            </div>
          )}

          {/* Core App Main Header */}
          <header className="bg-[#021710] px-3.5 py-2.5 flex items-center justify-between border-b border-[#fcc111]/20 sticky top-0 z-40 shadow-md">
            
            <div className="flex items-center gap-2">
              <span className="text-lg animate-spin-slow">🔥</span>
              <div>
                <span className="font-display font-black tracking-widest text-[#fcc111] text-base block">CV666.COM</span>
                <span className="text-[7.5px] text-emerald-400 font-mono tracking-wider block uppercase">Provably Fair Sandbox Deck</span>
              </div>
            </div>

            {/* Profile Avatar and Live Balance Widget */}
            <div className="flex items-center gap-2.5">
              
              {/* Global Mute/Unmute Toggle sound switch */}
              <button
                type="button"
                onClick={() => {
                  const newVal = !isMuted;
                  setIsMuted(newVal);
                  localStorage.setItem('cv666_sound_muted', String(newVal));
                }}
                className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all active:scale-90 cursor-pointer ${
                  isMuted 
                    ? 'bg-red-950/20 text-[#ef4444] border-red-500/20' 
                    : 'bg-[#042d20] text-emerald-400 border-emerald-950 hover:text-emerald-300'
                }`}
                title={isMuted ? "Unmute sound" : "Mute sound"}
              >
                {isMuted ? (
                  <VolumeX className="w-3.5 h-3.5" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" />
                )}
              </button>

              {/* Balance refresh pill */}
              <div className="bg-[#042d20] border border-emerald-950 px-2.5 py-1.5 rounded-full flex items-center gap-1.5 text-xs text-yellow-500 font-bold font-mono">
                <span>৳</span>
                <span className="font-black">{user.balance.toFixed(2)}</span>
                <button 
                  type="button" 
                  onClick={forceTriggerRefreshBalance}
                  className="hover:scale-110 active:rotate-180 transition-all text-yellow-550"
                  title="Refresh Balance Indicator"
                >
                  <Clock className="w-3.5 h-3.5 animate-pulse" />
                </button>
              </div>

              {/* Beautiful round female customer avatar placeholder */}
              <button 
                onClick={() => setBottomNavTab('member')}
                className="w-8 h-8 rounded-full border-2 border-[#fcc111] bg-gradient-to-tr from-pink-500 to-purple-600 overflow-hidden flex items-center justify-center relative active:scale-95 transition-transform"
              >
                <span className="text-sm">👩🏽</span>
                <span className="absolute bottom-0 right-0 bg-[#fcc111] text-black font-black text-[7px] px-0.5 rounded">VIP</span>
              </button>

            </div>

          </header>

          {/* Main Workspace Stage */}
          <main className="flex-grow max-w-4xl w-full mx-auto p-3" id="cv666-content-workspace">
            
            <AnimatePresence mode="wait">
              
              {/* TAB 1: HOME LOBBY ARENA */}
              {bottomNavTab === 'home' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-4"
                  id="wingo"
                >
                  
                  {/* VIP Promotional Sliding Marquee Container */}
                  <div className="bg-gradient-to-r from-red-900/60 via-[#053b2c] to-purple-900/60 p-4 rounded-3xl border border-[#fcc111]/30 shadow-2xl relative overflow-hidden flex flex-col justify-between min-h-[120px]">
                    
                    {/* Sliding marquee items */}
                    <AnimatePresence mode="wait">
                      {marqueeIndex === 0 && (
                        <motion.div 
                          key="m1" 
                          initial={{ opacity: 0, x: 20 }} 
                          animate={{ opacity: 1, x: 0 }} 
                          exit={{ opacity: 0, x: -20 }}
                          className="space-y-1"
                        >
                          <span className="font-mono text-[9px] bg-red-600 text-white font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider inline-block">HOT DEALS</span>
                          <h3 className="font-display font-black text-white text-lg tracking-wide leading-tight">👑 CV666 VIP UPGRADE BONUS</h3>
                          <p className="text-[10px] text-[#fcc111] font-bold">ভিআইপি আপগ্রেড বোনাস ১,০০০,০০০ টাকা ফ্রিতে ক্লেইম করুন!</p>
                        </motion.div>
                      )}

                      {marqueeIndex === 1 && (
                        <motion.div 
                          key="m2" 
                          initial={{ opacity: 0, x: 20 }} 
                          animate={{ opacity: 1, x: 0 }} 
                          exit={{ opacity: 0, x: -20 }}
                          className="space-y-1"
                        >
                          <span className="font-mono text-[9px] bg-emerald-600 text-white font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider inline-block">INSTANT PAYOUTS</span>
                          <h3 className="font-display font-black text-white text-lg tracking-wide leading-tight">⚡ 100% SECURE BDT CASHIER</h3>
                          <p className="text-[10px] text-teal-400 font-bold">bKash এবং Nagad পেমেন্ট ১ মিনিটে স্বয়ংক্রিয়ভাবে জমা হবে।</p>
                        </motion.div>
                      )}

                      {marqueeIndex === 2 && (
                        <motion.div 
                          key="m3" 
                          initial={{ opacity: 0, x: 20 }} 
                          animate={{ opacity: 1, x: 0 }} 
                          exit={{ opacity: 0, x: -20 }}
                          className="space-y-1"
                        >
                          <span className="font-mono text-[9px] bg-purple-600 text-white font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider inline-block">INVITE SALARY</span>
                          <h3 className="font-display font-black text-white text-lg tracking-wide leading-tight">🤝 REFERRAL AGENT NETWORK</h3>
                          <p className="text-[10px] text-pink-400 font-bold">বন্ধুদের আমন্ত্রণ জানান এবং আনলিমিটেড লাইভ কমিশন লাভ করুন!</p>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* gateway trust badges inline */}
                    <div className="flex gap-2 items-center text-[10px] text-gray-300 font-semibold mt-3.5 bg-black/35 py-1.5 px-3 rounded-xl border border-white/5">
                      <span className="text-red-500 font-black font-mono">SUPPORTED channels:</span>
                      <span className="bg-[#bd0872] text-white px-1.5 py-0.2 rounded text-[7.5px] font-mono font-black uppercase">bKash VIP</span>
                      <span className="bg-[#ea580c] text-white px-1.5 py-0.2 rounded text-[7.5px] font-mono font-black uppercase">Nagad Fast</span>
                    </div>

                  </div>

                  {/* Global Administrative News Bulletin */}
                  <div className="bg-[#021a11] border border-[#fcc111]/20 px-3 py-2 rounded-2xl flex items-center gap-2 shadow-inner">
                    <span className="text-yellow-500 text-sm animate-pulse">📢</span>
                    <div className="text-[10px] text-[#fcc111] font-sans font-bold leading-tight">
                      <span className="text-white bg-red-600 px-1 py-0.5 rounded text-[8px] uppercase tracking-wider mr-1.5 inline-block font-mono">NEWS BULLETIN</span>
                      {globalNotification}
                    </div>
                  </div>

                  {/* Quick Action buttons (Deposit / Withdraw in Screenshot 2 style) */}
                  <div className="grid grid-cols-2 gap-3.5">
                    
                    <button
                      type="button"
                      onClick={() => { setCashierInferredMode('deposit'); setBottomNavTab('cashier'); }}
                      className="py-3 px-4 rounded-2xl bg-gradient-to-r from-emerald-950 via-[#053b2c] to-emerald-950 border border-yellow-500/10 flex items-center justify-between group active:scale-98 transition-all cursor-pointer shadow-lg"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-full bg-emerald-500/15 flex items-center justify-center border border-emerald-500/20 text-emerald-400">
                          <ArrowDownCircle className="w-5 h-5 group-hover:scale-110 transition-transform" />
                        </div>
                        <div className="text-left">
                          <span className="text-xs font-black text-teal-300 tracking-wide block">DEPOSIT</span>
                          <span className="text-[8.5px] text-gray-400 font-mono uppercase block -mt-0.5 font-bold">ডিপোজিট করুন BDT</span>
                        </div>
                      </div>
                      <span className="text-[#fcc111] font-black text-lg">৳</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => { setCashierInferredMode('withdraw'); setBottomNavTab('cashier'); }}
                      className="py-3 px-4 rounded-2xl bg-gradient-to-r from-emerald-950 via-[#053b2c] to-emerald-950 border border-yellow-500/10 flex items-center justify-between group active:scale-98 transition-all cursor-pointer shadow-lg"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-full bg-yellow-500/10 flex items-center justify-center border border-yellow-500/20 text-yellow-400 font-bold">
                          <ArrowUpCircle className="w-5 h-5 group-hover:scale-110 transition-transform" />
                        </div>
                        <div className="text-left">
                          <span className="text-xs font-black text-yellow-400 tracking-wide block">WITHDRAW</span>
                          <span className="text-[8.5px] text-gray-400 font-mono uppercase block -mt-0.5 font-bold">উইথড্র করুন BDT</span>
                        </div>
                      </div>
                      <span className="text-teal-400 font-black text-lg">⇄</span>
                    </button>

                  </div>

                  {/* Horizontal Scroll category selectors pills */}
                  <div className="space-y-2">
                    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none" id="categories-list">
                      
                      <button
                        type="button"
                        onClick={() => setCategoryTag('HOT')}
                        className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 flex-shrink-0 cursor-pointer ${
                          categoryTag === 'HOT' ? 'bg-[#fcc111] text-[#031d14] font-black scale-102 shadow-md' : 'bg-[#042d20] text-gray-300 hover:bg-emerald-950'
                        }`}
                      >
                        <span>🔥 HOT GAMES</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setCategoryTag('SLOTS')}
                        className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 flex-shrink-0 cursor-pointer ${
                          categoryTag === 'SLOTS' ? 'bg-[#fcc111] text-[#031d14] font-black scale-102 shadow-md' : 'bg-[#042d20] text-gray-300 hover:bg-emerald-950'
                        }`}
                      >
                        <span>🎰 SLOTS ARENA</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setCategoryTag('WINGO')}
                        className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 flex-shrink-0 cursor-pointer ${
                          categoryTag === 'WINGO' ? 'bg-[#fcc111] text-[#031d14] font-black scale-102 shadow-md' : 'bg-[#042d20] text-gray-300 hover:bg-emerald-950'
                        }`}
                      >
                        <span>🎫 WIN GO / LOTTERY</span>
                      </button>

                    </div>

                    {/* Games Cards grid layout matching standard lists */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      
                      {/* CARD 1: AVIATOR CRASH */}
                      {categoryTag !== 'SLOTS' && (
                        <div 
                          onClick={() => setActivePlayOverlay('aviator')}
                          className="bg-[#042d20] border-2 border-red-500/20 hover:border-red-500/40 p-4 rounded-3xl relative overflow-hidden group cursor-pointer transition-all hover:-translate-y-1 shadow-lg"
                        >
                          <div className="flex justify-between items-start mb-6">
                            <div>
                              <span className="font-mono text-[8px] bg-red-600 text-white font-extrabold px-1.5 py-0.5 rounded uppercase font-bold tracking-wider mb-1 inline-block">HOT Aviator</span>
                              <h4 className="font-display font-black text-white text-base">Aviator Arena (Spribe)</h4>
                              <p className="text-[10px] text-gray-400 mt-0.5 leading-tight">প্লেন ক্র্যাশ হবার আগে লাভ তুলে নিন।</p>
                            </div>
                            <span className="text-xl">✈️</span>
                          </div>

                          <div className="flex justify-between items-end border-t border-emerald-950 pt-3 mt-4 text-xs font-mono">
                            <span className="text-[#ef4444] font-black">9.02x multiplier baji</span>
                            <span className="bg-[#22c55e] text-black font-black font-display text-[9px] px-3.5 py-1 rounded-full uppercase shadow">PLAY NOW</span>
                          </div>
                        </div>
                      )}

                      {/* CARD 2: CRICKET CRASH BAJI */}
                      {categoryTag !== 'SLOTS' && (
                        <div 
                          onClick={() => setActivePlayOverlay('cricket')}
                          className="bg-[#042d20] border-2 border-yellow-500/20 hover:border-yellow-500/40 p-4 rounded-3xl relative overflow-hidden group cursor-pointer transition-all hover:-translate-y-1 shadow-lg"
                        >
                          <div className="flex justify-between items-start mb-6">
                            <div>
                              <span className="font-mono text-[8px] bg-yellow-500 text-black font-extrabold px-1.5 py-0.5 rounded uppercase font-bold tracking-wider mb-1 inline-block">CRICKET BAJI</span>
                              <h4 className="font-display font-black text-white text-base">Cricket Crash (Baji Live)</h4>
                              <p className="text-[10px] text-gray-400 mt-0.5 leading-tight">ক্রিকেট বল উড়ার সাথে সাথে গোল্ডেন গুণিতক!</p>
                            </div>
                            <span className="text-xl">🏏</span>
                          </div>

                          <div className="flex justify-between items-end border-t border-emerald-950 pt-3 mt-4 text-xs font-mono">
                            <span className="text-yellow-500 font-black font-semibold">120x Huge boundaries</span>
                            <span className="bg-[#eab308] text-black font-black font-display text-[9px] px-3.5 py-1 rounded-full uppercase shadow">PLAY CRICKET</span>
                          </div>
                        </div>
                      )}

                      {/* CARD 3: WIN GO LOTTERY */}
                      {categoryTag !== 'SLOTS' && (
                        <div 
                          onClick={() => setActivePlayOverlay('lottery')}
                          className="bg-[#042d20] border-2 border-emerald-500/10 hover:border-emerald-500/30 p-4 rounded-3xl relative overflow-hidden group cursor-pointer transition-all hover:-translate-y-1 shadow-lg"
                        >
                          <div className="flex justify-between items-start mb-6">
                            <div>
                              <span className="font-mono text-[8px] bg-emerald-500 text-black font-extrabold px-1.5 py-0.5 rounded uppercase font-bold tracking-wider mb-1 inline-block">WIN GO</span>
                              <h4 className="font-display font-black text-white text-base">WinGo 1Min Lottery</h4>
                              <p className="text-[10px] text-gray-400 mt-0.5 leading-tight">সবুজ লাল কাস্টম কালার ও সংখ্যা বাজি।</p>
                            </div>
                            <span className="text-xl">🎫</span>
                          </div>

                          <div className="flex justify-between items-end border-t border-emerald-950 pt-3 mt-4 text-xs font-mono">
                            <span className="text-[#fcc111] font-black">Draw #1106390</span>
                            <span className="bg-[#ff033e] text-white font-black font-display text-[9px] px-3.5 py-1 rounded-full uppercase shadow">PLAY NOW</span>
                          </div>
                        </div>
                      )}

                      {/* CARD 4: SUPER ACE JILI SLOTS */}
                      {categoryTag !== 'WINGO' && (
                        <div 
                          onClick={() => setActivePlayOverlay('super_ace')}
                          className="bg-[#042d20] border-2 border-yellow-600/25 hover:border-yellow-500/40 p-4 rounded-3xl relative overflow-hidden group cursor-pointer transition-all hover:-translate-y-1 shadow-lg"
                        >
                          <div className="flex justify-between items-start mb-6">
                            <div>
                              <span className="font-mono text-[8px] bg-red-650 text-white font-extrabold px-1.5 py-0.5 rounded uppercase font-bold tracking-wider mb-1 inline-block">JILI SLOTS</span>
                              <h4 className="font-display font-black text-white text-base">Super Ace (JILI)</h4>
                              <p className="text-[10px] text-gray-400 mt-0.5 leading-tight">রয়্যাল গোল্ডেন টেক্কা এবং যোকার প্রতীক ম্যাচ।</p>
                            </div>
                            <span className="text-xl">🃏</span>
                          </div>

                          <div className="flex justify-between items-end border-t border-emerald-950 pt-3 mt-4 text-xs font-mono">
                            <span className="text-yellow-500 font-bold font-semibold">Gold Cards upto 50x</span>
                            <span className="bg-[#fcc111] text-[#031d14] font-black font-display text-[9px] px-3.5 py-1 rounded-full uppercase shadow">SPIN ACE</span>
                          </div>
                        </div>
                      )}

                      {/* CARD 5: WILD BOUNTY PG SLOTS */}
                      {categoryTag !== 'WINGO' && (
                        <div 
                          onClick={() => setActivePlayOverlay('wild_bounty')}
                          className="bg-[#042d20] border-2 border-amber-600/25 hover:border-amber-500/40 p-4 rounded-3xl relative overflow-hidden group cursor-pointer transition-all hover:-translate-y-1 shadow-lg"
                        >
                          <div className="flex justify-between items-start mb-6">
                            <div>
                              <span className="font-mono text-[8px] bg-amber-600 text-white font-extrabold px-1.5 py-0.5 rounded uppercase font-bold tracking-wider mb-1 inline-block">PG SLOTS</span>
                              <h4 className="font-display font-black text-white text-base">Wild Bounty Showdown</h4>
                              <p className="text-[10px] text-gray-400 mt-0.5 leading-tight">শেরিফ হ্যাট ও গোল্ডেন পিস্তল কম্বিনেশন পেলাইন।</p>
                            </div>
                            <span className="text-xl">🤠</span>
                          </div>

                          <div className="flex justify-between items-end border-t border-emerald-950 pt-3 mt-4 text-xs font-mono">
                            <span className="text-amber-500 font-bold font-semibold">Wanted multiplier 60x</span>
                            <span className="bg-[#eab308] text-[#031d14] font-black font-display text-[9px] px-3.5 py-1 rounded-full uppercase shadow">PLAY BOUNTY</span>
                          </div>
                        </div>
                      )}

                      {/* CARD 6: REEL ROYALE SHOWDOWN PG SLOTS */}
                      {categoryTag !== 'WINGO' && (
                        <div 
                          onClick={() => setActivePlayOverlay('reel_royale')}
                          className="bg-[#042d20] border-2 border-purple-600/25 hover:border-purple-500/40 p-4 rounded-3xl relative overflow-hidden group cursor-pointer transition-all hover:-translate-y-1 shadow-lg"
                        >
                          <div className="flex justify-between items-start mb-6">
                            <div>
                              <span className="font-mono text-[8px] bg-purple-600 text-white font-extrabold px-1.5 py-0.5 rounded uppercase font-bold tracking-wider mb-1 inline-block">PG ROYALE</span>
                              <h4 className="font-display font-black text-white text-base">Reel Royale WWE</h4>
                              <p className="text-[10px] text-gray-400 mt-0.5 leading-tight">রেসলিং রিং এবং হেভিওয়েট বেল্ট প্রতীক মিল।</p>
                            </div>
                            <span className="text-xl">🏆</span>
                          </div>

                          <div className="flex justify-between items-end border-t border-[#1e0a2d] pt-3 mt-4 text-xs font-mono">
                            <span className="text-purple-400 font-bold font-semibold">Championship 80x jackpot</span>
                            <span className="bg-[#8b5cf6] text-white font-black font-display text-[9px] px-3.5 py-1 rounded-full uppercase shadow">SPIN WWE</span>
                          </div>
                        </div>
                      )}

                    </div>
                  </div>

                  {/* Sandboxing note info */}
                  <div className="bg-[#021710] border-l-4 border-[#fcc111] p-3 rounded-r-xl space-y-1">
                    <span className="font-bold text-xs text-[#fcc111] block flex items-center gap-1">
                      ℹ️ স্যান্ডবক্স টেস্টিং নির্দেশিকা / Testing Guides:
                    </span>
                    <p className="text-[10px] text-gray-300 leading-relaxed font-mono">
                      আপনি "DEPOSIT" করে পেমেন্ট করার পর StarPay থেকে সাবমিট করলে পেমেন্ট অনুরোধটি অপারেটর ডেস্কে জমা হবে। অনুগ্রহ করে নিচ থেকে <b>"ADMIN OPERATOR"</b> এ গিয়ে সেটি স্বয়ংক্রিয়ভাবে মডিফাই বা অনুমোদিত (Approved) করে ব্যালেন্স যোগ করে নিন।
                    </p>
                  </div>

                </motion.div>
              )}

              {/* TAB 2: CASHIER WALLET */}
              {bottomNavTab === 'cashier' && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  key="cashier"
                >
                  <UserDashboard 
                    user={user} 
                    transactions={transactions} 
                    onAddTransaction={handleAddTransactionRequest} 
                    onBackToLobby={() => setBottomNavTab('home')}
                    activeBkashNumber={activeBkashNumber}
                    activeNagadNumber={activeNagadNumber}
                  />
                </motion.div>
              )}

              {/* TAB 3: PROMOTIONS AND VIP EVENTS */}
              {bottomNavTab === 'promotion' && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <div className="bg-[#042d20] border border-[#fcc111]/15 p-4 rounded-3xl space-y-3">
                    <h3 className="font-display font-black text-white text-base uppercase flex items-center gap-1">
                      <Gift className="w-5 h-5 text-yellow-500" />
                      উপহার ও প্রমোশন পোর্ট সেন্টার / Claims Bonuses:
                    </h3>
                    
                    <div className="space-y-2.5">
                      {/* Promo 1 */}
                      <div className="bg-[#031d14] p-3 rounded-2xl border border-emerald-950 flex justify-between items-center">
                        <div>
                          <span className="text-xs font-bold text-white block">💰 নবাগত আমানত বোনাস (Welcome 100% Deposit Match)</span>
                          <span className="text-[10px] text-gray-400 block mt-0.5">আপনার প্রথম ডিপোজিটে দ্বিগুণ স্বয়ংক্রিয় বোনাস নিশ্চিত করুন।</span>
                        </div>
                        <button 
                          onClick={() => alert('এই বোনাসটি আপনার প্রথম সফল বিকেএস ডিপোজিট এ স্বয়ংক্রিয়ভাবে প্রয়োগ করা হবে!')}
                          className="bg-[#fcc111] text-[#031d14] text-[9px] font-black px-3.5 py-1.5 rounded-xl uppercase font-mono"
                        >
                          INFO
                        </button>
                      </div>

                      {/* Promo 2 */}
                      <div className="bg-[#031d14] p-3 rounded-2xl border border-emerald-950 flex justify-between items-center">
                        <div>
                          <span className="text-xs font-bold text-white block">👑 ভিআইপি মেম্বারশিপ ট্রিগার (VIP Rank UP Bonus)</span>
                          <span className="text-[10px] text-gray-400 block mt-0.5">প্রতিটি ১০০ টাকা বেটিং লেনদেনে কাস্টম রিবেট ও ভিআইপি পয়েন্ট পান।</span>
                        </div>
                        <span className="bg-[#042d20] text-[#fcc111] text-[9px] font-mono border border-emerald-950 px-3 py-1 text-center rounded-lg font-bold">STATUS: vip2</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* TAB 4: INVITE AND REFERRALS DECK */}
              {bottomNavTab === 'invite' && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-4"
                >
                  <div className="bg-[#042d20] border-2 border-[#fcc111]/10 p-5 rounded-3xl space-y-4 text-center">
                    <div className="w-12 h-12 rounded-full bg-yellow-500/10 text-[#fcc111] flex items-center justify-center mx-auto text-xl font-bold">
                      🤝
                    </div>
                    <div>
                      <h3 className="font-display font-black text-white text-base">ভাইলেন্ডার আমন্ত্রণ নেটওয়ার্ক / Invite Commission System</h3>
                      <p className="text-[11px] text-gray-400 mt-1 max-w-sm mx-auto">
                        আপনার বন্ধুদের আমন্ত্রণ জানান। তারা ক্যাশ আউট বা গেমিং খেললে আপনি সরাসরি ১.৫% কমিশন পাবেন লাইফটাইম!
                      </p>
                    </div>

                    <div className="bg-[#031d14] p-3.5 rounded-2xl border border-emerald-950 max-w-xs mx-auto space-y-1.5 font-mono">
                      <span className="text-[9px] text-gray-500 block uppercase font-bold tracking-wider">Your Referral Invite Link:</span>
                      <span className="text-[11px] font-bold text-[#fcc111] block">https://cv666.com/register?ref={user.phone}</span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(`https://cv666.com/register?ref=${user.phone}`);
                          alert('ইনভাইট লিংক কপি করা হয়েছে!');
                        }}
                        className="bg-yellow-500 text-black text-[9px] font-black px-4 py-1.5 rounded-lg uppercase mt-1 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Copy className="w-3 h-3" />
                        <span>Copy Link</span>
                      </button>
                    </div>

                    {/* referral stats cards */}
                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <div className="bg-[#031d14] p-3 rounded-2xl border border-emerald-950">
                        <span className="text-[9px] text-gray-500 block uppercase">Total Referred Friends / সাকুল্যে আমন্ত্রিত</span>
                        <span className="font-mono text-lg font-extrabold text-white block mt-1">০ জন / Users</span>
                      </div>
                      <div className="bg-[#031d14] p-3 rounded-2xl border border-emerald-950">
                        <span className="text-[9px] text-gray-500 block uppercase">Earned Commission / অর্জিত কমিশন</span>
                        <span className="font-mono text-lg font-extrabold text-[#fcc111] block mt-1">৳ ০.০০ BDT</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* TAB 5: MEMBER ACCOUNT CENTER (Screenshot 4 style layout) */}
              {bottomNavTab === 'member' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-4 animate-fade-in"
                  id="user-profile-center"
                >
                  {/* Account detail board styled exactly like Screenshot 4 */}
                  <div className="bg-[#042d20] border border-emerald-950 rounded-3xl p-5 relative overflow-hidden space-y-4">
                    
                    {/* Upper avatar and name */}
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full ring-2 ring-yellow-500 bg-gradient-to-tr from-rose-500 to-indigo-600 flex items-center justify-center text-xl overflow-hidden shadow">
                        👩🏽
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-black text-white text-sm">{user.phone || 'Standard User'}</span>
                          <span className="bg-yellow-500 text-[#031d14] text-[8px] font-black uppercase px-2 py-0.5 rounded-full font-mono">
                            vip2
                          </span>
                        </div>
                        <span className="text-[10px] text-gray-400 font-mono block mt-0.5">রোল (Role): {user.role.toUpperCase()} (Sandbox Manager)</span>
                      </div>
                    </div>

                    {/* Balances detailed list */}
                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-emerald-950/40">
                      
                      <div className="bg-[#031d14] p-2 rounded-xl border border-emerald-950 text-center font-mono">
                        <span className="text-[8.5px] uppercase text-gray-500 font-bold block">Available Balance</span>
                        <span className="text-xs font-black text-yellow-500 block mt-1">৳ {user.balance.toFixed(2)}</span>
                      </div>

                      <div className="bg-[#031d14] p-2 rounded-xl border border-emerald-950 text-center font-mono">
                        <span className="text-[8.5px] uppercase text-gray-500 font-bold block">Total Deposited</span>
                        <span className="text-xs font-black text-white block mt-1">৳ {user.totalDeposited.toFixed(2)}</span>
                      </div>

                      <div className="bg-[#031d14] p-2 rounded-xl border border-emerald-950 text-center font-mono">
                        <span className="text-[8.5px] uppercase text-gray-500 font-bold block">Total Withdrawn</span>
                        <span className="text-xs font-black text-white block mt-1">৳ {user.totalWithdrawn.toFixed(2)}</span>
                      </div>

                    </div>

                    {/* Member details ledger centers list with custom styling */}
                    <div className="space-y-1 pt-1">
                      <span className="text-[9px] uppercase font-bold text-gray-400 tracking-wider block mb-2 font-mono">হিসাব তথ্য কেন্দ্র / User Information center:</span>
                      
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        
                        <div className="bg-[#031d14] hover:bg-emerald-900/30 border border-emerald-950 p-3 rounded-2xl flex items-center justify-between transition-colors">
                          <div className="flex items-center gap-2">
                            <span className="text-yellow-500">📈</span>
                            <span className="font-bold text-gray-300">Profit & Loss</span>
                          </div>
                          <ChevronRight className="w-3.5 h-3.5 text-gray-500" />
                        </div>

                        <div className="bg-[#031d14] hover:bg-emerald-900/30 border border-emerald-950 p-3 rounded-2xl flex items-center justify-between transition-colors">
                          <div className="flex items-center gap-2">
                            <span className="text-yellow-500">🔑</span>
                            <span className="font-bold text-gray-300">Security Center</span>
                          </div>
                          <ChevronRight className="w-3.5 h-3.5 text-gray-500" />
                        </div>

                        <div className="bg-[#031d14] hover:bg-emerald-900/30 border border-emerald-950 p-3 rounded-2xl flex items-center justify-between transition-colors">
                          <div className="flex items-center gap-2">
                            <span className="text-yellow-500">💎</span>
                            <span className="font-bold text-gray-300">VIP Tasks</span>
                          </div>
                          <ChevronRight className="w-3.5 h-3.5 text-gray-500" />
                        </div>

                        <div className="bg-[#031d14] hover:bg-emerald-900/30 border border-emerald-950 p-3 rounded-2xl flex items-center justify-between transition-colors">
                          <div className="flex items-center gap-2">
                            <span className="text-yellow-500">💰</span>
                            <span className="font-bold text-gray-300">Wallet Bound</span>
                          </div>
                          <ChevronRight className="w-3.5 h-3.5 text-gray-500" />
                        </div>

                      </div>

                    </div>

                    {/* RED Logout buttons (Logout screen triggers back to Register screen seamlessly!) */}
                    <button
                      type="button"
                      onClick={handleLogOut}
                      className="w-full bg-[#ef4444]/10 hover:bg-[#ef4444]/20 text-[#ef4444] border border-red-500/20 font-black py-2.5 rounded-xl text-xs uppercase tracking-wide cursor-pointer transition-colors"
                    >
                      🚪 Log Out / অ্যাকাউন্ট লগআউট করুন
                    </button>

                  </div>
                </motion.div>
              )}

              {/* TAB 6: ADMIN OPERATOR APPROVAL DESK */}
              {bottomNavTab === 'operator' && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  key="admin"
                >
                  <AdminPanel 
                    transactions={transactions} 
                    gameHistory={gameHistory} 
                    onResolveTransaction={handleResolveTransaction} 
                    bkashNumbers={bkashNumbers}
                    setBkashNumbers={setBkashNumbers}
                    nagadNumbers={nagadNumbers}
                    setNagadNumbers={setNagadNumbers}
                    globalNotification={globalNotification}
                    setGlobalNotification={setGlobalNotification}
                    chatMessages={chatMessages}
                    onSendChatMessage={handleSendChatMessage}
                  />
                </motion.div>
              )}

            </AnimatePresence>

          </main>

          {/* Core Footer Info */}
          <footer className="border-t border-emerald-950 bg-[#021710] py-3 text-center text-[10px] text-gray-500 font-mono pb-20">
            <div className="flex flex-col gap-1">
              <span>Provably Fair Encryption RNG 2.16 • CV666 SOFTWARE</span>
              <span>© 2026. All cashier actions are virtual simulation.</span>
            </div>
          </footer>

          {/* BEAUTIFUL STICKY BOTTOM NAVIGATION BAR (Exact copy of CV666 bottom tray) */}
          <div className="fixed bottom-0 inset-x-0 bg-[#021710] border-t border-[#fcc111]/10 px-2 py-1 flex justify-around items-center z-45 max-w-4xl mx-auto shadow-2xl">
            
            {/* Nav 1: Home */}
            <button
              type="button"
              onClick={() => { setBottomNavTab('home'); setActivePlayOverlay(null); }}
              className={`flex-1 py-1 flex flex-col items-center justify-center gap-1 select-none transition-all cursor-pointer ${
                bottomNavTab === 'home' && !activePlayOverlay ? 'text-[#fcc111]' : 'text-gray-400 hover:text-white'
              }`}
            >
              <span className="text-base leading-none">🎮</span>
              <span className="text-[9px] font-black tracking-wide font-mono leading-none">Home Lobby</span>
            </button>

            {/* Nav 2: Promotion */}
            <button
              type="button"
              onClick={() => { setBottomNavTab('promotion'); setActivePlayOverlay(null); }}
              className={`flex-1 py-1 flex flex-col items-center justify-center gap-1 select-none transition-all cursor-pointer ${
                bottomNavTab === 'promotion' ? 'text-[#fcc111]' : 'text-gray-400 hover:text-white'
              }`}
            >
              <span className="text-base leading-none">🎁</span>
              <span className="text-[9px] font-black tracking-wide font-mono leading-none">Promotion</span>
            </button>

            {/* Nav 3: Invite Center (Round highlights as in Screenshot 2!) */}
            <button
              type="button"
              onClick={() => { setBottomNavTab('invite'); setActivePlayOverlay(null); }}
              className={`flex-1 py-1 flex flex-col items-center justify-center gap-1 select-none transition-all cursor-pointer ${
                bottomNavTab === 'invite' ? 'text-[#fcc111]' : 'text-gray-400 hover:text-white'
              }`}
            >
              <div className="w-10 h-10 rounded-full bg-[#fcc111] border-2 border-[#021710] -mt-4 text-[#021710] flex items-center justify-center text-sm shadow-lg font-black font-mono tracking-tighter">
                💸
              </div>
              <span className="text-[8.5px] font-black tracking-wide font-mono leading-none">Invite Profit</span>
            </button>

            {/* Nav 4: Operator Desk approvals */}
            {user.role === 'admin' && (
              <button
                type="button"
                onClick={() => { setBottomNavTab('operator'); setActivePlayOverlay(null); }}
                className={`flex-1 py-1 flex flex-col items-center justify-center gap-1 select-none transition-all cursor-pointer ${
                  bottomNavTab === 'operator' ? 'text-[#fcc111]' : 'text-gray-400 hover:text-white'
                }`}
              >
                <div className="relative">
                  <span className="text-base leading-none">🛡️</span>
                  {transactions.filter(t => t.status === 'pending').length > 0 && (
                    <span className="absolute -top-1.5 -right-2 bg-red-650 text-white font-mono font-black text-[7.5px] px-1 rounded-full animate-pulse">
                      {transactions.filter(t => t.status === 'pending').length}
                    </span>
                  )}
                </div>
                <span className="text-[9px] font-black tracking-wide font-mono leading-none">Operator ({transactions.filter(t => t.status === 'pending').length})</span>
              </button>
            )}

            {/* Nav 5: Account Member center */}
            <button
              type="button"
              onClick={() => { setBottomNavTab('member'); setActivePlayOverlay(null); }}
              className={`flex-1 py-1 flex flex-col items-center justify-center gap-1 select-none transition-all cursor-pointer ${
                bottomNavTab === 'member' ? 'text-[#fcc111]' : 'text-gray-400 hover:text-white'
              }`}
            >
              <span className="text-base leading-none">💎</span>
              <span className="text-[9px] font-black tracking-wide font-mono leading-none">Account</span>
            </button>

          </div>

          {/* GAME SCREENS INTERACTION OVERLAYS */}
          <AnimatePresence>
            {activePlayOverlay && (
              <motion.div 
                initial={{ opacity: 0, y: '100%' }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: '100%' }}
                transition={{ type: 'spring', damping: 24 }}
                className="fixed inset-0 z-50 bg-[#021a13] flex flex-col pb-16"
              >
                
                {/* Close Overlay indicator bar */}
                <div className="bg-black/45 py-2 px-3 text-center border-b border-emerald-950 flex justify-between items-center bg-[#021710]">
                  <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">🎮 Active Playing Arena Session</span>
                  <button 
                    type="button" 
                    onClick={() => setActivePlayOverlay(null)}
                    className="bg-[#ff033e] px-3.5 py-1 rounded-lg text-[9px] font-black text-white hover:bg-red-500 uppercase flex items-center gap-1.5 tracking-wider cursor-pointer"
                  >
                    <span>✕ Return to Lobby / লবিতে ফিরুন</span>
                  </button>
                </div>

                <div className="flex-grow overflow-y-auto">
                  {(activePlayOverlay === 'crash' || activePlayOverlay === 'aviator' || activePlayOverlay === 'cricket') && (
                    <CrashGame 
                      user={user} 
                      onUpdateBalance={handleUpdateBalance} 
                      gameHistory={gameHistory}
                      onBackToLobby={() => setActivePlayOverlay(null)}
                      isMuted={isMuted}
                      theme={activePlayOverlay === 'cricket' ? 'cricket' : 'aviator'}
                    />
                  )}
                  {activePlayOverlay === 'lottery' && (
                    <LotteryGame 
                      user={user} 
                      onUpdateBalance={handleUpdateBalance} 
                      gameHistory={gameHistory}
                      onBackToLobby={() => setActivePlayOverlay(null)}
                      isMuted={isMuted}
                    />
                  )}
                  {(activePlayOverlay === 'slots' || activePlayOverlay === 'super_ace' || activePlayOverlay === 'wild_bounty' || activePlayOverlay === 'reel_royale') && (
                    <SlotGame 
                      user={user} 
                      onUpdateBalance={handleUpdateBalance} 
                      gameHistory={gameHistory}
                      isMuted={isMuted}
                      theme={
                        activePlayOverlay === 'wild_bounty' 
                          ? 'wild_bounty' 
                          : activePlayOverlay === 'reel_royale' 
                            ? 'reel_royale' 
                            : 'super_ace'
                      }
                    />
                  )}
                </div>

                {/* Keep footer status icons synced */}
                <div className="fixed bottom-0 inset-x-0 bg-[#021710] border-t border-[#fcc111]/10 px-2 py-1 flex justify-around items-center z-45 max-w-4xl mx-auto shadow-2xl">
                  
                  {/* Exit game session button */}
                  <button
                    type="button"
                    onClick={() => setActivePlayOverlay(null)}
                    className="flex-grow py-3.5 text-center text-xs font-black uppercase text-yellow-500 tracking-wider font-mono flex items-center justify-center gap-1.5 hover:bg-white/5 transition-all"
                  >
                    <span>🏰 Return to Lobby and Games Arena Menu</span>
                  </button>

                </div>

              </motion.div>
            )}
          </AnimatePresence>

          {/* FLOATING LIVE CHAT SUPPORT WIDGET */}
          <div className="fixed bottom-24 right-4 z-49">
            {!showSupportChat ? (
              <button
                type="button"
                onClick={() => setShowSupportChat(true)}
                className="w-12 h-12 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black shadow-2xl flex items-center justify-center transition-all duration-300 scale-100 hover:scale-105 active:scale-95 cursor-pointer relative"
                id="floating-support-bubble"
              >
                <span className="text-xl">💬</span>
                <span className="absolute -top-1 -right-1 bg-yellow-500 text-[#021710] font-black font-mono text-[8px] w-5 h-5 rounded-full flex items-center justify-center animate-bounce">
                  LIVE
                </span>
              </button>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.85, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="w-80 h-96 bg-[#021a13] border-2 border-emerald-500/30 rounded-3xl overflow-hidden shadow-2xl flex flex-col justify-between"
                id="support-chat-wrapper"
              >
                {/* Chat Header */}
                <div className="bg-[#021710] px-4 py-3 border-b border-white/5 flex justify-between items-center">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                    <div className="text-left">
                      <span className="text-[10px] font-black uppercase text-[#fcc111] block font-mono">CV666 SUPPORT</span>
                      <span className="text-[8px] text-emerald-400 font-bold block">Live Customer Operations Desk</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowSupportChat(false)}
                    className="text-gray-400 hover:text-white font-mono font-bold text-xs"
                  >
                    ✕
                  </button>
                </div>

                {/* Message logs list scrollable */}
                <div className="flex-grow p-3 overflow-y-auto space-y-2 scrollbar text-[10px] font-mono">
                  {chatMessages
                    .filter(msg => msg.userPhone === "SYSTEM" || msg.userPhone === user.phone)
                    .map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex flex-col max-w-[85%] ${
                          msg.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'
                        }`}
                      >
                        <div
                          className={`px-3 py-2 rounded-2xl text-[10px] leading-relaxed break-words ${
                            msg.sender === 'user'
                              ? 'bg-[#fcc111] text-black font-semibold rounded-tr-none'
                              : 'bg-[#042d20] border-2 border-emerald-950 text-emerald-250 rounded-tl-none text-white'
                          }`}
                        >
                          {msg.text}
                        </div>
                        <span className="text-[7.5px] text-gray-500 mt-0.5">
                          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    ))}
                </div>

                {/* Input box bottom panel */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!supportMessageText.trim()) return;
                    handleSendChatMessage(supportMessageText.trim(), user.phone, 'user');
                    setSupportMessageText('');
                  }}
                  className="p-2 bg-[#021710] border-t border-white/5 flex gap-1.5 items-center"
                >
                  <input
                    type="text"
                    value={supportMessageText}
                    onChange={(e) => setSupportMessageText(e.target.value)}
                    placeholder="Type support query..."
                    className="flex-grow bg-[#031d14] border border-emerald-950 text-white rounded-xl px-3 py-1.5 text-[10px] outline-none font-bold"
                  />
                  <button
                    type="submit"
                    className="bg-[#fcc111] hover:bg-yellow-400 text-[#021710] font-black text-[9px] uppercase px-3 py-1.5 rounded-xl transition-all cursor-pointer font-mono"
                  >
                    SEND
                  </button>
                </form>
              </motion.div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
