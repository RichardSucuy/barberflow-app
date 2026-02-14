export interface User {
  id: string;
  email: string;
  name: string;
}

export interface AuthResponse {
  accessToken: string;
}

export interface Movement {
  id: string;
  userId: string;
  periodId: string;
  type: 'INCOME' | 'ADVANCE' | 'LOCAL_EXPENSE' | 'POCKET_LOAN';
  amount: number;
  effectiveDate: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Period {
  id: string;
  userId: string;
  status: 'OPEN' | 'CLOSED';
  closedAt?: string;
  createdAt: string;
}

export interface ClosePeriodResponse {
  periodId: string;
  totalIncome: number;
  totalAdvance: number;
  totalLocalExpense: number;
  totalPocketLoan: number;
  workerShare: number;
  ownerShare: number;
  netPayment: number;
  cashInBox: number;
  ownerTakesFromCash: number;
}

export interface ClosedPeriod {
  id: string;
  createdAt: string;
  closedAt: string;
  totalIncome: number;
  totalAdvance: number;
  totalLocalExpense: number;
  totalPocketLoan: number;
  workerShare: number;
  ownerShare: number;
  netPayment: number;
  cashInBox: number;
  ownerTakesFromCash: number;
}

export interface MovementStats {
  totalIncome: number;
  totalAdvances: number;
  totalExpenses: number;
  totalLoans: number;
  netBalance: number;
  movementCount: number;
}