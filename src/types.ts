export interface Transaction {
  id: string;
  type: 'deposit' | 'withdraw';
  amount: number;
  method: 'bKash' | 'Nagad' | 'Rocket' | 'Card';
  accountNumber: string;
  transactionId?: string; // primarily for deposits
  status: 'pending' | 'approved' | 'rejected';
  timestamp: string;
  userEmail: string;
}

export interface UserProfile {
  email: string;
  name: string;
  role: 'user' | 'admin';
  balance: number;
  totalDeposited: number;
  totalWithdrawn: number;
  phone?: string;
  password?: string;
}

export interface LotteryTicket {
  id: string;
  userEmail: string;
  numbers: number[]; // 4 selected numbers out of 1-20
  betAmount: number;
  drawId: string;
  status: 'pending' | 'won' | 'lost';
  winAmount: number;
}

export interface LotteryDraw {
  id: string;
  numbers: number[];
  timestamp: string;
  totalTickets: number;
  totalPayout: number;
}

export interface GameHistoryEntry {
  id: string;
  game: 'crash' | 'slots' | 'lottery';
  userEmail: string;
  betAmount: number;
  outcome: 'win' | 'loss' | 'refund';
  multiplier: number;
  payout: number;
  details: string;
  timestamp: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'admin';
  userPhone: string;
  text: string;
  timestamp: string;
}
