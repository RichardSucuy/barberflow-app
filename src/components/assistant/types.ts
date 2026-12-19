import { Movement } from '@/types';

export type AssistantStatus =
  | 'idle'
  | 'recording'
  | 'transcribing'
  | 'interpreting'
  | 'confirming';

export interface ProposedMovementResponseItem {
  type: Movement['type'];
  amount: number | null;
  description: string;
  effectiveDate: string;
}

export interface EditableMovementItem {
  key: string;
  type: Movement['type'];
  amount: string;
  description: string;
  effectiveDate: string;
}

export interface ConfirmedMovementInput {
  type: Movement['type'];
  amount: number;
  description?: string;
  effectiveDate: string;
}

export interface AssistantSummaryData {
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

export interface AssistantQuotaSummary {
  audioRemaining: number;
  audioLimit: number;
  textRemaining: number;
  textLimit: number;
}

export interface AssistantQuotaStatus extends AssistantQuotaSummary {
  audioUsed: number;
  textUsed: number;
}

export type InterpretResponse =
  | {
      operation: 'propose_movements';
      proposalId: string;
      expiresAt: string;
      movements: ProposedMovementResponseItem[];
      message: string;
      quota?: AssistantQuotaSummary;
    }
  | {
      operation: 'summary';
      periodId: string;
      message: string;
      summary: AssistantSummaryData;
      quota?: AssistantQuotaSummary;
    }
  | {
      operation: 'question';
      message: string;
      quota?: AssistantQuotaSummary;
    };

export interface TranscribeResponse {
  text: string;
  quota?: AssistantQuotaSummary;
}

export interface ConfirmProposalResponse {
  proposalId: string;
  status: 'DONE';
  idempotent: boolean;
  movements: Movement[];
}

export interface CancelProposalResponse {
  proposalId: string;
  status: 'CANCELLED';
}

export interface ActiveProposal {
  proposalId: string;
  expiresAt: string;
  movements: EditableMovementItem[];
  message: string;
}

export interface AssistantChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  summary?: AssistantSummaryData;
}
