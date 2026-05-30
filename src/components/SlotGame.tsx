import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Coins, Sparkles, Trophy, HelpCircle, History, AlertTriangle, Play, Zap } from 'lucide-react';
import { UserProfile, GameHistoryEntry } from '../types';

interface SlotGameProps {
  user: UserProfile;
  onUpdateBalance: (amount: number, gameType: 'crash' | 'slots' | 'lottery', betAmount: number, payout: number, multiplier: number, details: string) => void;
  gameHistory: GameHistoryEntry[];
  isMuted?: boolean;
  theme?: 'super_ace' | 'wild_bounty' | 'reel_royale';
}

interface SlotSymbol {
  id: string;
  char: string;
  color: string;
  name: string;
  multiplier3x: number; // 3 matches ratio
  multiplier2x: number; // 2 matches ratio
}

const SUPER_ACE_SYMBOLS: SlotSymbol[] = [
  { id: 'ace', char: '🂱', color: 'text-red-500', name: 'Golden Ace', multiplier3x: 50, multiplier2x: 6 },
  { id: 'king', char: '👑', color: 'text-yellow-400', name: 'Royal King', multiplier3x: 30, multiplier2x: 4 },
  { id: 'joker', char: '🃏', color: 'text-purple-500', name: 'Wild Joker', multiplier3x: 20, multiplier2x: 3 },
  { id: 'spade', char: '♠', color: 'text-zinc-300', name: 'Spade Ace', multiplier3x: 10, multiplier2x: 2 },
  { id: 'heart', char: '♥', color: 'text-rose-500', name: 'Heart Queen', multiplier3x: 8, multiplier2x: 1.5 },
  { id: 'club', char: '♣', color: 'text-emerald-400', name: 'Club Jack', multiplier3x: 5, multiplier2x: 1 },
  { id: 'coin', char: '🪙', color: 'text-yellow-400', name: 'Gold Coin', multiplier3x: 3, multiplier2x: 0.5 },
];

const WILD_BOUNTY_SYMBOLS: SlotSymbol[] = [
  { id: 'cowboy_hat', char: '🤠', color: 'text-amber-500', name: 'Sheriff Hat', multiplier3x: 60, multiplier2x: 8 },
  { id: 'pistol', char: '🔫', color: 'text-gray-400', name: 'Colt Pistol', multiplier3x: 35, multiplier2x: 5 },
  { id: 'gold_bag', char: '💰', color: 'text-yellow-400', name: 'Gold Sack', multiplier3x: 25, multiplier2x: 3 },
  { id: 'badge', char: '⭐', color: 'text-yellow-300', name: 'Sheriff Star', multiplier3x: 12, multiplier2x: 2 },
  { id: 'whiskey', char: '🥃', color: 'text-amber-600', name: 'Bourbon Drink', multiplier3x: 8, multiplier2x: 1.2 },
  { id: 'wanted', char: '📜', color: 'text-yellow-500', name: 'Wanted Poster', multiplier3x: 5, multiplier2x: 0.8 },
];

const REEL_ROYALE_SYMBOLS: SlotSymbol[] = [
  { id: 'mask', char: '👺', color: 'text-rose-500', name: 'Lucha Mask', multiplier3x: 80, multiplier2x: 10 },
  { id: 'belt', char: '🏆', color: 'text-yellow-500', name: 'Championship Belt', multiplier3x: 40, multiplier2x: 6 },
  { id: 'gloves', char: '🥊', color: 'text-rose-600', name: 'Boxing Gloves', multiplier3x: 20, multiplier2x: 3 },
  { id: 'ring', char: '🏟️', color: 'text-blue-400', name: 'Wrestle Ring', multiplier3x: 10, multiplier2x: 1.5 },
  { id: 'bell', char: '🔔', color: 'text-amber-400', name: 'Round Bell', multiplier3x: 6, multiplier2x: 1 },
  { id: 'tickets', char: '🎟️', color: 'text-indigo-400', name: 'VIP Ticket', multiplier3x: 4, multiplier2x: 0.5 },
];

const getSymbols = (theme?: 'super_ace' | 'wild_bounty' | 'reel_royale') => {
  if (theme === 'wild_bounty') return WILD_BOUNTY_SYMBOLS;
  if (theme === 'reel_royale') return REEL_ROYALE_SYMBOLS;
  return SUPER_ACE_SYMBOLS;
};

