import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  History, 
  HelpCircle, 
  RefreshCw, 
  Check, 
  Sparkles, 
  ShieldAlert, 
  Coins 
} from 'lucide-react';
import { UserProfile, GameHistoryEntry } from '../types';

interface LotteryGameProps {
  user: UserProfile;
  onUpdateBalance: (amount: number, gameType: 'crash' | 'slots' | 'lottery', betAmount: number, payout: number, multiplier: number, details: string) => void;
  gameHistory: GameHistoryEntry[];
  onBackToLobby?: () => void;
  isMuted?: boolean;
}

interface WinGoDraw {
  id: string; // E.g. "1106390"
  winningNumber: number; // 0-9
  color: 'green' | 'red' | 'purple' | 'red-purple' | 'green-purple';
  size: 'Big' | 'Small';
  timestamp: string;
}

export default function LotteryGame({ user, onUpdateBalance, gameHistory, onBackToLobby, isMuted }: LotteryGameProps) {
  // WinGo countdown & active states
  const [secondsLeft, setSecondsLeft] = useState<number>(30); // 30s quick rounds
  const [activeDrawNum, setActiveDrawNum] = useState<number>(1106390);
  
  // Betting parameters
  const [selectedBetType, setSelectedBetType] = useState<string>(''); // "Green" | "Purple" | "Red" | "Big" | "Small" | number (0-9 string)
  const [selectedChipValue, setSelectedChipValue] = useState<number>(10);
  const [betMultiplierCount, setBetMultiplierCount] = useState<number>(1);
  const totalBetAmount = selectedChipValue * betMultiplierCount;

  // Visual cues
  const [drawHistory, setDrawHistory] = useState<WinGoDraw[]>([
    { id: "1106389", winningNumber: 5, color: 'green-purple', size: 'Big', timestamp: new Date().toISOString() },
    { id: "1106388", winningNumber: 8, color: 'red', size: 'Big', timestamp: new Date().toISOString() },
    { id: "1106387", winningNumber: 1, color: 'green', size: 'Small', timestamp: new Date().toISOString() },
    { id: "1106386", winningNumber: 3, color: 'green', size: 'Small', timestamp: new Date().toISOString() },
    { id: "1106385", winningNumber: 0, color: 'red-purple', size: 'Small', timestamp: new Date().toISOString() },
    { id: "1106384", winningNumber: 9, color: 'green', size: 'Big', timestamp: new Date().toISOString() },
    { id: "1106383", winningNumber: 2, color: 'red', size: 'Small', timestamp: new Date().toISOString() },
  ]);

  const [activeBetPlaced, setActiveBetPlaced] = useState<{
    betType: string;
    chipValue: number;
    multiplier: number;
    drawId: string;
  } | null>(null);

  const [celebrationMessage, setCelebrationMessage] = useState<string>('');
  const [showResultModal, setShowResultModal] = useState<boolean>(false);
  const [drawnResult, setDrawnResult] = useState<WinGoDraw | null>(null);

  // Audio synthetically generated on bets
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playSynthSound = (frequency: number, duration: number, type: OscillatorType = 'sine') => {
    try {
      if (isMuted || localStorage.getItem('cv666_sound_muted') === 'true') {
        return; // Respect sound mute setting
      }
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (_) {}
  };

  // 1. Run live countdown for WinGo rounds
  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          // Trigger the draw process!
          handleDrawWinGoRound();
          return 30; // reset to 30 second rounds
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [secondsLeft, activeBetPlaced]);

  // Determine colors of numbers block mathematically (similar to Screenshot 6 design)
  const getNumberColorClass = (num: number) => {
    if (num === 0) return 'bg-gradient-to-br from-[#ef4444] to-[#a855f7]'; // Red-Purple
    if (num === 5) return 'bg-gradient-to-br from-[#10b981] to-[#a855f7]'; // Green-Purple
    if (num % 2 === 1) return 'bg-[#10b981]'; // Green
    return 'bg-[#ef4444]'; // Red
  };

  const getNumberColorName = (num: number): 'green' | 'red' | 'purple' | 'red-purple' | 'green-purple' => {
    if (num === 0) return 'red-purple';
    if (num === 5) return 'green-purple';
    return (num % 2 === 1) ? 'green' : 'red';
  };

  // 2. Perform the draw simulation
  const handleDrawWinGoRound = () => {
    const targetNumber = Math.floor(Math.random() * 10);
    const targetColor = getNumberColorName(targetNumber);
    const targetSize = targetNumber >= 5 ? 'Big' : 'Small';
    const drawId = activeDrawNum.toString();

    // Increment Draw #
    setActiveDrawNum(prev => prev + 1);

    const newDraw: WinGoDraw = {
      id: drawId,
      winningNumber: targetNumber,
      color: targetColor,
      size: targetSize,
      timestamp: new Date().toISOString()
    };

    setDrawnResult(newDraw);
    setDrawHistory(prev => [newDraw, ...prev.slice(0, 15)]);

    // Check if player has placed bet on this round
    if (activeBetPlaced && activeBetPlaced.drawId === drawId) {
      let isWin = false;
      let payoutRate = 0;
      const type = activeBetPlaced.betType;

      // Color rules
      if (type === 'Green' && (targetColor === 'green' || targetColor === 'green-purple')) {
        isWin = true;
        payoutRate = targetColor === 'green-purple' ? 1.47 : 1.96;
      } else if (type === 'Red' && (targetColor === 'red' || targetColor === 'red-purple')) {
        isWin = true;
        payoutRate = targetColor === 'red-purple' ? 1.47 : 1.96;
      } else if (type === 'Purple' && (targetColor === 'purple' || targetColor === 'red-purple' || targetColor === 'green-purple')) {
        isWin = true;
        payoutRate = 4.5;
      } 
      // Size rules
      else if (type === 'Big' && targetSize === 'Big') {
        isWin = true;
        payoutRate = 1.96;
      } else if (type === 'Small' && targetSize === 'Small') {
        isWin = true;
        payoutRate = 1.96;
      }
      // Direct number matches
      else if (type === targetNumber.toString()) {
        isWin = true;
        payoutRate = 9.0; // 9x multiplier
      }

      const totalBet = activeBetPlaced.chipValue * activeBetPlaced.multiplier;

      if (isWin) {
        const winnings = Math.floor(totalBet * payoutRate);
        setCelebrationMessage(`🎉 অভিনন্দন! আপনি ৳${winnings.toLocaleString()} লাভ করেছেন!`);
        playSynthSound(587.33, 0.2); // win fanfare notes
        setTimeout(() => playSynthSound(880, 0.3), 150);

        // Update balance across components
        onUpdateBalance(
          winnings - totalBet, // Net payout
          'lottery',
          totalBet,
          winnings,
          payoutRate,
          `WinGo draw #${drawId} matched! Number: ${targetNumber} Size: ${targetSize}`
        );
      } else {
        setCelebrationMessage(`😞 দুঃখিত! পরবর্তী ড্র-তে আবার চেষ্টা করুন। ড্র নাম্বার: ${targetNumber}`);
        playSynthSound(220, 0.4); // sad note

        onUpdateBalance(
          -totalBet, // Lose stake
          'lottery',
          totalBet,
          0,
          0,
          `WinGo draw #${drawId} lost. Drawn: ${targetNumber}`
        );
      }
      setShowResultModal(true);
    } else {
      // Just visually alert a draw happened
      playSynthSound(440, 0.1);
    }

    // Clear active bet after drawing completes
    setActiveBetPlaced(null);
  };

  const handlePlaceBet = () => {
    if (!selectedBetType) {
      alert('অনুগ্রহ করে একটি রঙ, সংখ্যা বা সাইজ সিলেক্ট করুন!');
      return;
    }
    if (totalBetAmount > user.balance) {
      alert('আপনার ব্যালেন্স অপর্যাপ্ত! অনুগ্রহ করে ডিপোজিট করুন।');
      return;
    }

    // Lock bet
    setActiveBetPlaced({
      betType: selectedBetType.toString(),
      chipValue: selectedChipValue,
      multiplier: betMultiplierCount,
      drawId: activeDrawNum.toString()
    });

    playSynthSound(659.25, 0.1); // place bet confirm tone
    setCelebrationMessage(`🎯 ৳${totalBetAmount} BDT বেট সফলভাবে জমা হয়েছে ড্র #${activeDrawNum} এর জন্য!`);
  };

  return (
    <div className="bg-[#031d14] min-h-screen text-white font-sans max-w-4xl mx-auto rounded-xl overflow-hidden border border-emerald-900/30 shadow-2xl relative" id="wingo-gamelet">
      
      {/* Top Header */}
      <div className="bg-[#021710] px-4 py-3 flex items-center justify-between border-b border-yellow-550/20">
        <button 
          type="button" 
          onClick={onBackToLobby}
          className="flex items-center gap-1.5 text-xs text-yellow-500 hover:text-yellow-405 font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Lobby</span>
        </button>
        <span className="font-display font-black tracking-widest text-[#fcc111]">WinGo 1Min</span>
        <div className="bg-[#042d20] px-2.5 py-1 rounded-full border border-emerald-950 font-mono text-[11px] font-bold text-yellow-500 flex items-center gap-1">
          <Coins className="w-3.5 h-3.5 text-yellow-500 animate-bounce" />
          <span>৳ {user.balance.toFixed(2)}</span>
        </div>
      </div>

      {/* Main Draw Display Card (Live Timer Screen in Screenshot 6) */}
      <div className="bg-gradient-to-b from-[#053b2c] to-[#032219] p-4 m-3 rounded-2xl border border-emerald-950 shadow relative overflow-hidden" id="wingo-clock-box">
        
        {/* Draw particles in back */}
        <div className="absolute right-0 top-0 opacity-10 pointer-events-none text-6xl">🎰</div>

        <div className="flex justify-between items-center">
          <div>
            <div className="flex items-center gap-1.5 text-gray-400">
              <span className="w-2.5 h-2.5 rounded-full bg-[#10b981] animate-pulse" />
              <span className="text-[10px] uppercase font-bold tracking-wider font-mono">Draw Round Number:</span>
            </div>
            <span className="text-xl font-mono font-black text-white mt-1 block">#Draw {activeDrawNum}</span>
          </div>

          <div className="text-right">
            <span className="text-[10px] text-gray-400 uppercase tracking-widest block font-bold">Time Remaining / সময়</span>
            <div className="flex gap-1.5 mt-2 justify-end" id="timer-blocks">
              <span className="bg-[#021710] border border-yellow-500/20 px-2 py-1 rounded-md text-sm font-mono font-black text-yellow-550">0</span>
              <span className="bg-[#021710] border border-yellow-500/20 px-2 py-1 rounded-md text-sm font-mono font-black text-yellow-550">0</span>
              <span className="text-yellow-550 font-black text-sm self-center">:</span>
              <span className="bg-[#021710] border border-yellow-550/40 px-2 py-1 rounded-md text-sm font-mono font-black text-[#ff033e] animate-pulse">
                {Math.floor(secondsLeft / 10)}
              </span>
              <span className="bg-[#021710] border border-yellow-550/40 px-2 py-1 rounded-md text-sm font-mono font-black text-[#ff033e] animate-pulse">
                {secondsLeft % 10}
              </span>
            </div>
          </div>
        </div>

        {activeBetPlaced && (
          <div className="mt-3.5 bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-2.5 text-xs text-yellow-450 flex justify-between items-center animate-pulse">
            <div>
              🟢 <b>বেট একটিভ আছে:</b> {activeBetPlaced.betType} (৳{totalBetAmount})
            </div>
            <span className="font-mono font-bold text-[10px] bg-yellow-500 text-black px-2 py-0.5 rounded-full">LOCKED</span>
          </div>
        )}
      </div>

      {/* 3 Color banner buttons (Green, Purple, Red as in Screenshot 6) */}
      <div className="px-3 space-y-3">
        <div className="grid grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => { setSelectedBetType('Green'); playSynthSound(493.88, 0.1); }}
            className={`py-3 rounded-xl font-black text-xs uppercase tracking-widest shadow-lg transform active:scale-95 transition-all text-center ${
              selectedBetType === 'Green' 
                ? 'bg-[#10b981] text-white ring-4 ring-yellow-500 scale-102' 
                : 'bg-[#10b981]/80 hover:bg-[#10b981] text-white'
            }`}
          >
            <span>Green</span>
            <span className="block text-[8px] opacity-75 mt-0.5">1.96 Payout</span>
          </button>

          <button
            type="button"
            onClick={() => { setSelectedBetType('Purple'); playSynthSound(523.25, 0.1); }}
            className={`py-3 rounded-xl font-black text-xs uppercase tracking-widest shadow-lg transform active:scale-95 transition-all text-center ${
              selectedBetType === 'Purple' 
                ? 'bg-[#a855f7] text-white ring-4 ring-yellow-500 scale-102' 
                : 'bg-[#a855f7]/80 hover:bg-[#a855f7] text-white'
            }`}
          >
            <span>Purple</span>
            <span className="block text-[8px] opacity-75 mt-0.5">4.5 Payout</span>
          </button>

          <button
            type="button"
            onClick={() => { setSelectedBetType('Red'); playSynthSound(587.33, 0.1); }}
            className={`py-3 rounded-xl font-black text-xs uppercase tracking-widest shadow-lg transform active:scale-95 transition-all text-center ${
              selectedBetType === 'Red' 
                ? 'bg-[#ef4444] text-white ring-4 ring-yellow-500 scale-102' 
                : 'bg-[#ef4444]/80 hover:bg-[#ef4444] text-white'
            }`}
          >
            <span>Red</span>
            <span className="block text-[8px] opacity-75 mt-0.5">1.96 Payout</span>
          </button>
        </div>

        {/* 10 Numbers grid 0 to 9 representing the exact split design */}
        <div className="bg-[#042d20] p-4 rounded-2xl border border-emerald-950/40">
          <span className="text-[10px] text-gray-400 uppercase tracking-widest font-black block mb-3 text-center">সংখ্যা নির্বাচন করুন / Choose Number (9X Payout):</span>
          
          <div className="grid grid-cols-5 gap-3.5">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => {
              const colorClass = getNumberColorClass(num);
              const isSelected = selectedBetType === num.toString();
              return (
                <button
                  type="button"
                  key={num}
                  onClick={() => { setSelectedBetType(num.toString()); playSynthSound(659.25 + num * 20, 0.1); }}
                  className={`w-11 h-11 rounded-full text-white font-mono font-black text-base shadow flex items-center justify-center relative transform active:scale-95 transition-all overflow-hidden ${colorClass} ${
                    isSelected ? 'ring-4 ring-yellow-550 scale-110 drop-shadow-xl' : ''
                  }`}
                >
                  <span>{num}</span>
                  <span className="absolute bottom-1 text-[7px] opacity-70">9x</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Big Small Selectors */}
        <div className="grid grid-cols-2 gap-3 pb-2">
          <button
            type="button"
            onClick={() => { setSelectedBetType('Big'); playSynthSound(698.46, 0.1); }}
            className={`py-3 rounded-xl font-black text-xs uppercase tracking-widest shadow transition-all ${
              selectedBetType === 'Big' 
                ? 'bg-amber-500 text-[#031d14] ring-4 ring-yellow-500' 
                : 'bg-amber-600/40 text-amber-100 hover:bg-amber-600/60'
            }`}
          >
            Big (5 - 9)
          </button>

          <button
            type="button"
            onClick={() => { setSelectedBetType('Small'); playSynthSound(783.99, 0.1); }}
            className={`py-3 rounded-xl font-black text-xs uppercase tracking-widest shadow transition-all ${
              selectedBetType === 'Small' 
                ? 'bg-sky-500 text-[#031d14] ring-4 ring-yellow-500' 
                : 'bg-sky-600/40 text-sky-100 hover:bg-sky-600/60'
            }`}
          >
            Small (0 - 4)
          </button>
        </div>

        {/* Multiplier Chips controls */}
        <div className="bg-[#021710] border border-emerald-950 p-2.5 rounded-xl space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-[10px] text-gray-400 font-bold uppercase">চিপ বাজি সিলেক্ট করুন BDT (Chip Value):</span>
            <span className="font-mono text-xs font-black text-yellow-500">৳ {totalBetAmount} BDT</span>
          </div>

          <div className="flex justify-between items-center gap-1.5" id="wingo-chips">
            {[10, 50, 100, 300, 500].map(amt => (
              <button
                type="button"
                key={amt}
                onClick={() => { setSelectedChipValue(amt); playSynthSound(440, 0.1, 'triangle'); }}
                className={`py-1.5 px-3 rounded-lg font-mono font-bold text-xs transition-all ${
                  selectedChipValue === amt 
                    ? 'bg-yellow-500 text-black font-black scale-102 shadow-md' 
                    : 'bg-[#042d20] border border-emerald-950 text-gray-300 hover:bg-emerald-900/40'
                }`}
              >
                {amt}
              </button>
            ))}
          </div>

          {/* Quantity Multiply count input */}
          <div className="flex items-center justify-between text-xs pt-1.5 border-t border-emerald-950/20">
            <span className="text-gray-400">বেট সংখ্যা গুণক (Multiplier Count):</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setBetMultiplierCount(prev => Math.max(1, prev - 1))}
                className="w-7 h-7 bg-[#042d20] hover:bg-emerald-900/50 rounded font-bold"
              >
                -
              </button>
              <span className="font-mono font-bold px-3 py-1 bg-[#031710] rounded text-yellow-505 min-w-8 text-center">{betMultiplierCount}</span>
              <button
                type="button"
                onClick={() => setBetMultiplierCount(prev => prev + 1)}
                className="w-7 h-7 bg-[#042d20] hover:bg-emerald-900/50 rounded font-bold"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Placing bet / Buy Now layout */}
        <button
          type="button"
          onClick={handlePlaceBet}
          disabled={!!activeBetPlaced}
          className={`w-full font-black py-4 uppercase rounded-xl tracking-wider text-xs transition-transform transform active:scale-98 shadow-2xl flex items-center justify-center gap-2 ${
            activeBetPlaced 
              ? 'bg-gray-600 text-gray-400 cursor-not-allowed' 
              : 'bg-[#ff033e] hover:bg-[#ff1e50] text-[#fff] cursor-pointer'
          }`}
        >
          <span>🎯 {activeBetPlaced ? 'Bet Locked in Blower' : 'Confirm WinGo Bet / বাজি ধরুন'}</span>
        </button>

        {/* WinGo result historical log archives */}
        <div className="bg-[#042d20] p-3.5 rounded-2xl border border-emerald-950/30 text-xs">
          <span className="text-gray-400 font-bold uppercase tracking-wider block mb-2 leading-none flex items-center gap-1">
            <History className="w-3.5 h-3.5 text-yellow-500" />
            পূর্ববর্তী ড্রসমূহ / Draw Records history logs:
          </span>

          <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
            {drawHistory.map((history, i) => {
              const numColorClass = getNumberColorClass(history.winningNumber);
              return (
                <div key={i} className="flex justify-between items-center bg-[#031610] p-2 rounded-xl text-[11px] font-mono border border-emerald-950">
                  <div className="flex items-center gap-1.5">
                    <span className="text-gray-400 text-[10px]">#Draw {history.id}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`w-6 h-6 rounded-full text-white font-bold flex items-center justify-center text-xs shadow ${numColorClass}`}>
                      {history.winningNumber}
                    </span>
                    <span className="text-gray-200 font-semibold">{history.size}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Drawing results celebration popups */}
      <AnimatePresence>
        {showResultModal && drawnResult && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/85 z-55 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-[#021710] border border-yellow-500/20 text-center rounded-2xl p-6 max-w-sm w-full space-y-4"
            >
              <h3 className="font-display font-black text-lg text-yellow-550 flex items-center justify-center gap-2">
                <Sparkles className="w-5 h-5 text-yellow-500 animate-spin" />
                DRAW RESULT #Wingo
              </h3>

              <div className="py-2 flex flex-col items-center justify-center">
                <span className="text-xs text-gray-400 block uppercase font-mono mb-1.5">Winning Number / জয়ী সংখ্যা:</span>
                <span className={`w-14 h-14 rounded-full text-white font-mono font-black text-3xl shadow flex items-center justify-center ${getNumberColorClass(drawnResult.winningNumber)}`}>
                  {drawnResult.winningNumber}
                </span>
                <div className="flex gap-2.5 mt-3">
                  <span className="bg-emerald-950/50 px-2.5 py-0.5 rounded text-teal-400 text-[10px] font-bold uppercase font-mono">Size: {drawnResult.size}</span>
                  <span className="bg-emerald-950/50 px-2.5 py-0.5 rounded text-teal-400 text-[10px] font-bold uppercase font-mono">Color: {getNumberColorName(drawnResult.winningNumber).toUpperCase()}</span>
                </div>
              </div>

              <div className="bg-[#042d20] p-3 rounded-lg border border-emerald-950 text-xs text-gray-200 leading-relaxed font-semibold">
                {celebrationMessage}
              </div>

              <button
                type="button"
                onClick={() => setShowResultModal(false)}
                className="w-full bg-[#fcc111] hover:bg-yellow-400 text-black font-extrabold py-2 rounded-xl text-xs uppercase"
              >
                Close / ড্র বন্ধ করুন
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
