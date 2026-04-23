export interface Recipient {
  username: string;
  chatId: number;
  addedAt: string;
}

export interface User {
  username: string;
  chatId: number;
  lastSeen: string;
}

export interface OperationResult {
  success: boolean;
  message: string;
}

export interface CertificateSendResult {
  success: boolean;
  sentTo: number;
  failed: string[];
}

export interface BotStatus {
  status: 'ok' | 'error';
  bot?: any;
  message?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  code?: string;
  sentTo?: number;
  failed?: string[];
  error?: string;
  data?: T;
}

export interface HealthResponse {
  status: string;
  timestamp: string;
}