export default function SlotGame({ user, onUpdateBalance, gameHistory, isMuted, theme }: SlotGameProps) {
  const symbolsList = getSymbols(theme);
  const [betAmount, setBetAmount] = useState<number>(50);
  const [spinning, setSpinning] = useState<boolean>(false);
  const [reels, setReels] = useState<number[]>([4, 4, 4]); // Initial indexes: Cherries
  const [outcomeMessage, setOutcomeMessage] = useState<{ text: string; win: boolean } | null>(null);
  const [payoutAmount, setPayoutAmount] = useState<number>(0);
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Audio nodes and synthesis reference
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Filter history for target game
  const slotHistory = gameHistory.filter(h => h.game === 'slots');

  // Play synthesized arcade bleeps
  const playSynthesizedSound = (type: 'spin' | 'stop' | 'win' | 'jackpot' | 'lose') => {
    try {
      if (isMuted || localStorage.getItem('cv666_sound_muted') === 'true') {
        return; // Respect mute setting
      }
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'spin') {
        // Sliding pitch down
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      } else if (type === 'stop') {
        // High quick click
        osc.frequency.setValueAtTime(600, ctx.currentTime);
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.08);
        osc.start();
        osc.stop(ctx.currentTime + 0.08);
      } else if (type === 'win') {
        // Major chord arpeggio
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        notes.forEach((freq, idx) => {
          const itemOsc = ctx.createOscillator();
          const itemGain = ctx.createGain();
          itemOsc.connect(itemGain);
          itemGain.connect(ctx.destination);
          
          itemOsc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.08);
          itemGain.gain.setValueAtTime(0.07, ctx.currentTime + idx * 0.08);
          itemGain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + idx * 0.08 + 0.15);
          itemOsc.start(ctx.currentTime + idx * 0.08);
          itemOsc.stop(ctx.currentTime + idx * 0.08 + 0.25);
        });
      } else if (type === 'jackpot') {
        // Ultra energetic alarm sirens
        const times = 10;
        for (let idx = 0; idx < times; idx++) {
          const itemOsc = ctx.createOscillator();
          const itemGain = ctx.createGain();
          itemOsc.connect(itemGain);
          itemGain.connect(ctx.destination);
          
          const freq = idx % 2 === 0 ? 880 : 1320;
          itemOsc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.1);
          itemGain.gain.setValueAtTime(0.09, ctx.currentTime + idx * 0.1);
          itemGain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + idx * 0.1 + 0.12);
          itemOsc.start(ctx.currentTime + idx * 0.1);
          itemOsc.stop(ctx.currentTime + idx * 0.1 + 0.15);
        }
      } else if (type === 'lose') {
        // Somber flat buzzer
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(120, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(80, ctx.currentTime + 0.4);
        gain.gain.setValueAtTime(0.06, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.4);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
      }
    } catch (e) {
      // Audio context issue or browser blocking - ignore gracefully
    }
  };

  const handleHalfBet = () => setBetAmount(prev => Math.max(5, Math.floor(prev / 2)));
  const handleDoubleBet = () => setBetAmount(prev => Math.min(user.balance, prev * 2));
  const handleMaxBet = () => setBetAmount(Math.floor(user.balance));

  const triggerSpin = () => {
    setErrorMessage('');
    if (spinning) return;
    if (betAmount <= 0) {
      setErrorMessage('Bet amount must be greater than 0');
      return;
    }
    if (betAmount > user.balance) {
      setErrorMessage('Insufficient balance!');
      return;
    }

    setSpinning(true);
    setOutcomeMessage(null);
    setPayoutAmount(0);

    // Play initial spin audio beep
    playSynthesizedSound('spin');

    // Run active cycling intervals to display spinning visual reels
    let spinCycles = 0;
    const maxCycles = 25;
    
    const spinInterval = setInterval(() => {
      setReels(() => [
        Math.floor(Math.random() * symbolsList.length),
        Math.floor(Math.random() * symbolsList.length),
        Math.floor(Math.random() * symbolsList.length),
      ]);
      
      spinCycles++;
      // occasional stop click sound
      if (spinCycles % 4 === 0) {
        playSynthesizedSound('stop');
      }

      if (spinCycles >= maxCycles) {
        clearInterval(spinInterval);
        resolveSlotsOutcome();
      }
    }, 80);
  };

  // Resolve match multipliers
  const resolveSlotsOutcome = () => {
    // Generate final random stops
    const finalReels = [
      Math.floor(Math.random() * symbolsList.length),
      Math.floor(Math.random() * symbolsList.length),
      Math.floor(Math.random() * symbolsList.length),
    ];

    setReels(finalReels);

    const matchSymbol0 = symbolsList[finalReels[0]];
    const matchSymbol1 = symbolsList[finalReels[1]];
    const matchSymbol2 = symbolsList[finalReels[2]];

    let payoutPower = 0;
    let detailsString = '';

    // Standard checking
    if (finalReels[0] === finalReels[1] && finalReels[1] === finalReels[2]) {
      // Jackpot match of all 3!
      payoutPower = matchSymbol0.multiplier3x;
      detailsString = `Triple Match: 3x ${matchSymbol0.char} (${matchSymbol0.name})!`;
    } else if (finalReels[0] === finalReels[1] || finalReels[1] === finalReels[2] || finalReels[0] === finalReels[2]) {
      // Double Match of 2 symbols!
      // Identify the repeat symbol
      let repeating = matchSymbol1;
      if (finalReels[0] === finalReels[2]) {
        repeating = matchSymbol0;
      }
      payoutPower = repeating.multiplier2x;
      detailsString = `Double Match: 2x ${repeating.char} (${repeating.name})`;
    } else {
      // No standard match, check single of the minimum/scatter bonus symbol
      const lastSymbolId = symbolsList[symbolsList.length - 1].id;
      const lastSymbolCount = finalReels.filter(idx => symbolsList[idx].id === lastSymbolId).length;
      if (lastSymbolCount === 1) {
        payoutPower = 0.5;
        detailsString = `Single ${symbolsList[symbolsList.length - 1].char} rebate`;
      } else {
        payoutPower = 0;
        detailsString = `No winning payline combinations.`;
      }
    }

    const calculatedWinTotal = Math.floor(betAmount * payoutPower);
    const balanceChange = calculatedWinTotal - betAmount;

    setPayoutAmount(calculatedWinTotal);
    setSpinning(false);

    if (calculatedWinTotal > 0) {
      const isJackpot = payoutPower >= 15;
      setOutcomeMessage({
        text: isJackpot ? `🔥 JACKPOT WIN! ৳ ${calculatedWinTotal.toLocaleString()}` : `🎉 WIN! ৳ ${calculatedWinTotal.toLocaleString()}`,
        win: true,
      });
      playSynthesizedSound(isJackpot ? 'jackpot' : 'win');
    } else {
      setOutcomeMessage({
        text: `Lost ৳ ${betAmount.toLocaleString()}... Try again!`,
        win: false,
      });
      playSynthesizedSound('lose');
    }

    // Call update function inside the parent state
    onUpdateBalance(
      balanceChange,
      'slots',
      betAmount,
      calculatedWinTotal,
      payoutPower,
      detailsString
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 animate-fade-in" id="slots-game-section">
      {/* Odds and Rules Board Panel - High Density */}
      <div className="bg-cyber-card border border-white/5 rounded-lg p-3" id="slots-payout-table">
        <h3 className="font-display font-bold text-xs text-white uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <Trophy className="text-gold-400 w-3.5 h-3.5" />
          Payout Matrix
        </h3>
        
        <p className="text-[10px] text-charcoal-405 mb-2.5 leading-normal">
          Center alignment payline combinations. Winning multipliers adjust with your selected bet size.
        </p>

        <div className="space-y-1.5 text-[10px]">
          <div className="grid grid-cols-4 font-bold text-charcoal-400 border-b border-white/5 pb-1 uppercase text-[8px] tracking-wider">
            <span>S_ID</span>
            <span>Label</span>
            <span className="text-center">3x Match</span>
            <span className="text-right">2x Match</span>
          </div>

          {symbolsList.map((s, idx) => (
            <div key={idx} className="grid grid-cols-4 items-center text-charcoal-205 py-0.5 border-b border-white/5">
              <span className="text-sm">{s.char}</span>
              <span className="font-medium text-charcoal-350">{s.name}</span>
              <span className="text-center font-mono font-bold text-gold-400">{s.multiplier3x}x</span>
              <span className="text-right font-mono text-charcoal-400">{s.multiplier2x}x</span>
            </div>
          ))}
          
          <div className="pt-1.5 text-[9px] text-charcoal-405 italic leading-tight">
            * Note: A lone {symbolsList[symbolsList.length - 1].char} on centerline rewards <span className="text-gold-400 font-mono font-semibold">0.5x</span> edge buffer.
          </div>
        </div>
      </div>

      {/* Slots Machine Display Viewer - High Density */}
      <div className="lg:col-span-2 space-y-3 flex flex-col justify-between">
        {/* Slot Machine Chassis Cabin */}
        <div className="bg-cyber-card border border-white/5 rounded-lg p-3 pb-4 flex flex-col items-center justify-between relative overflow-hidden" id="slots-machine-box">
          {/* Machine Ambient Light Banner */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-yellow-500 via-amber-500 to-yellow-600 animate-pulse" />

          {/* Machine Header Marquee */}
          <div className="text-center mb-3">
            <span className="text-[8px] text-gold-550 font-mono tracking-[0.3em] font-extrabold uppercase">
              {theme === 'wild_bounty' ? 'PG SOFT PARTNER' : theme === 'reel_royale' ? 'PG ROYALE RING' : 'JILI BRAND SLOTS'}
            </span>
            <h2 className="font-display font-bold text-sm text-white tracking-widest flex items-center justify-center gap-1">
              {theme === 'wild_bounty' ? '🤠 WILD BOUNTY 🤠' : theme === 'reel_royale' ? '🥊 REEL ROYALE SHOWDOWN 🥊' : '👑 SUPER ACE SLOTS 👑'}
            </h2>
          </div>

          {/* Three Reels Display Box */}
          <div className="w-full max-w-[360px] bg-cyber-bg border-2 border-gold-600/60 rounded-xl p-2.5 flex items-center justify-between gap-1.5 shadow-inner relative" id="slots-three-reels">
            {/* Center target payline red arrow */}
            <div className="absolute left-0 right-0 h-0.5 bg-red-600/40 shadow-[0_0_6px_rgba(239,68,68,0.5)] pointer-events-none z-10" />

            {reels.map((symbolIdx, idx) => {
              // Ensure we clamp the symbol index correctly so that changed symbol counts never crash the UI
              const clampedSymbolIdx = symbolIdx % symbolsList.length;
              return (
                <div
                  key={idx}
                  className="w-1/3 h-20 bg-cyber-bg border border-white/10 rounded flex items-center justify-center relative overflow-hidden shadow font-sans font-black text-2xl"
                >
                  <motion.div
                    key={clampedSymbolIdx + '-' + idx}
                    initial={spinning ? { y: -30, opacity: 0 } : { y: 0, opacity: 1 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 350, damping: 22 }}
                    className="select-none font-sans"
                  >
                    {symbolsList[clampedSymbolIdx].char}
                  </motion.div>
                  
                  {/* Reel Column index indicators */}
                  <div className="absolute bottom-0.5 right-1 text-[8px] font-mono text-charcoal-450 select-none">
                    RL{idx+1}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Interactive bet details & outcome text wrapper */}
          <div className="w-full mt-3 h-8 flex items-center justify-center text-center">
            <AnimatePresence mode="wait">
              {spinning ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-1 text-gold-400 font-mono text-xs animate-pulse"
                >
                  <Zap className="w-3.5 h-3.5 fill-gold-400 text-gold-400" />
                  Ramping Reels Spinning...
                </motion.div>
              ) : outcomeMessage ? (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`text-xs font-bold px-3 py-1 rounded border font-mono ${
                    outcomeMessage.win
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 glow-green'
                      : 'bg-red-500/10 text-red-500 border-red-500/20'
                  }`}
                >
                  {outcomeMessage.text}
                </motion.div>
              ) : (
                <div className="text-[10px] text-charcoal-455 max-w-[280px]">
                  Adjust your stakes and spin the lever! Credits settled instantly.
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* Footer controls inside machine enclosure */}
          <div className="w-full border-t border-white/5 mt-3 pt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 items-center">
            {/* Bet Input adjustment controls */}
            <div className="flex items-center gap-1.5">
              <div className="relative flex-grow">
                <input
                  type="number"
                  disabled={spinning}
                  value={betAmount || ''}
                  onChange={e => setBetAmount(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full bg-cyber-bg border border-white/5 rounded pl-4 pr-8 py-1 text-white font-mono text-xs focus:outline-none focus:border-gold-500"
                />
                <span className="absolute left-1.5 top-1.5 text-[10px] font-mono text-charcoal-500">৳</span>
                <span className="absolute right-1.5 top-1.5 text-[8px] font-mono text-charcoal-500">BDT</span>
              </div>
              <div className="flex gap-0.5">
                <button
                  type="button"
                  disabled={spinning}
                  onClick={handleHalfBet}
                  className="bg-cyber-bg border border-white/5 hover:bg-white/5 text-[9px] px-1.5 py-1.5 rounded font-mono text-charcoal-350 cursor-pointer"
                >
                  1/2
                </button>
                <button
                  type="button"
                  disabled={spinning}
                  onClick={handleDoubleBet}
                  className="bg-cyber-bg border border-white/5 hover:bg-white/5 text-[9px] px-1.5 py-1.5 rounded font-mono text-charcoal-350 cursor-pointer"
                >
                  2X
                </button>
                <button
                  type="button"
                  disabled={spinning}
                  onClick={handleMaxBet}
                  className="bg-cyber-bg border border-white/5 hover:bg-white/5 text-[9px] px-1.5 py-1.5 rounded font-mono text-charcoal-350 cursor-pointer"
                >
                  MAX
                </button>
              </div>
            </div>

            {/* Spin confirmation CTA */}
            <button
              type="button"
              onClick={triggerSpin}
              disabled={spinning}
              className="w-full bg-gold-400 hover:bg-gold-300 disabled:bg-cyber-bg disabled:text-charcoal-500 text-charcoal-950 font-black py-1.5 px-3 rounded text-[11px] tracking-wide flex items-center justify-center gap-1 cursor-pointer"
              id="slots-spin-lever-btn"
            >
              <Coins className="w-3.5 h-3.5 fill-charcoal-950 text-charcoal-950" />
              YANK LEVER & SPIN
            </button>
          </div>

          {errorMessage && (
            <div className="absolute bottom-0.5 bg-red-950 border border-red-900 text-red-400 text-[10px] px-2 py-0.5 rounded shadow">
              {errorMessage}
            </div>
          )}
        </div>

        {/* Dynamic Spins Private Logs */}
        <div id="slots-personal-logs" className="mt-1">
          <div className="flex justify-between items-center mb-1">
            <span className="text-[9px] font-bold text-charcoal-405 uppercase tracking-wider font-mono flex items-center gap-1">
              <History className="w-3 h-3" />
              Spin ledger records
            </span>
          </div>

          {slotHistory.length === 0 ? (
            <div className="text-center py-2.5 text-[10px] text-charcoal-500 bg-cyber-bg rounded border border-white/5 font-mono">
              Ready to catalog machine outputs. Pull the trigger to run.
            </div>
          ) : (
            <div className="overflow-x-auto max-h-[100px] border border-white/5 rounded bg-cyber-bg">
              <table className="w-full text-left text-[10px] font-mono">
                <thead className="bg-[#14161B] text-charcoal-405 text-[8px] font-bold uppercase tracking-wider sticky top-0">
                  <tr>
                    <th className="py-1 px-2.5">TIMESTAMP</th>
                    <th className="py-1 px-2.5">STAKE</th>
                    <th className="py-1 px-2.5">SPIN EVENT</th>
                    <th className="py-1 px-2.5 text-right">RETURN</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-charcoal-200">
                  {slotHistory.slice(0, 15).map((entry, idx) => (
                    <tr key={idx} className="hover:bg-white/5 transition-colors">
                      <td className="py-1 px-2.5 text-charcoal-400">
                        {new Date(entry.timestamp).toLocaleTimeString()}
                      </td>
                      <td className="py-1 px-2.5">৳{entry.betAmount.toLocaleString()}</td>
                      <td className="py-1 px-2.5 font-sans truncate max-w-[120px]">{entry.details}</td>
                      <td className="py-1 px-2.5 text-right font-bold">
                        <span className={entry.outcome === 'win' ? 'text-emerald-400' : 'text-charcoal-405'}>
                          ৳{entry.payout.toLocaleString()}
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
