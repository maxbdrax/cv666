import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Shield, 
  Sparkles, 
  TrendingUp, 
  Check, 
  X, 
  ShieldCheck, 
  DollarSign, 
  ListFilter, 
  Users, 
  ArrowDownCircle, 
  ArrowUpCircle,
  Trash2,
  Plus,
  MessageSquare,
  Sliders,
  Volume2
} from 'lucide-react';
import { UserProfile, Transaction, GameHistoryEntry, ChatMessage } from '../types';

interface AdminPanelProps {
  transactions: Transaction[];
  gameHistory: GameHistoryEntry[];
  onResolveTransaction: (id: string, status: 'approved' | 'rejected') => void;
  bkashNumbers: string[];
  setBkashNumbers: React.Dispatch<React.SetStateAction<string[]>>;
  nagadNumbers: string[];
  setNagadNumbers: React.Dispatch<React.SetStateAction<string[]>>;
  globalNotification: string;
  setGlobalNotification: React.Dispatch<React.SetStateAction<string>>;
  chatMessages: ChatMessage[];
  onSendChatMessage: (text: string, userPhone: string, sender: 'user' | 'admin') => void;
}

export default function AdminPanel({
  transactions,
  gameHistory,
  onResolveTransaction,
  bkashNumbers,
  setBkashNumbers,
  nagadNumbers,
  setNagadNumbers,
  globalNotification,
  setGlobalNotification,
  chatMessages,
  onSendChatMessage
}: AdminPanelProps) {
  const [adminTab, setAdminTab] = useState<'approvals' | 'cashier_settings' | 'support_chat'>('approvals');
  const [activeQueueTab, setActiveQueueTab] = useState<'deposits' | 'withdrawals'>('deposits');

  // Backoffice config input states
  const [newBkashInput, setNewBkashInput] = useState<string>('');
  const [newNagadInput, setNewNagadInput] = useState<string>('');
  const [notificationInput, setNotificationInput] = useState<string>(globalNotification);

  // Compute stat metrics based on resolves
  const approvedDeposits = transactions.filter(t => t.type === 'deposit' && t.status === 'approved');
  const approvedWithdrawals = transactions.filter(t => t.type === 'withdraw' && t.status === 'approved');

  const totalDepositsSum = approvedDeposits.reduce((sum, t) => sum + t.amount, 0);
  const totalWithdrawalsSum = approvedWithdrawals.reduce((sum, t) => sum + t.amount, 0);

  const totalBetsVolume = gameHistory.reduce((sum, h) => sum + h.betAmount, 0);
  const totalPayoutsVolume = gameHistory.reduce((sum, h) => sum + h.payout, 0);
  const houseProfit = totalBetsVolume - totalPayoutsVolume;

  // Segment requests queue
  const pendingDeposits = transactions.filter(t => t.type === 'deposit' && t.status === 'pending');
  const pendingWithdrawals = transactions.filter(t => t.type === 'withdraw' && t.status === 'pending');

  // Chats indexing 
  const uniquePhones = Array.from(new Set(chatMessages.map(m => m.userPhone))).filter(p => p !== "SYSTEM");
  const [selectedChatPhone, setSelectedChatPhone] = useState<string>('');
  const [adminReplyText, setAdminReplyText] = useState<string>('');

  // Auto select default phone in live chat threads
  useEffect(() => {
    if (uniquePhones.length > 0 && !selectedChatPhone) {
      setSelectedChatPhone(uniquePhones[0]);
    }
  }, [uniquePhones, selectedChatPhone]);

  return (
    <div className="space-y-4 text-[11px] animate-fade-in" id="admin-panel-container">
      {/* Alert Header Box panel - High Density */}
      <div className="bg-amber-500/10 border border-amber-500/20 p-2.5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-2" id="admin-sandbox-alert">
        <div className="flex items-start gap-2">
          <Shield className="text-amber-500 w-4 h-4 flex-shrink-0 mt-0.5 animate-pulse" />
          <div>
            <h4 className="text-[10px] font-bold text-white uppercase tracking-wider font-display">Sandbox Control and Casino Software Interface</h4>
            <p className="text-[10px] text-gray-400 mt-0.5 max-w-2xl leading-normal">
              Internal cashier and multi-user configurations desk. Easily modify auto-rotating wallet targets, broadcast urgent dynamic news announcements to players, and chat back to clients.
            </p>
          </div>
        </div>
      </div>

      {/* Analytics Bento Grid cards - High Density */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 font-sans" id="admin-stats-bento">
        {/* Card 1: Deposits */}
        <div className="bg-[#042d20] border border-emerald-950 p-3 rounded-2xl flex items-center justify-between shadow-sm">
          <div>
            <span className="text-[9px] uppercase font-bold text-gray-400 tracking-wider">Deposits Volume</span>
            <div className="font-mono font-bold text-sm text-white mt-0.5">৳ {totalDepositsSum.toLocaleString()}</div>
            <span className="text-[8px] text-emerald-400 mt-0.5 block font-medium">✓ Approved Credits</span>
          </div>
          <div className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded">
            <ArrowDownCircle className="w-4 h-4" />
          </div>
        </div>

        {/* Card 2: Withdrawals */}
        <div className="bg-[#042d20] border border-emerald-950 p-3 rounded-2xl flex items-center justify-between shadow-sm">
          <div>
            <span className="text-[9px] uppercase font-bold text-gray-400 tracking-wider">Settled Payoffs</span>
            <div className="font-mono font-bold text-sm text-white mt-0.5">৳ {totalWithdrawalsSum.toLocaleString()}</div>
            <span className="text-[8px] text-amber-500 mt-0.5 block font-medium font-mono">✓ Handled Out</span>
          </div>
          <div className="p-1.5 bg-amber-500/10 text-amber-500 rounded">
            <ArrowUpCircle className="w-4 h-4" />
          </div>
        </div>

        {/* Card 3: Game Betting Volume */}
        <div className="bg-[#042d20] border border-emerald-950 p-3 rounded-2xl flex items-center justify-between shadow-sm">
          <div>
            <span className="text-[9px] uppercase font-bold text-gray-400 tracking-wider">Turnover Play</span>
            <div className="font-mono font-bold text-sm text-yellow-500 mt-0.5">৳ {totalBetsVolume.toLocaleString()}</div>
            <span className="text-[8px] text-gray-400 mt-0.5 block font-medium font-mono">Accumulated Stakes</span>
          </div>
          <div className="p-1.5 bg-yellow-500/10 text-yellow-500 rounded">
            <TrendingUp className="w-4 h-4" />
          </div>
        </div>

        {/* Card 4: House Net GGR */}
        <div className="bg-gradient-to-r from-teal-950 to-emerald-950 border border-emerald-800/35 p-3 rounded-2xl flex items-center justify-between shadow-md">
          <div>
            <span className="text-[9px] uppercase font-bold text-yellow-500 tracking-wider font-mono">House Margin (GGR)</span>
            <div className={`font-mono font-bold text-sm mt-0.5 ${houseProfit >= 0 ? 'text-emerald-400' : 'text-red-500'}`}>
              ৳ {houseProfit.toLocaleString()}
            </div>
            <span className="text-[8px] text-gray-400 mt-0.5 block font-medium font-mono">Total Edge Retained</span>
          </div>
          <div className="p-1.5 bg-zinc-900 border border-emerald-500/20 text-yellow-500 rounded">
            <ShieldCheck className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Tab Navigation Tray */}
      <div className="flex border border-emerald-950 rounded-2xl overflow-hidden bg-[#042d20] shadow">
        <button
          type="button"
          onClick={() => setAdminTab('approvals')}
          className={`flex-1 py-3 text-center text-[10px] font-bold uppercase transition-all select-none cursor-pointer ${
            adminTab === 'approvals'
              ? 'bg-[#fcc111] text-[#031d14] font-black'
              : 'text-gray-300 hover:text-white'
          }`}
        >
          🛡️ Cashier Approvals Queue ({pendingDeposits.length + pendingWithdrawals.length})
        </button>
        <button
          type="button"
          onClick={() => setAdminTab('cashier_settings')}
          className={`flex-1 py-3 text-center text-[10px] font-bold uppercase transition-all select-none cursor-pointer ${
            adminTab === 'cashier_settings'
              ? 'bg-[#fcc111] text-[#031d14] font-black'
              : 'text-gray-300 hover:text-white'
          }`}
        >
          📱 Cashier Wallets & Alert settings
        </button>
        <button
          type="button"
          onClick={() => setAdminTab('support_chat')}
          className={`flex-1 py-3 text-center text-[10px] font-bold uppercase transition-all select-none cursor-pointer ${
            adminTab === 'support_chat'
              ? 'bg-[#fcc111] text-[#031d14] font-black'
              : 'text-gray-300 hover:text-white'
          }`}
        >
          💬 Live Support Chat ({uniquePhones.length})
        </button>
      </div>

      {/* RENDER ACTIVE TAB VIEW */}
      {adminTab === 'approvals' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3" id="admin-queues-desk">
          {/* Left Column: Requests Queue lists */}
          <div className="lg:col-span-7 bg-[#042d20] border border-emerald-950 rounded-2xl p-4 shadow" id="admin-pending-queues-card">
            <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-white/5 pb-2.5 mb-3 gap-2">
              <h3 className="text-[10px] font-bold uppercase tracking-wider text-white flex items-center gap-1">
                <ListFilter className="w-3.5 h-3.5 text-yellow-500" />
                Cashier Queue Manager
              </h3>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveQueueTab('deposits')}
                  className={`py-1 px-3 rounded-lg font-bold text-[9px] uppercase tracking-wide select-none transition-all cursor-pointer ${
                    activeQueueTab === 'deposits'
                      ? 'bg-yellow-500 text-[#031d14] font-black'
                      : 'bg-emerald-950 text-gray-300 hover:text-white border border-white/5'
                  }`}
                >
                  Deposits ({pendingDeposits.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveQueueTab('withdrawals')}
                  className={`py-1 px-3 rounded-lg font-bold text-[9px] uppercase tracking-wide select-none transition-all cursor-pointer ${
                    activeQueueTab === 'withdrawals'
                      ? 'bg-yellow-500 text-[#031d14] font-black'
                      : 'bg-emerald-950 text-gray-300 hover:text-white border border-white/5'
                  }`}
                >
                  Withdrawals ({pendingWithdrawals.length})
                </button>
              </div>
            </div>

            {/* Selected queue rendering */}
            {activeQueueTab === 'deposits' ? (
              pendingDeposits.length === 0 ? (
                <div className="text-center py-10 text-[10px] text-gray-500 bg-[#021710] rounded-xl border border-white/5 font-mono">
                  No active pending deposit requests. Empty pipeline.
                </div>
              ) : (
                <div className="space-y-2 max-h-[300px] overflow-y-auto scrollbar pr-1">
                  {pendingDeposits.map(tx => (
                    <div key={tx.id} className="bg-[#021710] border border-emerald-950 rounded-xl p-3 flex flex-col md:flex-row justify-between items-start md:items-center gap-2 hover:border-yellow-500/20 transition-all font-mono text-[10px]">
                      <div>
                        <div className="flex items-center gap-1">
                          <span className="font-bold text-white font-sans">{tx.userEmail}</span>
                          <span className="text-[8px] bg-[#042d20] px-1.5 py-0.5 rounded border border-white/5 uppercase font-bold text-yellow-500">
                            {tx.method}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 mt-1.5 text-[9px] text-gray-400">
                          <div>Paying Acc: <span className="text-zinc-300 font-bold">{tx.accountNumber}</span></div>
                          {tx.transactionId && (
                            <div>TrxID: <span className="text-yellow-500 font-extrabold">{tx.transactionId}</span></div>
                          )}
                          <div className="col-span-2 text-[8px] text-gray-500 mt-0.5">
                            Timestamp: {new Date(tx.timestamp).toLocaleTimeString()}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex md:flex-col items-end justify-between w-full md:w-auto gap-1.5 border-t border-emerald-950/40 md:border-t-0 pt-2 md:pt-0">
                        <div className="text-sm font-black text-emerald-400">
                          ৳{tx.amount.toLocaleString()}
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => onResolveTransaction(tx.id, 'approved')}
                            className="py-1 px-2.5 bg-emerald-500 hover:bg-emerald-400 hover:text-black text-black rounded-lg text-[9px] font-black font-sans flex items-center gap-0.5 transition-colors cursor-pointer shadow"
                            id={`approve-deposit-${tx.id}`}
                          >
                            <Check className="w-3 h-3" /> Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => onResolveTransaction(tx.id, 'rejected')}
                            className="py-1 px-2.5 bg-red-650 hover:bg-red-500 text-white rounded-lg text-[9px] font-black font-sans flex items-center gap-0.5 transition-colors cursor-pointer shadow"
                            style={{ backgroundColor: '#ef4444' }}
                            id={`reject-deposit-${tx.id}`}
                          >
                            <X className="w-3 h-3" /> Reject
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : (
              pendingWithdrawals.length === 0 ? (
                <div className="text-center py-10 text-[10px] text-gray-500 bg-[#021710] rounded-xl border border-white/5 font-mono">
                  No withdrawal queries currently pending approval.
                </div>
              ) : (
                <div className="space-y-2 max-h-[300px] overflow-y-auto scrollbar pr-1">
                  {pendingWithdrawals.map(tx => (
                    <div key={tx.id} className="bg-[#021710] border border-emerald-950 rounded-xl p-3 flex flex-col md:flex-row justify-between items-start md:items-center gap-2 hover:border-yellow-500/20 transition-all font-mono text-[10px]">
                      <div>
                        <div className="flex items-center gap-1">
                          <span className="font-bold text-white font-sans">{tx.userEmail}</span>
                          <span className="text-[8px] bg-[#042d20] px-1.5 py-0.5 rounded border border-white/5 uppercase font-bold text-yellow-500">
                            {tx.method}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 mt-1.5 text-[9px] text-gray-400">
                          <div>To Wallet: <span className="text-zinc-300 font-bold">{tx.accountNumber}</span></div>
                          <div className="col-span-2 text-[8px] text-gray-500 mt-0.5">
                            Requested: {new Date(tx.timestamp).toLocaleTimeString()}
                          </div>
                        </div>
                      </div>

                      <div className="flex md:flex-col items-end justify-between w-full md:w-auto gap-1.5 border-t border-emerald-950/40 md:border-t-0 pt-2 md:pt-0">
                        <div className="text-sm font-black text-amber-500">
                          ৳{tx.amount.toLocaleString()}
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => onResolveTransaction(tx.id, 'approved')}
                            className="py-1 px-2.5 bg-emerald-500 hover:bg-emerald-400 hover:text-black text-black rounded-lg text-[9px] font-black font-sans flex items-center gap-0.5 transition-colors cursor-pointer shadow"
                            id={`approve-withdraw-${tx.id}`}
                          >
                            <Check className="w-3 h-3" /> Settle
                          </button>
                          <button
                            type="button"
                            onClick={() => onResolveTransaction(tx.id, 'rejected')}
                            className="py-1 px-2.5 bg-red-650 hover:bg-red-500 text-white rounded-lg text-[9px] font-black font-sans flex items-center gap-0.5 transition-colors cursor-pointer shadow"
                            style={{ backgroundColor: '#ef4444' }}
                            id={`reject-withdraw-${tx.id}`}
                          >
                            <X className="w-3 h-3" /> Deny
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}
          </div>

          {/* Right Column: Global audits and game outcomes logs */}
          <div className="lg:col-span-5 bg-[#042d20] border border-emerald-950 rounded-2xl p-4 space-y-4" id="admin-auditing-desk">
            {/* Resolved cashier history */}
            <div id="admin-cashier-audit">
              <h3 className="text-[10px] font-bold uppercase tracking-wider text-white mb-2 pb-1.5 border-b border-white/5">
                Past Settlements Log
              </h3>
              
              {transactions.filter(t => t.status !== 'pending').length === 0 ? (
                <div className="text-center py-5 text-[10px] text-gray-500 bg-[#021710] rounded-xl border border-white/5 font-mono">
                  No past transactions resolved yet.
                </div>
              ) : (
                <div className="space-y-1.5 max-h-[120px] overflow-y-auto scrollbar pr-1 font-mono text-[9px]">
                  {transactions.filter(t => t.status !== 'pending').map((item, index) => (
                    <div key={index} className="bg-[#021710] border border-emerald-900/10 p-2 rounded flex items-center justify-between text-gray-300">
                      <div>
                        <div className="flex items-center gap-1">
                          <span className="text-white font-sans font-bold truncate max-w-[80px]">{item.userEmail.split('@')[0]}</span>
                          <span className={item.type === 'deposit' ? 'text-emerald-400 font-bold' : 'text-amber-500 font-bold'}>
                            ({item.type === 'deposit' ? 'DEP' : 'WTD'})
                          </span>
                        </div>
                        <span className="text-gray-500 block text-[8px] mt-0.5">{new Date(item.timestamp).toLocaleTimeString()}</span>
                      </div>
                      <span className="font-extrabold text-white">৳{item.amount}</span>
                      <span className={`font-bold uppercase text-[8px] rounded px-1 ${item.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-500'}`}>
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Full gaming audit */}
            <div id="admin-gaming-audit">
              <div className="flex justify-between items-center mb-2 pb-1.5 border-b border-white/5">
                <h3 className="text-[10px] font-bold uppercase tracking-wider text-white">
                  Realtime Bets Ledger
                </h3>
                <span className="text-gray-400 text-[9px] font-mono">Total Rounds: {gameHistory.length}</span>
              </div>

              {gameHistory.length === 0 ? (
                <div className="text-center py-5 text-[10px] text-gray-500 bg-[#021710] rounded-xl border border-white/5 font-mono">
                  No gameplay recorded. Play slots or crash to see live loops.
                </div>
              ) : (
                <div className="space-y-1.5 max-h-[160px] overflow-y-auto scrollbar pr-1 text-[9px] font-mono text-gray-300">
                  {gameHistory.map((play, index) => (
                    <div key={index} className="bg-[#021710] border border-emerald-950 p-2 rounded-lg flex justify-between items-center hover:border-white/5 transition-all">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className={`uppercase font-bold tracking-wider px-1 text-[7px] rounded leading-none ${
                            play.game === 'crash'
                              ? 'bg-rose-500/15 text-rose-450'
                              : play.game === 'slots'
                              ? 'bg-amber-500/15 text-amber-500'
                              : 'bg-indigo-505/15 text-indigo-400'
                          }`}>
                            {play.game}
                          </span>
                          <span className="text-[8px] text-gray-400 truncate max-w-[80px]">{play.userEmail.split('@')[0]}</span>
                        </div>
                        <span className="text-[8px] text-gray-400 block mt-0.5 truncate max-w-[140px] font-sans">{play.details}</span>
                      </div>
                      <div className="text-right">
                        <div className="text-gray-500 text-[8px]">Bet: ৳{play.betAmount}</div>
                        <div className={`font-bold flex items-center justify-end gap-0.5 ${play.payout > 0 ? 'text-yellow-500 font-extrabold' : 'text-gray-500'}`}>
                          ৳{play.payout}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* RENDER CASHIER ROTATING NUMBERS & ANNOUNCEMENTS EDITOR */}
      {adminTab === 'cashier_settings' && (
        <div className="bg-[#042d20] border border-emerald-950 rounded-2xl p-4 space-y-4 animate-fade-in" id="admin-cashier-settings-tab">
          <h3 className="text-white font-display font-bold text-xs uppercase flex items-center gap-1.5 border-b border-white/5 pb-2.5">
            <Sliders className="w-4 h-4 text-yellow-500" />
            Dynamic Systems & Rotated Cashier Wallet pool manager
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* bKash pool settings */}
            <div className="bg-[#021710] p-4 rounded-xl border border-emerald-950 space-y-3.5">
              <div className="flex justify-between items-center border-b border-emerald-950/40 pb-2">
                <span className="font-bold text-white flex items-center gap-1.5">📱 BKASH Numbers Pool</span>
                <span className="font-mono text-[9px] text-yellow-500">({bkashNumbers.length} numbers)</span>
              </div>
              <div className="space-y-1.5 max-h-[150px] overflow-y-auto pr-1">
                {bkashNumbers.map((num, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-[#042d20] px-3 py-2 rounded-xl border border-emerald-950 font-mono text-[10px]">
                    <span className="text-white font-extrabold">{num}</span>
                    <button
                      type="button"
                      onClick={() => {
                        const updated = bkashNumbers.filter((_, i) => i !== idx);
                        setBkashNumbers(updated);
                      }}
                      className="text-red-500 hover:text-red-400 p-1 cursor-pointer"
                      title="Remove BKASH number"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
                {bkashNumbers.length === 0 && (
                  <span className="text-gray-500 text-[10px] block py-2 text-center">Empty pool. Please add a bKash gateway receiver number.</span>
                )}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newBkashInput.trim()) return;
                  setBkashNumbers(prev => [...prev, newBkashInput.trim()]);
                  setNewBkashInput('');
                }}
                className="flex gap-2 pt-1"
              >
                <input
                  type="text"
                  value={newBkashInput}
                  onChange={(e) => setNewBkashInput(e.target.value)}
                  placeholder="Enter new bKash number..."
                  className="flex-grow bg-[#042d20] border border-emerald-950 text-white font-mono rounded-xl px-3 py-2 text-[10px] outline-none focus:border-yellow-500"
                  required
                />
                <button
                  type="submit"
                  className="bg-yellow-500 text-black font-extrabold px-4 py-2 rounded-xl text-[10px] uppercase font-mono tracking-wide cursor-pointer hover:bg-yellow-400 active:scale-95 transition-all"
                >
                  Add number
                </button>
              </form>
            </div>

            {/* Nagad pool settings */}
            <div className="bg-[#021710] p-4 rounded-xl border border-emerald-950 space-y-3.5">
              <div className="flex justify-between items-center border-b border-emerald-950/40 pb-2">
                <span className="font-bold text-white flex items-center gap-1.5">⚡ NAGAD Numbers Pool</span>
                <span className="font-mono text-[9px] text-yellow-500">({nagadNumbers.length} numbers)</span>
              </div>
              <div className="space-y-1.5 max-h-[150px] overflow-y-auto pr-1">
                {nagadNumbers.map((num, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-[#042d20] px-3 py-2 rounded-xl border border-emerald-950 font-mono text-[10px]">
                    <span className="text-white font-extrabold">{num}</span>
                    <button
                      type="button"
                      onClick={() => {
                        const updated = nagadNumbers.filter((_, i) => i !== idx);
                        setNagadNumbers(updated);
                      }}
                      className="text-red-500 hover:text-red-400 p-1 cursor-pointer"
                      title="Remove NAGAD number"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
                {nagadNumbers.length === 0 && (
                  <span className="text-gray-500 text-[10px] block py-2 text-center">Empty pool. Please add a Nagad gateway receiver number.</span>
                )}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newNagadInput.trim()) return;
                  setNagadNumbers(prev => [...prev, newNagadInput.trim()]);
                  setNewNagadInput('');
                }}
                className="flex gap-2 pt-1"
              >
                <input
                  type="text"
                  value={newNagadInput}
                  onChange={(e) => setNewNagadInput(e.target.value)}
                  placeholder="Enter new Nagad number..."
                  className="flex-grow bg-[#042d20] border border-emerald-950 text-white font-mono rounded-xl px-3 py-2 text-[10px] outline-none focus:border-yellow-500"
                  required
                />
                <button
                  type="submit"
                  className="bg-yellow-500 text-black font-extrabold px-4 py-2 rounded-xl text-[10px] uppercase font-mono tracking-wide cursor-pointer hover:bg-yellow-400 active:scale-95 transition-all"
                >
                  Add number
                </button>
              </form>
            </div>
          </div>

          {/* Bulletin broadcasts alert box */}
          <div className="bg-[#021710] p-4 rounded-xl border border-emerald-950 space-y-3">
            <span className="font-bold text-white flex items-center gap-1.5">
              <Volume2 className="w-4 h-4 text-yellow-500" />
              Lobby Bulletin News announcement alert editor (বাংলা / BDT)
            </span>
            <p className="text-[9.5px] text-gray-400">
              The announcement below scrolls in real-time beneath the banner in the home stage. Modify it to alert players of major rewards, payouts, or systems audits.
            </p>
            <textarea
              value={notificationInput}
              onChange={(e) => setNotificationInput(e.target.value)}
              rows={2}
              className="w-full bg-[#042d20] border border-emerald-950 text-white rounded-xl p-3 font-bold text-[10px] outline-none focus:border-yellow-500/55"
              placeholder="Type urgent system-wide announcements..."
            />
            <button
              type="button"
              onClick={() => {
                setGlobalNotification(notificationInput);
                alert("বৈশ্বিক ঘোষণা সফলভাবে সংশোধন ও প্রকাশ করা হয়েছে!");
              }}
              className="bg-[#fcc111] hover:bg-yellow-500 text-black font-black uppercase text-[10px] tracking-wider px-5 py-2.5 rounded-xl transition-all cursor-pointer shadow-lg active:scale-[0.99]"
            >
              Apply Broadcast Notification / বৈশ্বিক ঘোষণা আপডেট করুন
            </button>
          </div>
        </div>
      )}

      {/* RENDER USER LIVE SUPPORT MESSAGING SYSTEM */}
      {adminTab === 'support_chat' && (
        <div className="bg-[#042d20] border border-emerald-950 rounded-2xl p-4 space-y-4 animate-fade-in" id="admin-messages-central">
          <h3 className="text-white font-display font-bold text-xs uppercase flex items-center gap-1.5 border-b border-emerald-950 pb-2.5" id="admin-support-chat-header">
            <MessageSquare className="w-4 h-4 text-emerald-400 animate-pulse" />
            Sandbox Assistance Live Assistance Response Desk
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 h-[300px]">
            {/* Callers sidebar select list */}
            <div className="md:col-span-4 bg-[#021710] border border-emerald-950 rounded-xl p-3 flex flex-col overflow-y-auto">
              <span className="text-[9px] uppercase font-bold text-gray-500 tracking-wider block mb-2 font-mono">Conversations pipeline:</span>
              <div className="space-y-1.5">
                {uniquePhones.map((phone) => {
                  const thread = chatMessages.filter(m => m.userPhone === phone);
                  const lastMessage = thread[thread.length - 1];
                  const isSelected = selectedChatPhone === phone;
                  return (
                    <button
                      type="button"
                      key={phone}
                      onClick={() => setSelectedChatPhone(phone)}
                      className={`w-full text-left p-2.5 rounded-xl transition-all border block ${
                        isSelected
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-white font-bold'
                          : 'bg-black/15 border-transparent text-gray-400 hover:bg-white/5'
                      }`}
                    >
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="font-extrabold text-white font-mono">{phone}</span>
                        <span className="text-[8px] bg-emerald-500/10 text-emerald-400 font-mono px-1 rounded-full">{thread.length} msgs</span>
                      </div>
                      {lastMessage && (
                        <p className="text-[8.5px] truncate text-gray-400 mt-1 max-w-[170px] leading-tight">
                          {lastMessage.text}
                        </p>
                      )}
                    </button>
                  );
                })}
                {uniquePhones.length === 0 && (
                  <div className="text-center py-10 text-gray-500 font-mono text-[9px]">
                    No client conversations found yet. Messages appear live as soon as users write.
                  </div>
                )}
              </div>
            </div>

            {/* Call logs body */}
            <div className="md:col-span-8 bg-[#021710] border border-emerald-950 rounded-xl flex flex-col justify-between overflow-hidden">
              {selectedChatPhone ? (
                <>
                  <div className="bg-black/25 px-4 py-2 border-b border-[#042d20] flex justify-between items-center text-[9px] font-mono">
                    <span className="text-emerald-400 font-black">Live Chat stream matching phone: {selectedChatPhone}</span>
                    <span className="text-gray-500">PROVABLY SECURED TLS</span>
                  </div>

                  {/* Messaging panel */}
                  <div className="flex-grow p-3 overflow-y-auto space-y-2 scrollbar">
                    {chatMessages
                      .filter(m => m.userPhone === "SYSTEM" || m.userPhone === selectedChatPhone)
                      .map((msg, i) => (
                        <div
                          key={msg.id || i}
                          className={`flex flex-col max-w-[85%] ${
                            msg.sender === 'admin' ? 'ml-auto items-end' : 'mr-auto items-start'
                          }`}
                        >
                          <div
                            className={`px-3 py-1.5 rounded-xl leading-relaxed text-[10px] break-words ${
                              msg.sender === 'admin'
                                ? 'bg-[#fcc111] text-black font-semibold rounded-tr-none'
                                : 'bg-[#042d20] border border-emerald-900/40 text-white rounded-tl-none'
                            }`}
                          >
                            {msg.text}
                          </div>
                          <span className="text-[7.5px] text-gray-500 mt-1">
                            {msg.sender === 'admin' ? 'Operator (Admin)' : 'User (Client)'} • {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      ))}
                  </div>

                  {/* Message submit form */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!adminReplyText.trim()) return;
                      onSendChatMessage(adminReplyText.trim(), selectedChatPhone, 'admin');
                      setAdminReplyText('');
                    }}
                    className="p-2 bg-black/20 border-t border-[#042d20] flex gap-2 items-center"
                  >
                    <input
                      type="text"
                      value={adminReplyText}
                      onChange={(e) => setAdminReplyText(e.target.value)}
                      placeholder="Type response back to player..."
                      className="flex-grow bg-[#042d20] border border-emerald-950 text-white text-[10.5px] outline-none rounded-xl px-3 py-2"
                    />
                    <button
                      type="submit"
                      className="bg-emerald-500 hover:bg-emerald-400 text-black font-black uppercase text-[10px] font-mono tracking-wide px-4 py-2 rounded-xl transition-all cursor-pointer active:scale-95"
                    >
                      Reply
                    </button>
                  </form>
                </>
              ) : (
                <div className="text-center text-gray-500 text-[10px] font-mono p-10 flex-grow flex items-center justify-center">
                  Select an active phone thread from the conversations channel on the left side menu to converse with the player.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
