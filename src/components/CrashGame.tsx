import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  History, 
  HelpCircle, 
  Coins, 
  Plus, 
  Minus,
  Sparkles, 
  ShieldAlert, 
  Play,
  Volume2
} from 'lucide-react';
import { UserProfile, GameHistoryEntry } from '../types';

interface CrashGameProps {
  user: UserProfile;
  onUpdateBalance: (amount: number, gameType: 'crash' | 'slots' | 'lottery', betAmount: number, payout: number, multiplier: number, details: string) => void;
  gameHistory: GameHistoryEntry[];
  onBackToLobby?: () => void;
  isMuted?: boolean;
  theme?: 'aviator' | 'cricket';
}

interface BetPanelState {
  betAmount: number;
  gameState: 'idle' | 'countdown' | 'running' | 'crashed' | 'cashed_out';
  userHasBet: boolean;
  cashedOutAt: number | null;
}

export default function CrashGame({ user, onUpdateBalance, gameHistory, onBackToLobby, isMuted, theme = 'aviator' }: CrashGameProps) {
  // Multiplayer live stream states
  const [liveMultiplier, setLiveMultiplier] = useState<number>(1.00);
  const [globalGameState, setGlobalGameState] = useState<'idle' | 'countdown' | 'running' | 'crashed'>('idle');
  const [countdownTicks, setCountdownTicks] = useState<number>(5);
  
  // Next round queued bet states
  const [leftQueued, setLeftQueued] = useState<boolean>(false);
  const [rightQueued, setRightQueued] = useState<boolean>(false);

  // Custom double panels (Screenshot 7 allows DUAL BETS side-by-side or stacked!)
  const [panelLeft, setPanelLeft] = useState<BetPanelState>({
    betAmount: 100,
    gameState: 'idle',
    userHasBet: false,
    cashedOutAt: null
  });

  const [panelRight, setPanelRight] = useState<BetPanelState>({
    betAmount: 200,
    gameState: 'idle',
    userHasBet: false,
    cashedOutAt: null
  });

  const [pastFlys, setPastFlys] = useState<number[]>([4.65, 1.22, 2.33, 1.08, 15.09, 1.27, 1.23, 131.42, 1.00, 3.12]);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const animFrameRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const startTimeRef = useRef<number>(0);
  const targetCrashRef = useRef<number>(1.00);

  const audioCtxRef = useRef<AudioContext | null>(null);

  // Play sound synth
  const playSynthSound = (freq: number, duration: number, waveform: OscillatorType = 'sine') => {
    try {
      if (isMuted || localStorage.getItem('cv666_sound_muted') === 'true') {
        return; // Respect sound mute
      }
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = waveform;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (_) {}
  };

  // Launch manually when idle
  const handleInitiateFly = () => {
    setGlobalGameState('countdown');
    setCountdownTicks(5);
  };

  // Math engine
  const calcCrashPoint = () => {
    const rd = Math.random();
    if (rd < 0.05) return 1.00; // instant crash 5% of the time (aviator realism)
    const rawMultiplier = 1.01 + 0.99 * (1 / Math.pow(Math.random(), 1.15) - 1);
    return Math.min(100, parseFloat(rawMultiplier.toFixed(2)));
  };

  // Run the flight ticker using standard requestAnimationFrame
  const runFlightVisualizer = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = canvas.width = canvas.parentElement?.clientWidth || 550;
    let height = canvas.height = 250;

    const draw = () => {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, width, height);

      const elapsed = (Date.now() - startTimeRef.current) / 1000;
      // Exponential flight mathematical simulation
      const currentVal = 1.00 + Math.pow(elapsed * 0.9, 1.4) / 4;
      const displayedVal = parseFloat(currentVal.toFixed(2));

      // Coordinate paths of airplane
      const progress = Math.min(1, elapsed / 18);
      const startX = 40;
      const startY = height - 40;
      const endX = width - 70;
      const endY = 40;

      const planeX = startX + (endX - startX) * progress;
      const planeY = startY - (startY - endY) * Math.pow(progress, 2);

      // Scrollable helper lines
      ctx.strokeStyle = theme === 'cricket' ? 'rgba(234, 179, 8, 0.04)' : 'rgba(239, 68, 68, 0.04)';
      ctx.lineWidth = 1;
      const offset = (elapsed * 60) % 30;
      for (let x = offset; x < width; x += 30) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = height - offset; y > 0; y -= 30) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Draw solid curve line (Screenshot 7 style)
      ctx.beginPath();
      ctx.strokeStyle = theme === 'cricket' ? '#facc15' : '#ef4444';
      ctx.lineWidth = 4.5;
      ctx.shadowColor = theme === 'cricket' ? 'rgba(250, 204, 21, 0.45)' : 'rgba(239, 68, 68, 0.45)';
      ctx.shadowBlur = 15;
      ctx.moveTo(startX, startY);

      for (let i = 0; i <= progress * 100; i++) {
        const p = i / 100;
        const cx = startX + (endX - startX) * p;
        const cy = startY - (startY - endY) * Math.pow(p, 2);
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
      ctx.shadowBlur = 0; // reset

      // Draw transparent background filling under curve
      ctx.fillStyle = theme === 'cricket' ? 'rgba(250, 204, 21, 0.06)' : 'rgba(239, 68, 68, 0.08)';
      ctx.lineTo(planeX, startY);
      ctx.lineTo(startX, startY);
      ctx.closePath();
      ctx.fill();

      // Draw Flying Icon
      ctx.save();
      ctx.translate(planeX, planeY);
      ctx.rotate(-Math.atan2(startY - endY, endX - startX) * progress * 1.5);
      
      if (theme === 'cricket') {
        // Draw customized spinning glowing yellow cricket ball
        ctx.shadowColor = 'rgba(250, 204, 21, 0.8)';
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(0, 0, 11, 0, Math.PI * 2);
        ctx.fill();

        // White Seam stitches of the spinning cricket ball
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 11, -Math.PI / 4, Math.PI / 4);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 11, Math.PI * 0.75, Math.PI * 1.25);
        ctx.stroke();

        ctx.strokeStyle = '#713f12';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-11, 0);
        ctx.lineTo(11, 0);
        ctx.stroke();
      } else {
        // Aeroplane SVG drawing path
        ctx.fillStyle = '#ef4444';
        ctx.shadowColor = 'rgba(239, 68, 68, 0.8)';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(18, 0);       // nose
        ctx.lineTo(-5, -6);      // left body
        ctx.lineTo(-8, -16);     // left wing
        ctx.lineTo(-4, -6);      // joint
        ctx.lineTo(-14, -2);     // rear left stabilizer
        ctx.lineTo(-12, 0);      // booster
        ctx.lineTo(-14, 2);      // rear right stabilizer
        ctx.lineTo(-4, 6);       // stabilizer joint
        ctx.lineTo(-8, 16);      // right wing
        ctx.lineTo(-5, 6);       // wing joint
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 3. Trigger Crash check
      if (displayedVal >= targetCrashRef.current) {
        // Plane crashes/fails
        setLiveMultiplier(targetCrashRef.current);
        setGlobalGameState('crashed');
        setPastFlys(prev => [targetCrashRef.current, ...prev.slice(0, 9)]);

        // Resolve bets in loss
        resolvePanelStakesAtCrash();

        playSynthSound(150, 0.5, 'sawtooth'); // crash sound explosion
        cancelAnimationFrame(animFrameRef.current!);
        return;
      }

      setLiveMultiplier(displayedVal);
      animFrameRef.current = requestAnimationFrame(draw);
    };

    draw();
  };

  // Resolve active bets as loss when crashed & automatically start next round loop
  const resolvePanelStakesAtCrash = () => {
    setPanelLeft(prev => {
      if (prev.userHasBet && !prev.cashedOutAt) {
        onUpdateBalance(-prev.betAmount, 'crash', prev.betAmount, 0, targetCrashRef.current, `Aviator Crashed at ${targetCrashRef.current}x`);
      }
      return { ...prev, userHasBet: false, cashedOutAt: null };
    });

    setPanelRight(prev => {
      if (prev.userHasBet && !prev.cashedOutAt) {
        onUpdateBalance(-prev.betAmount, 'crash', prev.betAmount, 0, targetCrashRef.current, `Aviator Crashed at ${targetCrashRef.current}x`);
      }
      return { ...prev, userHasBet: false, cashedOutAt: null };
    });

    // Schedule next game loop automatically after 4 seconds (continuous background lobby)
    setTimeout(() => {
      setGlobalGameState('countdown');
      setCountdownTicks(5);
    }, 4000);
  };

  // Trigger continuous automation immediately on load
  useEffect(() => {
    if (globalGameState === 'idle') {
      setGlobalGameState('countdown');
      setCountdownTicks(5);
    }
  }, []);

  // auto migration of queued bets to active bets at countdown 5
  useEffect(() => {
    if (globalGameState === 'countdown' && countdownTicks === 5) {
      setErrorMessage('');
      
      // Left Panel
      setPanelLeft(prev => {
        if (leftQueued) {
          if (prev.betAmount > user.balance) {
            setErrorMessage('ব্যালেন্স অপর্যাপ্ত হওয়ায় বুকিং বাজি বাতিল করা হয়েছে!');
            setLeftQueued(false);
            return { ...prev, userHasBet: false, cashedOutAt: null };
          }
          setLeftQueued(false);
          return { ...prev, userHasBet: true, cashedOutAt: null };
        }
        return { ...prev, userHasBet: false, cashedOutAt: null };
      });

      // Right Panel
      setPanelRight(prev => {
        if (rightQueued) {
          if (prev.betAmount > user.balance) {
            setErrorMessage('ব্যালেন্স অপর্যাপ্ত হওয়ায় বুকিং বাজি বাতিল করা হয়েছে!');
            setRightQueued(false);
            return { ...prev, userHasBet: false, cashedOutAt: null };
          }
          setRightQueued(false);
          return { ...prev, userHasBet: true, cashedOutAt: null };
        }
        return { ...prev, userHasBet: false, cashedOutAt: null };
      });
    }
  }, [globalGameState, countdownTicks]);

  // countdown updates
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (globalGameState === 'countdown') {
      if (countdownTicks > 1) {
        timer = setTimeout(() => {
          setCountdownTicks(prev => prev - 1);
          playSynthSound(440, 0.1);
        }, 1000);
      } else {
        timer = setTimeout(() => {
          // Launch Aviator Engine
          const crashPoint = calcCrashPoint();
          targetCrashRef.current = crashPoint;
          setGlobalGameState('running');
          setLiveMultiplier(1.00);
          startTimeRef.current = Date.now();
          playSynthSound(880, 0.2); // takeoff note
          runFlightVisualizer();
        }, 1000);
      }
    }
    return () => clearTimeout(timer);
  }, [globalGameState, countdownTicks]);

  // Cashout actions left panel
  const handleCashoutLeft = () => {
    if (globalGameState !== 'running' || !panelLeft.userHasBet || panelLeft.cashedOutAt) return;
    
    const payoutMult = liveMultiplier;
    const payoff = Math.floor(panelLeft.betAmount * payoutMult);

    setPanelLeft(prev => ({ ...prev, cashedOutAt: payoutMult }));
    playSynthSound(587.33, 0.1); // cashout confirmation chirps
    setTimeout(() => playSynthSound(880, 0.15), 80);

    onUpdateBalance(
      payoff - panelLeft.betAmount, // Net win amount
      'crash',
      panelLeft.betAmount,
      payoff,
      payoutMult,
      `Cashed out Aviator Bet at ${payoutMult}x`
    );
  };

  // Cashout actions right panel
  const handleCashoutRight = () => {
    if (globalGameState !== 'running' || !panelRight.userHasBet || panelRight.cashedOutAt) return;

    const payoutMult = liveMultiplier;
    const payoff = Math.floor(panelRight.betAmount * payoutMult);

    setPanelRight(prev => ({ ...prev, cashedOutAt: payoutMult }));
    playSynthSound(587.33, 0.1); // cashout confirmation chirps
    setTimeout(() => playSynthSound(880, 0.15), 80);

    onUpdateBalance(
      payoff - panelRight.betAmount, // Net win amount
      'crash',
      panelRight.betAmount,
      payoff,
      payoutMult,
      `Cashed out Aviator Bet at ${payoutMult}x`
    );
  };

  // Clean-up animation loops
  useEffect(() => {
    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, []);

  return (
    <div className="bg-[#031d14] min-h-screen text-white font-sans max-w-4xl mx-auto rounded-xl overflow-hidden border border-emerald-900/30 shadow-2xl relative" id="aviator-gamelet">
      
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
        <span className="font-display font-black tracking-widest text-[#ef4444] uppercase flex items-center gap-1.5 font-mono">
          ✈️ Aviator Arena
        </span>
        <div className="bg-[#042d20] px-2.5 py-1 rounded-full border border-emerald-950 font-mono text-[11px] font-bold text-yellow-500 flex items-center gap-1">
          <Coins className="w-3.5 h-3.5 text-yellow-500 animate-pulse" />
          <span>৳ {user.balance.toFixed(2)}</span>
        </div>
      </div>

      {/* Play area Wrapper */}
      <div className="p-3 space-y-3">
        
        {/* Past Flights Telemetry Log list (Screenshot 7 style header strip) */}
        <div className="bg-[#041a12] p-2 rounded-xl flex items-center gap-1.5 overflow-x-auto border border-emerald-950 scrollbar-none">
          <History className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
          <div className="flex gap-1.5">
            {pastFlys.map((score, idx) => (
              <span 
                key={idx} 
                className={`font-mono text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                  score >= 10.0 
                    ? 'bg-[#a855f7]/10 text-[#a855f7] border-[#a855f7]/30' 
                    : score >= 2.5 
                    ? 'bg-sky-500/10 text-sky-400 border-sky-500/30' 
                    : 'bg-red-500/10 text-red-400 border-red-500/30'
                }`}
              >
                {score.toFixed(2)}x
              </span>
            ))}
          </div>
        </div>

        {/* Dynamic Flight Canvas Plot screen */}
        <div className="bg-black/85 rounded-2xl border-2 border-[#ef4444]/20 relative overflow-hidden h-60 flex items-center justify-center select-none shadow-inner">
          
          {/* Main Visual background canvas rendering plane curve */}
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

          {/* Core Telemetry Text overlaid */}
          <div className="absolute z-10 text-center pointer-events-none">
            <AnimatePresence mode="wait">
              
              {globalGameState === 'idle' && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }} 
                  animate={{ opacity: 1, scale: 1 }} 
                  exit={{ opacity: 0 }}
                  className="space-y-1.5"
                >
                  <span className="text-red-500 font-mono font-black text-xs tracking-widest block uppercase animate-pulse">✈️ PLANE REFUELING</span>
                  <p className="text-[10px] text-gray-400 max-w-sm">
                    নিচের এক বা উভয় প্যানেলে বেট ধরুন এবং উড্ডয়ন শুরু করতে 🚀 <b>LAUNCH</b> বাটনে ক্লিক করুন!
                  </p>
                </motion.div>
              )}

              {globalGameState === 'countdown' && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.8 }} 
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-1"
                >
                  <span className="text-yellow-500 font-mono text-[10px] tracking-wider block uppercase">SEQUENCE BOOTING IN...</span>
                  <span className="text-5xl font-mono font-black text-[#fcc111] leading-none block">{countdownTicks}s</span>
                </motion.div>
              )}

              {globalGameState === 'running' && (
                <motion.div 
                  initial={{ opacity: 0, y: -5 }} 
                  animate={{ opacity: 1, y: 0 }}
                  className="drop-shadow-lg"
                >
                  <span className="text-gray-400 font-mono text-[10px] tracking-widest block uppercase mb-1">LIVE FLIGHT MULTIPLIER:</span>
                  <span className="font-mono font-black text-5xl text-white tracking-tight leading-none block drop-shadow">
                    {liveMultiplier.toFixed(2)}x
                  </span>
                </motion.div>
              )}

              {globalGameState === 'crashed' && (
                <motion.div 
                  initial={{ opacity: 0, scale: 1.15 }} 
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-1 bg-red-950/40 p-3.5 rounded-xl border border-red-500/20"
                >
                  <span className="text-[#ef4444] font-mono text-xs tracking-widest block font-black uppercase">FLEW AWAY!</span>
                  <span className="font-mono font-black text-3xl text-[#ef4444] leading-none block">
                    {liveMultiplier.toFixed(2)}x
                  </span>
                </motion.div>
              )}

            </AnimatePresence>
          </div>

          {/* Trigger Launch flight manually if idle */}
          {globalGameState === 'idle' && (
            <button
              type="button"
              onClick={handleInitiateFly}
              className="absolute bottom-3 bg-[#ef4444] hover:bg-[#ff1e50] text-white font-black py-2 px-6 rounded-full text-xs shadow-lg uppercase tracking-wider select-none transform active:scale-95 transition-all cursor-pointer z-15 flex items-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5 fill-white text-white" />
              <span>Launch / বিমান উড্ডয়ন</span>
            </button>
          )}
        </div>

        {/* Dual betting pannel boards stacked inside columns representing Screenshot 7 layout */}
        {errorMessage && (
          <div className="bg-red-950/20 border border-red-900/40 p-2.5 rounded-xl text-xs text-red-400 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-red-500 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          
          {/* PANEL LEFT */}
          <div className="bg-[#042d20] border border-emerald-900/40 p-3 rounded-2xl space-y-3 shadow relative">
            <div className="flex justify-between items-center text-[10px] font-black uppercase text-gray-400 border-b border-emerald-950 pb-1.5">
              <span>Bet Panel Left / প্রথম বাজি</span>
              {panelLeft.cashedOutAt && (
                <span className="text-[#10b981]">Cashed out: {panelLeft.cashedOutAt.toFixed(2)}x</span>
              )}
            </div>

            {/* Minus/Plus amount values selector */}
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={globalGameState === 'countdown' || globalGameState === 'running'}
                onClick={() => setPanelLeft(prev => ({ ...prev, betAmount: Math.max(10, prev.betAmount - 50) }))}
                className="w-10 h-10 rounded-xl bg-[#021710] hover:bg-emerald-900 text-white font-black flex items-center justify-center shadow"
              >
                <Minus className="w-4 h-4" />
              </button>

              <div className="flex-grow text-center bg-[#021710] py-2 rounded-xl border border-emerald-950">
                <span className="text-[9px] text-gray-500 block">BET BDT</span>
                <span className="font-mono font-black text-sm text-yellow-500">৳ {panelLeft.betAmount}</span>
              </div>

              <button
                type="button"
                disabled={globalGameState === 'countdown' || globalGameState === 'running'}
                onClick={() => setPanelLeft(prev => ({ ...prev, betAmount: prev.betAmount + 50 }))}
                className="w-10 h-10 rounded-xl bg-[#021710] hover:bg-emerald-900 text-white font-black flex items-center justify-center shadow"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Multi selection speed button selectors */}
            <div className="grid grid-cols-4 gap-1.5">
              {[10, 50, 100, 200].map(amt => (
                <button
                  type="button"
                  key={amt}
                  disabled={globalGameState === 'countdown' || globalGameState === 'running'}
                  onClick={() => setPanelLeft(prev => ({ ...prev, betAmount: amt }))}
                  className={`py-1 rounded font-mono text-[10px] font-bold ${
                    panelLeft.betAmount === amt ? 'bg-yellow-500 text-black' : 'bg-[#021710] hover:bg-emerald-950 text-gray-300'
                  }`}
                >
                  ৳{amt}
                </button>
              ))}
            </div>

            {/* Big Green action button */}
            {globalGameState === 'running' && panelLeft.userHasBet ? (
              <button
                type="button"
                onClick={handleCashoutLeft}
                disabled={!!panelLeft.cashedOutAt}
                className={`w-full py-3 rounded-xl font-black uppercase tracking-wider text-xs flex flex-col items-center justify-center shadow-lg transform active:scale-98 transition-all ${
                  panelLeft.cashedOutAt 
                    ? 'bg-emerald-950/60 border border-emerald-500/30 text-[#10b981]' 
                    : 'bg-[#eab308] hover:bg-[#ca8a04] text-[#031d14] animate-pulse cursor-pointer'
                }`}
              >
                {panelLeft.cashedOutAt ? (
                  <>
                    <span>CASHED OUT</span>
                    <span className="text-[10px] font-mono">৳{Math.floor(panelLeft.betAmount * panelLeft.cashedOutAt)} (Took {panelLeft.cashedOutAt.toFixed(2)}x)</span>
                  </>
                ) : (
                  <>
                    <span>⚡ CASH OUT / লাভ তুলে নিন ⚡</span>
                    <span className="text-[10px] font-mono mt-0.5">৳ {Math.floor(panelLeft.betAmount * liveMultiplier)} BDT</span>
                  </>
                )}
              </button>
            ) : globalGameState === 'countdown' ? (
              !panelLeft.userHasBet ? (
                <button
                  type="button"
                  onClick={() => {
                    if (panelLeft.betAmount > user.balance) {
                      setErrorMessage('ব্যালেন্স অপর্যাপ্ত!');
                      return;
                    }
                    setPanelLeft(prev => ({ ...prev, userHasBet: true }));
                    playSynthSound(587.33, 0.1);
                  }}
                  className="w-full bg-[#22c55e] hover:bg-[#16a34a] text-black font-black py-3 rounded-xl uppercase tracking-wider text-xs flex flex-col items-center justify-center shadow-lg transition-transform hover:scale-[1.01]"
                >
                  <span>BET / বাজি ধরুন</span>
                  <span className="text-[10px] font-mono opacity-80 mt-0.5">৳{panelLeft.betAmount} BDT</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setPanelLeft(prev => ({ ...prev, userHasBet: false }));
                    playSynthSound(150, 0.1);
                  }}
                  className="w-full bg-[#ef4444] hover:bg-red-650 text-white font-black py-3 rounded-xl uppercase tracking-wider text-xs flex flex-col items-center justify-center shadow-lg"
                >
                  <span>CANCEL / বাজি বাতিল</span>
                  <span className="text-[10px] font-mono opacity-80 mt-0.5">৳{panelLeft.betAmount} BDT</span>
                </button>
              )
            ) : (
              leftQueued ? (
                <button
                  type="button"
                  onClick={() => {
                    setLeftQueued(false);
                    playSynthSound(150, 0.1);
                  }}
                  className="w-full bg-[#ea580c] hover:bg-orange-600 text-white font-black py-3 rounded-xl uppercase tracking-wider text-xs flex flex-col items-center justify-center shadow-lg"
                >
                  <span>QUEUED NEXT ROUND / বাজি বুকড</span>
                  <span className="text-[10px] font-mono opacity-80 mt-0.5">CANCEL / বাতিল (৳{panelLeft.betAmount} BDT)</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (panelLeft.betAmount > user.balance) {
                      setErrorMessage('আপনার ব্যালেন্স অপর্যাপ্ত!');
                      return;
                    }
                    setLeftQueued(true);
                    playSynthSound(587.33, 0.1);
                  }}
                  className="w-full bg-[#22c55e]/90 hover:bg-[#22c55e] text-black font-black py-3 rounded-xl uppercase tracking-wider text-xs flex flex-col items-center justify-center shadow-lg transition-transform hover:scale-[1.01]"
                >
                  <span>BET FOR NEXT ROUND</span>
                  <span className="text-[10px] font-mono opacity-80 mt-0.5">৳{panelLeft.betAmount} BDT / বাজি বুক করুন</span>
                </button>
              )
            )}
          </div>

          {/* PANEL RIGHT */}
          <div className="bg-[#042d20] border border-emerald-900/40 p-3 rounded-2xl space-y-3 shadow relative">
            <div className="flex justify-between items-center text-[10px] font-black uppercase text-gray-400 border-b border-emerald-950 pb-1.5">
              <span>Bet Panel Right / দ্বিতীয় বাজি</span>
              {panelRight.cashedOutAt && (
                <span className="text-[#10b981]">Cashed out: {panelRight.cashedOutAt.toFixed(2)}x</span>
              )}
            </div>

            {/* Minus/Plus amount values selector */}
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={globalGameState === 'countdown' || globalGameState === 'running'}
                onClick={() => setPanelRight(prev => ({ ...prev, betAmount: Math.max(10, prev.betAmount - 50) }))}
                className="w-10 h-10 rounded-xl bg-[#021710] hover:bg-emerald-900 text-white font-black flex items-center justify-center shadow"
              >
                <Minus className="w-4 h-4" />
              </button>

              <div className="flex-grow text-center bg-[#021710] py-2 rounded-xl border border-emerald-950">
                <span className="text-[9px] text-gray-500 block">BET BDT</span>
                <span className="font-mono font-black text-sm text-yellow-500">৳ {panelRight.betAmount}</span>
              </div>

              <button
                type="button"
                disabled={globalGameState === 'countdown' || globalGameState === 'running'}
                onClick={() => setPanelRight(prev => ({ ...prev, betAmount: prev.betAmount + 50 }))}
                className="w-10 h-10 rounded-xl bg-[#021710] hover:bg-emerald-900 text-white font-black flex items-center justify-center shadow"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Multi selection speed button selectors */}
            <div className="grid grid-cols-4 gap-1.5">
              {[10, 50, 100, 200].map(amt => (
                <button
                  type="button"
                  key={amt}
                  disabled={globalGameState === 'countdown' || globalGameState === 'running'}
                  onClick={() => setPanelRight(prev => ({ ...prev, betAmount: amt }))}
                  className={`py-1 rounded font-mono text-[10px] font-bold ${
                    panelRight.betAmount === amt ? 'bg-yellow-500 text-black' : 'bg-[#021710] hover:bg-emerald-950 text-gray-300'
                  }`}
                >
                  ৳{amt}
                </button>
              ))}
            </div>

            {/* Big Green action button */}
            {globalGameState === 'running' && panelRight.userHasBet ? (
              <button
                type="button"
                onClick={handleCashoutRight}
                disabled={!!panelRight.cashedOutAt}
                className={`w-full py-3 rounded-xl font-black uppercase tracking-wider text-xs flex flex-col items-center justify-center shadow-lg transform active:scale-98 transition-all ${
                  panelRight.cashedOutAt 
                    ? 'bg-emerald-950/60 border border-emerald-500/30 text-[#10b981]' 
                    : 'bg-[#eab308] hover:bg-[#ca8a04] text-[#031d14] animate-pulse cursor-pointer'
                }`}
              >
                {panelRight.cashedOutAt ? (
                  <>
                    <span>CASHED OUT</span>
                    <span className="text-[10px] font-mono">৳{Math.floor(panelRight.betAmount * panelRight.cashedOutAt)} (Took {panelRight.cashedOutAt.toFixed(2)}x)</span>
                  </>
                ) : (
                  <>
                    <span>⚡ CASH OUT / লাভ তুলে নিন ⚡</span>
                    <span className="text-[10px] font-mono mt-0.5">৳ {Math.floor(panelRight.betAmount * liveMultiplier)} BDT</span>
                  </>
                )}
              </button>
            ) : globalGameState === 'countdown' ? (
              !panelRight.userHasBet ? (
                <button
                  type="button"
                  onClick={() => {
                    if (panelRight.betAmount > user.balance) {
                      setErrorMessage('ব্যালেন্স অপর্যাপ্ত!');
                      return;
                    }
                    setPanelRight(prev => ({ ...prev, userHasBet: true }));
                    playSynthSound(587.33, 0.1);
                  }}
                  className="w-full bg-[#22c55e] hover:bg-[#16a34a] text-black font-black py-3 rounded-xl uppercase tracking-wider text-xs flex flex-col items-center justify-center shadow-lg transition-transform hover:scale-[1.01]"
                >
                  <span>BET / বাজি ধরুন</span>
                  <span className="text-[10px] font-mono opacity-80 mt-0.5">৳{panelRight.betAmount} BDT</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setPanelRight(prev => ({ ...prev, userHasBet: false }));
                    playSynthSound(150, 0.1);
                  }}
                  className="w-full bg-[#ef4444] hover:bg-red-650 text-white font-black py-3 rounded-xl uppercase tracking-wider text-xs flex flex-col items-center justify-center shadow-lg"
                >
                  <span>CANCEL / বাজি বাতিল</span>
                  <span className="text-[10px] font-mono opacity-80 mt-0.5">৳{panelRight.betAmount} BDT</span>
                </button>
              )
            ) : (
              rightQueued ? (
                <button
                  type="button"
                  onClick={() => {
                    setRightQueued(false);
                    playSynthSound(150, 0.1);
                  }}
                  className="w-full bg-[#ea580c] hover:bg-orange-600 text-white font-black py-3 rounded-xl uppercase tracking-wider text-xs flex flex-col items-center justify-center shadow-lg"
                >
                  <span>QUEUED NEXT ROUND / বাজি বুকড</span>
                  <span className="text-[10px] font-mono opacity-80 mt-0.5">CANCEL / বাতিল (৳{panelRight.betAmount} BDT)</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (panelRight.betAmount > user.balance) {
                      setErrorMessage('আপনার ব্যালেন্স অপর্যাপ্ত!');
                      return;
                    }
                    setRightQueued(true);
                    playSynthSound(587.33, 0.1);
                  }}
                  className="w-full bg-[#22c55e]/90 hover:bg-[#22c55e] text-black font-black py-3 rounded-xl uppercase tracking-wider text-xs flex flex-col items-center justify-center shadow-lg transition-transform hover:scale-[1.01]"
                >
                  <span>BET FOR NEXT ROUND</span>
                  <span className="text-[10px] font-mono opacity-80 mt-0.5">৳{panelRight.betAmount} BDT / বাজি বুক করুন</span>
                </button>
              )
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
