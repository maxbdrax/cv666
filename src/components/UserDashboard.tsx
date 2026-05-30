import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  Copy, 
  Check, 
  Wallet, 
  History, 
  AlertTriangle, 
  CheckCircle2, 
  Plus, 
  RefreshCw, 
  PhoneCall, 
  Lock, 
  HelpCircle,
  FileText
} from 'lucide-react';
import { UserProfile, Transaction } from '../types';

interface UserDashboardProps {
  user: UserProfile;
  transactions: Transaction[];
  onAddTransaction: (tx: Omit<Transaction, 'id' | 'timestamp' | 'status' | 'userEmail'>) => void;
  onBackToLobby?: () => void;
  activeBkashNumber: string;
  activeNagadNumber: string;
}

export default function UserDashboard({ user, transactions, onAddTransaction, onBackToLobby, activeBkashNumber, activeNagadNumber }: UserDashboardProps) {
  const [cashierMode, setCashierMode] = useState<'deposit' | 'withdraw'>('deposit');
  
  // DRIP 1: DEPOSIT STATE FLOWS
  const [depositStep, setDepositStep] = useState<1 | 2>(1); // 1 = Selection list, 2 = StarPay Gateway
  const [selectedMethod, setSelectedMethod] = useState<'bKash' | 'Nagad'>('bKash');
  const [selectedChannel, setSelectedChannel] = useState<string>('VIP | XEP');
  const [depositAmount, setDepositAmount] = useState<number>(200);
  const [customAmountInput, setCustomAmountInput] = useState<string>('200');
  const [trxIdInput, setTrxIdInput] = useState<string>('');
  
  // DRIP 2: WITHDRAWAL STATE FLOWS
  const [selectedWithdrawMethod, setSelectedWithdrawMethod] = useState<'bKash' | 'Nagad'>('bKash');
  const [withdrawAmount, setWithdrawAmount] = useState<number>(200);
  const [boundCards, setBoundCards] = useState<Array<{ method: 'bKash' | 'Nagad'; account: string }>>(() => {
    const saved = localStorage.getItem('cv666_bound_cards_' + user.phone);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return []; // Empty and fresh for newly registered users!
  });
  const [withdrawAccount, setWithdrawAccount] = useState<string>(() => {
    const saved = localStorage.getItem('cv666_bound_cards_' + user.phone);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.length > 0) {
          return parsed[0].account;
        }
      } catch (e) {}
    }
    return '';
  });
  const [showBindModal, setShowBindModal] = useState<boolean>(false);
  const [newBindAccount, setNewBindAccount] = useState<string>('');
  const [newBindMethod, setNewBindMethod] = useState<'bKash' | 'Nagad'>('bKash');

  // DRIP 3: GENERAL FEEDBACK
  const [copiedText, setCopiedText] = useState<boolean>(false);
  const [message, setMessage] = useState<{ text: string; success: boolean } | null>(null);

  // Filter logs for logged in user
  const userLogs = transactions.filter(tx => tx.userEmail === user.email);

  const handleCopyWalletNumber = () => {
    const activeNumber = selectedMethod === 'bKash' ? activeBkashNumber : activeNagadNumber;
    navigator.clipboard.writeText(activeNumber);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const handleSelectAmount = (amt: number) => {
    setDepositAmount(amt);
    setCustomAmountInput(amt.toString());
  };

  const handleAmountInputChange = (val: string) => {
    setCustomAmountInput(val);
    const num = parseInt(val, 10);
    if (!isNaN(num) && num > 0) {
      setDepositAmount(num);
    }
  };

  const submitDepositToQueue = () => {
    if (!trxIdInput.trim()) {
      alert('অনুগ্রহ করে Tx-ID (TrxID) প্রদান করুন!');
      return;
    }

    const activeNumber = selectedMethod === 'bKash' ? activeBkashNumber : activeNagadNumber;

    onAddTransaction({
      type: 'deposit',
      amount: depositAmount,
      method: selectedMethod === 'bKash' ? 'bKash' : 'Nagad',
      accountNumber: activeNumber, // Receiver dynamic active numbers
      transactionId: trxIdInput.trim().toUpperCase()
    });

    setMessage({
      text: `৳${depositAmount.toLocaleString()} BDT ডিপোজিট অনুরোধ পাঠানো হয়েছে। TrxID: ${trxIdInput.trim().toUpperCase()}। অপারেটর অনুমোদনের জন্য অপেক্ষা করুন!`,
      success: true
    });

    // Reset steps
    setTrxIdInput('');
    setDepositStep(1);
  };

  const submitWithdrawToQueue = () => {
    if (withdrawAmount > user.balance) {
      setMessage({
        text: `আপনার ব্যালেন্স অপযার্প্ত! বর্তমান ব্যালেন্স: ৳${user.balance.toFixed(2)} BDT`,
        success: false
      });
      return;
    }

    onAddTransaction({
      type: 'withdraw',
      amount: withdrawAmount,
      method: selectedWithdrawMethod === 'bKash' ? 'bKash' : 'Nagad',
      accountNumber: withdrawAccount,
    });

    setMessage({
      text: `৳${withdrawAmount.toLocaleString()} BDT উইথড্রল অনুরোধ জমা হয়েছে! ৩ থেকে ৫ মিনিটের মধ্যে পেআউট সম্পন্ন হবে।`,
      success: true
    });
  };

  const handleAddBindCard = () => {
    if (!newBindAccount.trim()) return;
    const updated = [...boundCards, { method: newBindMethod, account: newBindAccount }];
    setBoundCards(updated);
    localStorage.setItem('cv666_bound_cards_' + user.phone, JSON.stringify(updated));
    setWithdrawAccount(newBindAccount);
    setNewBindAccount('');
    setShowBindModal(false);
  };

  return (
    <div className="bg-[#031d14] min-h-screen text-white font-sans max-w-4xl mx-auto rounded-xl overflow-hidden shadow-2xl border border-emerald-900/30" id="cv666-cashier-root">
      
      {/* Upper header */}
      <div className="bg-[#021710] px-4 py-3 flex items-center justify-between border-b border-yellow-550/20">
        <button 
          type="button" 
          onClick={onBackToLobby}
          className="flex items-center gap-1.5 text-xs text-yellow-500 hover:text-yellow-400 font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Lobby</span>
        </button>
        <span className="font-display font-black tracking-wider text-sm text-yellow-500 flex items-center gap-1">
          👑 {cashierMode === 'deposit' ? 'DEPOSIT PORTAL BDT' : 'WITHDRAWAL PORTAL BDT'}
        </span>
        <div className="flex gap-2 text-yellow-500">
          <HelpCircle className="w-4 h-4 cursor-pointer" />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-[#042d20] border-b border-emerald-950">
        <button
          type="button"
          onClick={() => { setCashierMode('deposit'); setDepositStep(1); setMessage(null); }}
          className={`flex-1 py-3 text-center text-xs font-bold uppercase transition-all tracking-wider ${
            cashierMode === 'deposit' 
              ? 'bg-[#053b2c] text-yellow-405 border-b-2 border-yellow-550 font-black' 
              : 'text-gray-450 hover:text-white'
          }`}
        >
          💰 Deposit / ডিপোজিট
        </button>
        <button
          type="button"
          onClick={() => { setCashierMode('withdraw'); setMessage(null); }}
          className={`flex-1 py-3 text-center text-xs font-bold uppercase transition-all tracking-wider ${
            cashierMode === 'withdraw' 
              ? 'bg-[#053b2c] text-yellow-405 border-b-2 border-yellow-550 font-black' 
              : 'text-gray-450 hover:text-white'
          }`}
        >
          💸 Withdrawal / উইথড্রল
        </button>
      </div>

      {/* Content wrapper */}
      <div className="p-4 space-y-4">
        
        {/* Banner Alert message */}
        {message && (
          <motion.div 
            initial={{ opacity: 0, y: -5 }} 
            animate={{ opacity: 1, y: 0 }}
            className={`p-3 rounded-lg text-xs font-semibold leading-relaxed border ${
              message.success 
                ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-400' 
                : 'bg-red-950/40 border-red-500/40 text-red-400'
            }`}
          >
            <div className="flex gap-2">
              <span className="text-sm">💬</span>
              <div>{message.text}</div>
            </div>
          </motion.div>
        )}

        {/* 1. DEPOSIT PORTAL FLOWS */}
        {cashierMode === 'deposit' && (
          <div>
            {depositStep === 1 ? (
              // Step 1 Selection
              <div className="space-y-4">
                
                {/* Method selector */}
                <div className="space-y-2">
                  <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">ডিপোজিট গেটওয়ে নির্বাচন করুন:</span>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedMethod('bKash')}
                      className={`p-3 rounded-xl border-2 flex flex-col items-center justify-center gap-1.5 transition-all relative overflow-hidden ${
                        selectedMethod === 'bKash' 
                          ? 'border-yellow-500 bg-[#e11d48]/10' 
                          : 'border-emerald-950 bg-[#042d20]'
                      }`}
                    >
                      <div className="w-8 h-8 rounded-full bg-[#e11d48] flex items-center justify-center font-bold text-white text-xs">BK</div>
                      <span className="text-xs font-bold text-gray-200">Bkash VIP limits</span>
                      <span className="text-[9px] text-[#e11d48] font-bold">৳100 ~ ৳50,000</span>
                      {selectedMethod === 'bKash' && (
                        <div className="absolute top-0 right-0 bg-yellow-500 text-black text-[8px] font-black px-1.5 rounded-bl">RECOMMENDED</div>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedMethod('Nagad')}
                      className={`p-3 rounded-xl border-2 flex flex-col items-center justify-center gap-1.5 transition-all relative overflow-hidden ${
                        selectedMethod === 'Nagad' 
                          ? 'border-yellow-500 bg-[#ea580c]/10' 
                          : 'border-emerald-950 bg-[#042d20]'
                      }`}
                    >
                      <div className="w-8 h-8 rounded-full bg-[#ea580c] flex items-center justify-center font-bold text-white text-xs">NG</div>
                      <span className="text-xs font-bold text-gray-200">NAGAD VIP limits</span>
                      <span className="text-[9px] text-[#ea580c] font-bold">৳100 ~ ৳50,000</span>
                      {selectedMethod === 'Nagad' && (
                        <div className="absolute top-0 right-0 bg-yellow-500 text-black text-[8px] font-black px-1.5 rounded-bl">FAST</div>
                      )}
                    </button>
                  </div>
                </div>

                {/* Red warning notification line */}
                <div className="bg-[#1e1402] border border-yellow-750/30 text-yellow-500 p-2.5 rounded-lg text-[10px] space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-yellow-500" />
                    <span>গুরুত্বপূর্ণ নোটিশ (!!! NOTE !!!):</span>
                  </div>
                  <p className="leading-relaxed">
                    অনুগ্রহ করে আপনার ডিপোজিট করার পরে অবশ্যই আপনার <b>Trx-ID (ট্রানজেকশন আইডি)</b> সাবমিট করবেন। তাহলে খুব দ্রুত আপনার অ্যাকাউন্টের মধ্যে টাকা স্বয়ংক্রিয়ভাবে যোগ হয়ে যাবে।
                  </p>
                </div>

                {/* Sub channels */}
                <div className="space-y-2">
                  <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">পেমেন্ট চ্যানেল / Payment channels:</span>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {['XEP', 'AP', 'LKP', 'TTP'].map((chan) => (
                      <button
                        type="button"
                        key={chan}
                        onClick={() => setSelectedChannel(`VIP | ${chan}`)}
                        className={`py-2 px-2 rounded-lg border text-[10px] font-bold text-center transition-all ${
                          selectedChannel === `VIP | ${chan}` 
                            ? 'border-yellow-500 bg-yellow-500/10 text-yellow-405' 
                            : 'border-emerald-950 bg-[#042d20] text-gray-300'
                        }`}
                      >
                        👍 {selectedMethod === 'bKash' ? 'Bkash' : 'Nagad'} VIP | {chan}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Amount selection buttons */}
                <div className="space-y-2">
                  <div className="flex justify-between text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                    <span>ডিপোজিট পরিমাণ সিলেক্ট করুন / Deposit Amounts:</span>
                    <span className="text-yellow-500">ব্যালেন্স: ৳ {user.balance.toFixed(2)} BDT</span>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {[100, 200, 500, 1000, 3000, 5000, 10000, 20000, 30000, 50000].map((amt) => (
                      <button
                        type="button"
                        key={amt}
                        onClick={() => handleSelectAmount(amt)}
                        className={`py-2.5 rounded-lg border font-mono font-bold text-[11px] transition-all ${
                          depositAmount === amt 
                            ? 'border-yellow-500 bg-[#fcc111] text-[#031d14]'
                            : 'border-emerald-900 bg-[#042d20] text-gray-200'
                        }`}
                      >
                        {amt.toLocaleString()}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Input field */}
                <div className="space-y-1 bg-[#042d20] p-3 rounded-lg border border-emerald-900/30">
                  <label className="text-[10px] text-gray-400 font-bold block uppercase tracking-wider">ম্যানুয়ালি পরিমাণ টাইপ করুন (BDT)</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-2.5 text-yellow-500 font-mono font-bold">৳</span>
                    <input
                      type="number"
                      value={customAmountInput}
                      onChange={(e) => handleAmountInputChange(e.target.value)}
                      className="w-full bg-[#031610] text-white pl-8 pr-4 py-2 rounded-lg border border-emerald-950 font-bold text-xs font-mono outline-none focus:border-yellow-500"
                      placeholder="Enter amount"
                    />
                  </div>
                </div>

                {/* Next checkout button */}
                <button
                  type="button"
                  onClick={() => setDepositStep(2)}
                  className="w-full bg-[#ff033e] hover:bg-[#ff1e50] text-[#fff] font-bold py-3.5 uppercase rounded-xl tracking-wider text-xs font-mono select-none text-center shadow-lg transition-transform hover:scale-[1.01]"
                >
                  Next / পরবর্তী পদক্ষেপ
                </button>

              </div>
            ) : (
              // Step 2 StarPay Checkout System (Screenshot 5 lookalike)
              <div className="bg-[#fff] text-black rounded-2xl p-4 shadow-2xl relative overflow-hidden space-y-4 max-w-md mx-auto" id="starpay-app">
                
                {/* StarPay header */}
                <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                  <div className="flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-[#10b981] flex items-center justify-center text-white text-[10px] font-black">SP</span>
                    <span className="font-display font-medium text-xs text-gray-900">StarPay PayCenter</span>
                  </div>
                  <button 
                    type="button" 
                    onClick={() => setDepositStep(1)} 
                    className="text-[11px] text-gray-500 hover:text-black font-semibold uppercase"
                  >
                    ✕ Cancel
                  </button>
                </div>

                {/* StarPay Top bar */}
                <div className="bg-[#14532d] text-white p-3 rounded-xl flex justify-between items-center">
                  <div>
                    <span className="text-[11px] font-semibold opacity-85 block bg-[#0f766e]/30 px-1.5 py-0.5 rounded leading-none">AMOUNT DUE / পরিমাণ</span>
                    <span className="text-xl font-mono font-extrabold tracking-tight mt-1.5 block">BDT {depositAmount.toFixed(2)}</span>
                  </div>
                  <div className="text-right text-[10px]">
                    <span className="bg-[#042d20]/50 px-2 py-1 rounded inline-block font-bold">EN / বাং</span>
                  </div>
                </div>

                {/* Dynamically Styled Method Gateway Banner */}
                {selectedMethod === 'bKash' ? (
                  <div className="bg-[#bd0872] text-white rounded-xl p-3 flex items-center justify-between shadow-sm animate-fade-in">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-[#bd0872] font-black text-xs shadow">
                        bK
                      </div>
                      <div>
                        <h4 className="text-sm font-bold tracking-wide">BKASH Cashout Gateway</h4>
                        <span className="text-[10px] uppercase font-mono opacity-80">Instant approval queue</span>
                      </div>
                    </div>
                    <CheckCircle2 className="w-6 h-6 text-white" />
                  </div>
                ) : (
                  <div className="bg-[#ea580c] text-white rounded-xl p-3 flex items-center justify-between shadow-sm animate-fade-in">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-[#ea580c] font-black text-xs shadow">
                        NG
                      </div>
                      <div>
                        <h4 className="text-sm font-bold tracking-wide">NAGAD Cashout Gateway</h4>
                        <span className="text-[10px] uppercase font-mono opacity-80">Instant approval queue</span>
                      </div>
                    </div>
                    <CheckCircle2 className="w-6 h-6 text-white" />
                  </div>
                )}

                {/* Pay Instruction */}
                <div className="space-y-1.5 bg-gray-50 p-3 rounded-xl border border-gray-100 text-xs text-gray-700">
                  <span className="font-bold text-gray-800 text-[11px] block">পেমেন্ট করার নিয়মাবলী (Wallet No):</span>
                  <p className="leading-relaxed text-[11px]">
                    নিচের <span className="uppercase font-extrabold" style={{ color: selectedMethod === 'bKash' ? '#bd0872' : '#ea580c' }}>{selectedMethod}</span> নাম্বারে শুধুমাত্র <b className="text-red-600">ক্যাশ আউট (Cash Out)</b> করে পেমেন্ট সম্পন্ন করুন। অন্য কোন ওয়ালেট থেকে ক্যাশআউট করলে টাকা যোগ হবে না।
                  </p>
                </div>

                {/* Wallet number element copy box */}
                <div className="bg-gray-100 border border-gray-200 rounded-xl p-3 flex justify-between items-center">
                  <div>
                    <span className="text-[9px] uppercase font-bold text-gray-500 block">Copy {selectedMethod === 'bKash' ? 'BKASH' : 'NAGAD'} Wallet Number:</span>
                    <span className="text-lg font-mono font-extrabold" style={{ color: selectedMethod === 'bKash' ? '#bd0872' : '#ea580c' }}>
                      {selectedMethod === 'bKash' ? activeBkashNumber : activeNagadNumber}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyWalletNumber}
                    className="text-white text-xs px-3.5 py-2 rounded-lg font-bold flex items-center gap-1 hover:brightness-110 active:scale-95 transition-all cursor-pointer shadow"
                    style={{ backgroundColor: selectedMethod === 'bKash' ? '#bd0872' : '#ea580c' }}
                  >
                    {copiedText ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedText ? 'Copied' : 'Copy / কপি'}</span>
                  </button>
                </div>

                {/* Tx-ID inputs references */}
                <div className="space-y-2 p-3 rounded-xl border" style={{ backgroundColor: selectedMethod === 'bKash' ? 'rgb(253 242 248 / 0.1)' : 'rgb(255 247 237 / 0.1)', borderColor: selectedMethod === 'bKash' ? '#bd087240' : '#ea580c40' }}>
                  <label className="text-[11px] font-extrabold text-gray-800 block">
                    ক্যাশআউটের TrxID নাম্বারটি লিখুন <span className="text-red-600">(প্রয়োজন)</span> / Input Trx ID:
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={trxIdInput}
                      onChange={(e) => setTrxIdInput(e.target.value)}
                      className="w-full bg-white border-2 pr-3 pl-3 py-2.5 rounded-xl font-mono text-xs text-black font-extrabold outline-none focus:ring-2 outline-none"
                      style={{ borderColor: selectedMethod === 'bKash' ? '#bd0872' : '#ea580c' }}
                      placeholder={selectedMethod === 'bKash' ? "BKXXXXXXXX (যেমন: BK920485A)" : "NGXXXXXXXX (যেমন: NG720485A)"}
                      required
                    />
                  </div>
                  <p className="text-[10px] text-red-600 font-bold block mt-1">
                    * লেনদেন আইডি সঠিকভাবে পূরণ করতে হবে, অন্যথায় ডিপোজিট ব্যর্থ হবে!!
                  </p>
                </div>

                {/* Warning notice */}
                <div className="text-[10px] leading-relaxed text-gray-500 space-y-1">
                  <span className="font-bold text-gray-700 block">⚠️ সতর্কতা:</span>
                  <p>
                    যদি আপনার টাকা ৫ মিনিটের মধ্যে যুক্ত না হয়, তবে অনুগ্রহ করে TrxID দিয়ে অপারেটর ডেস্কে বা লাইভ সাপোর্টে যোগাযোগ করুন।
                  </p>
                </div>

                {/* Native StarPay confirm button */}
                <button
                  type="button"
                  onClick={submitDepositToQueue}
                  className="w-full bg-[#1b1c1e] hover:bg-black text-white py-3.5 text-xs font-bold uppercase rounded-xl tracking-wide select-none text-center shadow transition-all cursor-pointer"
                >
                  নিশ্চিত / Confirm Deposit
                </button>

              </div>
            )}
          </div>
        )}

        {/* 2. WITHDRAWAL PORTAL FLOWS */}
        {cashierMode === 'withdraw' && (
          <div className="space-y-4">
            
            {/* Upper withdrawal limit details */}
            <div className="bg-[#042d20] border border-emerald-900 p-3.5 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
              <div>
                <span className="text-[10px] text-gray-400 block uppercase font-mono tracking-wider">Main Wallet Available Balance / এভেইলেবল ব্যালেন্স</span>
                <span className="text-xl font-mono font-black text-yellow-500 mt-1 block">৳ {user.balance.toFixed(2)} BDT</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMessage({ text: 'ব্যালেন্স সফলভাবে আপডেট করা হয়েছে!', success: true });
                }}
                className="bg-[#053b2c] hover:bg-[#074f3b] text-yellow-500 text-[10px] font-bold px-3 py-1.5 rounded-lg border border-yellow-550/20 flex items-center gap-1 transition-all"
              >
                <RefreshCw className="w-3 h-3 animate-spin" />
                <span>Refresh Balance</span>
              </button>
            </div>

            {/* Methods Tabs */}
            <div className="space-y-2">
              <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">উইথড্রল মেথড নির্বাচন করুন:</span>
              <div className="flex border border-emerald-950 rounded-lg overflow-hidden">
                <button
                  type="button"
                  onClick={() => setSelectedWithdrawMethod('bKash')}
                  className={`flex-1 py-2.5 text-center text-xs font-bold transition-all ${
                    selectedWithdrawMethod === 'bKash' 
                      ? 'bg-[#e11d48] text-white font-extrabold' 
                      : 'bg-[#042d20] text-gray-300'
                  }`}
                >
                  📱 BKASH
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedWithdrawMethod('Nagad')}
                  className={`flex-1 py-2.5 text-center text-xs font-bold transition-all ${
                    selectedWithdrawMethod === 'Nagad' 
                      ? 'bg-[#ea580c] text-white font-extrabold' 
                      : 'bg-[#042d20] text-gray-300'
                  }`}
                >
                  ⚡ NAGAD
                </button>
              </div>
            </div>

            {/* Bound Card Slide Indicator (Screenshot 8 style) */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                <span>স্মার্ট উইথড্রল ওয়ালেট কার্ড / Bound Cashier Wallets:</span>
                <span className="text-yellow-500">({boundCards.filter(c => c.method === selectedWithdrawMethod).length}/5)</span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {boundCards.filter(c => c.method === selectedWithdrawMethod).map((card, i) => (
                  <button
                    type="button"
                    key={i}
                    onClick={() => setWithdrawAccount(card.account)}
                    className={`p-3 rounded-2xl bg-gradient-to-r from-teal-500/10 via-[#065f46]/20 to-emerald-500/10 border text-left relative overflow-hidden transition-all ${
                      withdrawAccount === card.account ? 'border-yellow-500 glow-gold' : 'border-emerald-950 hover:bg-[#042d20]'
                    }`}
                  >
                    <div className="flex justify-between items-center mb-4">
                      <span className="font-mono text-xs font-bold text-teal-400 uppercase">💻 {card.method} Mobile Card</span>
                      <span className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-[10px]">✓</span>
                    </div>
                    <span className="font-mono text-lg font-bold tracking-wider text-white block">{card.account}</span>
                    <span className="text-[8px] text-gray-400 font-mono tracking-wider mt-1.5 block">LINKED CASHIER: 2026-05-30</span>
                  </button>
                ))}

                {/* Bound card plus button */}
                <button
                  type="button"
                  onClick={() => setShowBindModal(true)}
                  className="p-3 rounded-2xl bg-[#042d20] border-2 border-dashed border-emerald-900 flex flex-col items-center justify-center gap-1.5 hover:bg-[#053b2c] transition-all min-h-[96px] cursor-pointer"
                >
                  <Plus className="w-6 h-6 text-yellow-500 bg-yellow-500/10 p-1 rounded-full" />
                  <span className="text-[10px] font-bold text-yellow-505 uppercase">Bound Mobile Wallet</span>
                </button>
              </div>
            </div>

            {/* Bind Wallet Modal Panel pop-up */}
            {showBindModal && (
              <div className="bg-[#021710] border border-yellow-550/30 p-4 rounded-xl space-y-3">
                <span className="font-bold text-xs text-yellow-500 block">Bound Wallet Account / ওয়ালেট লিংক করুন:</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setNewBindMethod('bKash')}
                    className={`py-1.5 rounded-lg border text-[10px] font-bold ${newBindMethod === 'bKash' ? 'border-yellow-500 bg-[#e11d48] text-white' : 'border-emerald-950 text-gray-300'}`}
                  >
                    BKASH
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewBindMethod('Nagad')}
                    className={`py-1.5 rounded-lg border text-[10px] font-bold ${newBindMethod === 'Nagad' ? 'border-yellow-500 bg-[#ea580c] text-white' : 'border-emerald-950 text-gray-300'}`}
                  >
                    NAGAD
                  </button>
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] text-gray-400 font-bold block uppercase">Phone Number / ওয়ালেট মোবাইল নম্বর:</label>
                  <input
                    type="text"
                    value={newBindAccount}
                    onChange={(e) => setNewBindAccount(e.target.value)}
                    className="w-full bg-[#031610] text-white font-mono font-bold text-xs p-2 rounded-lg border border-emerald-950 outline-none"
                    placeholder="যেমন: 01314940236"
                  />
                </div>
                <div className="flex gap-2 justify-end">
                  <button type="button" onClick={() => setShowBindModal(false)} className="px-3 py-1.5 rounded bg-gray-700 hover:bg-gray-600 text-xs font-semibold">Cancel</button>
                  <button type="button" onClick={handleAddBindCard} className="px-3 py-1.5 rounded bg-yellow-500 hover:bg-yellow-400 text-black font-bold text-xs uppercase">Bind Wallet</button>
                </div>
              </div>
            )}

            {/* Withdraw guidelines */}
            <div className="bg-[#042d20] p-3 rounded-xl border border-emerald-900 text-[10px] text-gray-300 leading-normal space-y-1 font-mono">
              <div>⏰ Withdrawal clearance time: <b>24 hours</b></div>
              <div>⚡ Daily payout capacity: <b>99 Times</b>. Remaining payouts today: <b>99 Times</b></div>
              <div>💳 Transaction channel limits: <b>৳100 ~ ৳50,000</b> BDT per settlement request.</div>
            </div>

            {/* Quick Withdraw buttons */}
            <div className="space-y-2">
              <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">উইথড্র পরিমাণ সিলেক্ট করুন:</span>
              <div className="grid grid-cols-5 gap-1.5">
                {[200, 300, 1000, 2000, 3000, 5000, 10000, 20000, 30000, 50000].map((amt) => (
                  <button
                    type="button"
                    key={amt}
                    onClick={() => setWithdrawAmount(amt)}
                    className={`py-2.5 rounded-lg border font-mono font-bold text-[11px] transition-all ${
                      withdrawAmount === amt 
                        ? 'border-yellow-500 bg-yellow-500 text-[#031d14]' 
                        : 'border-emerald-900 bg-[#042d20] text-gray-200'
                    }`}
                  >
                    {amt.toLocaleString()}
                  </button>
                ))}
              </div>
            </div>

            {/* Submit layout inputs */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-[#042d20] p-3 rounded-xl border border-emerald-900">
                <span className="text-[9px] uppercase font-bold text-gray-400 block">উইথড্রল একাউন্ট / Target Bound Phone:</span>
                <span className="text-sm font-mono font-bold text-white block mt-1">{withdrawAccount}</span>
              </div>
              <div className="bg-[#042d20] p-3 rounded-xl border border-emerald-900">
                <span className="text-[9px] uppercase font-bold text-gray-400 block">উইথড্র পরিমাণ / Amount Limit (100 ~ 50000):</span>
                <input
                  type="number"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(Math.max(0, parseInt(e.target.value, 10) || 0))}
                  className="w-full bg-transparent font-mono font-bold text-yellow-500 text-sm mt-1 outline-none"
                  placeholder="৳ Amount"
                />
              </div>
            </div>

            {/* Trigger submit */}
            <button
              type="button"
              onClick={submitWithdrawToQueue}
              className="w-full bg-[#ff033e] hover:bg-[#ff1e50] text-[#fff] font-bold py-3.5 uppercase rounded-xl tracking-wider text-xs font-mono select-none text-center shadow-lg transition-transform hover:scale-[1.01]"
            >
              Verify & Withdraw / পেমেন্ট উইথড্রল নিশ্চিত করুন
            </button>

          </div>
        )}

        {/* DRIP 4: USER CASHIER LOGS TABLE */}
        <div className="bg-[#042d20] p-3.5 rounded-xl border border-emerald-900/30">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs uppercase font-bold tracking-wider text-yellow-550 flex items-center gap-1">
              <History className="w-4 h-4" />
              আপনার পূর্ববর্তী লেনদেন খতিয়ান / Your Transaction Ledger:
            </span>
            <span className="text-[9px] text-gray-400 font-mono">Count: {userLogs.length}</span>
          </div>

          {userLogs.length === 0 ? (
            <div className="text-center py-6 text-gray-400 text-xs font-mono bg-[#031d14] rounded-lg border border-emerald-950">
              কোন লেনদেন পাওয়া যায়নি। প্রথমে একটি ডিপোজিট সম্পন্ন করুন।
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-emerald-950">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-[#021710] text-[#fcc111] font-bold uppercase text-[9px] tracking-wider">
                  <tr>
                    <th className="py-2.5 px-3">DATE/সময়</th>
                    <th className="py-2.5 px-3">TYPE / প্রকার</th>
                    <th className="py-2.5 px-3">METHOD / মাধ্যম</th>
                    <th className="py-2.5 px-3">INFO / তথ্য</th>
                    <th className="py-2.5 px-3 text-right">AMOUNT BDT</th>
                    <th className="py-2.5 px-3 text-center">STATUS / অবস্থা</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-950 text-gray-200">
                  {userLogs.map((tx, idx) => (
                    <tr key={idx} className="hover:bg-[#031d14] transition-colors">
                      <td className="py-2 px-3 text-gray-400 text-[10px]">
                        {new Date(tx.timestamp).toLocaleString()}
                      </td>
                      <td className="py-2 px-3 font-bold">
                        <span className={tx.type === 'deposit' ? 'text-emerald-400' : 'text-amber-400'}>
                          {tx.type === 'deposit' ? 'DEPOSIT' : 'WITHDRAW'}
                        </span>
                      </td>
                      <td className="py-2 px-3 uppercase font-bold text-gray-100">{tx.method}</td>
                      <td className="py-2 px-3 text-[10px] text-gray-300">
                        <div>A/C: {tx.accountNumber}</div>
                        {tx.transactionId && <div className="text-[#bd0872] font-semibold text-[9px]">TrxID: {tx.transactionId}</div>}
                      </td>
                      <td className="py-2 px-3 text-right font-bold text-white">
                        ৳{tx.amount.toLocaleString()}
                      </td>
                      <td className="py-2 px-3 text-center">
                        <span className={`inline-block text-[9px] font-black px-2 py-0.5 rounded uppercase ${
                          tx.status === 'approved' 
                            ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-500/30' 
                            : tx.status === 'rejected' 
                            ? 'bg-red-950/80 text-red-400 border border-red-500/30' 
                            : 'bg-yellow-950/80 text-[#fcc111] border border-yellow-500/30'
                        }`}>
                          {tx.status === 'approved' ? 'APPROVED' : tx.status === 'rejected' ? 'REJECTED' : 'PENDING'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
