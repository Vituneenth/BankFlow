import { format, subYears } from "date-fns";

// Indian banks with Account Aggregator support
export const SUPPORTED_BANKS = {
  'hdfc': { name: 'HDFC Bank', code: 'HDFC0000001', aaSupported: true },
  'icici': { name: 'ICICI Bank', code: 'ICIC0000001', aaSupported: true },
  'sbi': { name: 'State Bank of India', code: 'SBIN0000001', aaSupported: true },
  'axis': { name: 'Axis Bank', code: 'UTIB0000001', aaSupported: true },
  'kotak': { name: 'Kotak Mahindra Bank', code: 'KKBK0000001', aaSupported: true },
  'yes': { name: 'Yes Bank', code: 'YESB0000001', aaSupported: true },
  'rbl': { name: 'RBL Bank', code: 'RATN0000001', aaSupported: true },
  'indusind': { name: 'IndusInd Bank', code: 'INDB0000001', aaSupported: true },
  'idfc': { name: 'IDFC First Bank', code: 'IDFB0000001', aaSupported: true },
  'bob': { name: 'Bank of Baroda', code: 'BARB0000001', aaSupported: true },
  'pnb': { name: 'Punjab National Bank', code: 'PUNB0000001', aaSupported: true },
  'canara': { name: 'Canara Bank', code: 'CNRB0000001', aaSupported: true },
  'union': { name: 'Union Bank of India', code: 'UBIN0000001', aaSupported: true },
  'indian': { name: 'Indian Bank', code: 'IDIB0000001', aaSupported: true },
  'boi': { name: 'Bank of India', code: 'BKID0000001', aaSupported: true },
  'custom': { name: 'Other Bank', code: 'CUSTOM', aaSupported: false },
};

// Account Aggregator Configuration
interface AAConfig {
  baseUrl: string;
  clientId: string;
  clientSecret: string;
  version: string;
}

// Mock configuration - In production, these would come from environment variables
const AA_CONFIG: AAConfig = {
  baseUrl: process.env.SETU_AA_BASE_URL || 'https://sandbox.setu.co/api/v2',
  clientId: process.env.SETU_CLIENT_ID || '',
  clientSecret: process.env.SETU_CLIENT_SECRET || '',
  version: '2.0.0'
};

export interface BankConnectionRequest {
  accountId: string;
  bankCode: string;
  accountNumber: string;
  ifscCode: string;
  mobileNumber: string;
}

export interface TransactionSyncRequest {
  accountId: string;
  dateRange: {
    startDate: Date;
    endDate: Date;
  };
}

export interface AATransaction {
  id: string;
  amount: number;
  type: 'credit' | 'debit';
  description: string;
  category: string;
  date: Date;
  balance: number;
  reference: string;
}

export class BankIntegrationService {
  private async makeAARequest(endpoint: string, method: 'GET' | 'POST' | 'PUT' = 'GET', data?: any) {
    const url = `${AA_CONFIG.baseUrl}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      'X-Client-ID': AA_CONFIG.clientId,
      'X-Client-Secret': AA_CONFIG.clientSecret,
      'X-API-Version': AA_CONFIG.version,
    };

    try {
      const response = await fetch(url, {
        method,
        headers,
        body: data ? JSON.stringify(data) : undefined,
      });

      if (!response.ok) {
        throw new Error(`AA API Error: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Account Aggregator API request failed:', error);
      throw error;
    }
  }

  async initiateConsent(request: BankConnectionRequest): Promise<{ consentId: string; consentUrl: string }> {
    // Check if API keys are configured
    if (!AA_CONFIG.clientId || !AA_CONFIG.clientSecret) {
      throw new Error('Account Aggregator credentials not configured. Please provide SETU_CLIENT_ID and SETU_CLIENT_SECRET.');
    }

    const bank = SUPPORTED_BANKS[request.bankCode as keyof typeof SUPPORTED_BANKS];
    if (!bank?.aaSupported) {
      throw new Error('Bank does not support Account Aggregator integration');
    }

    // Calculate 2 years date range
    const endDate = new Date();
    const startDate = subYears(endDate, 2);

    const consentRequest = {
      consentDetail: {
        consentTypes: ['TRANSACTIONS', 'PROFILE', 'SUMMARY'],
        fetchType: 'PERIODIC',
        consentMode: 'STORE',
        consentDuration: {
          unit: 'YEAR',
          value: 1
        },
        frequency: {
          unit: 'DAY',
          value: 1
        },
        dataRange: {
          from: format(startDate, 'yyyy-MM-dd'),
          to: format(endDate, 'yyyy-MM-dd')
        },
        fiTypes: ['DEPOSIT']
      },
      customer: {
        identifiers: [
          {
            type: 'MOBILE',
            value: request.mobileNumber
          }
        ]
      },
      purpose: {
        code: '101',
        text: 'Personal Finance Management'
      },
      fiDataRange: {
        from: format(startDate, 'yyyy-MM-dd'),
        to: format(endDate, 'yyyy-MM-dd')
      }
    };

    try {
      const response = await this.makeAARequest('/consent', 'POST', consentRequest);
      
      return {
        consentId: response.consentId,
        consentUrl: response.consentUrl || `${AA_CONFIG.baseUrl}/consent/${response.consentId}/review`
      };
    } catch (error) {
      console.error('Failed to initiate consent:', error);
      throw new Error('Failed to initiate bank connection. Please check your credentials and try again.');
    }
  }

  async checkConsentStatus(consentId: string): Promise<{ status: string; isApproved: boolean }> {
    if (!AA_CONFIG.clientId || !AA_CONFIG.clientSecret) {
      throw new Error('Account Aggregator credentials not configured');
    }

    try {
      const response = await this.makeAARequest(`/consent/${consentId}`);
      
      return {
        status: response.consentStatus,
        isApproved: response.consentStatus === 'ACTIVE'
      };
    } catch (error) {
      console.error('Failed to check consent status:', error);
      return { status: 'FAILED', isApproved: false };
    }
  }

  async fetchTransactions(request: TransactionSyncRequest, consentId: string): Promise<AATransaction[]> {
    if (!AA_CONFIG.clientId || !AA_CONFIG.clientSecret) {
      throw new Error('Account Aggregator credentials not configured');
    }

    const dataRequest = {
      consentId,
      dateRange: {
        from: format(request.dateRange.startDate, 'yyyy-MM-dd'),
        to: format(request.dateRange.endDate, 'yyyy-MM-dd')
      },
      dataTypes: ['TRANSACTIONS']
    };

    try {
      const response = await this.makeAARequest('/data', 'POST', dataRequest);
      
      // Transform AA response to our transaction format
      const transactions: AATransaction[] = [];
      
      if (response.accounts && response.accounts.length > 0) {
        for (const account of response.accounts) {
          if (account.transactions) {
            for (const txn of account.transactions) {
              transactions.push({
                id: txn.txnId || `${Date.now()}-${Math.random()}`,
                amount: parseFloat(txn.amount),
                type: txn.type.toLowerCase() as 'credit' | 'debit',
                description: txn.narration || txn.reference || 'Bank Transaction',
                category: this.categorizeTransaction(txn.narration || ''),
                date: new Date(txn.transactionTimestamp || txn.valueDate),
                balance: parseFloat(txn.currentBalance || '0'),
                reference: txn.reference || txn.txnId || ''
              });
            }
          }
        }
      }

      return transactions;
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
      throw new Error('Failed to sync transactions from bank. Please try again later.');
    }
  }

  private categorizeTransaction(description: string): string {
    const desc = description.toLowerCase();
    
    // Basic categorization based on transaction description
    if (desc.includes('salary') || desc.includes('payroll')) return 'income';
    if (desc.includes('atm') || desc.includes('cash')) return 'other';
    if (desc.includes('grocery') || desc.includes('supermarket')) return 'food_dining';
    if (desc.includes('fuel') || desc.includes('petrol') || desc.includes('diesel')) return 'transportation';
    if (desc.includes('electricity') || desc.includes('water') || desc.includes('gas')) return 'bills_utilities';
    if (desc.includes('medical') || desc.includes('hospital') || desc.includes('pharmacy')) return 'healthcare';
    if (desc.includes('school') || desc.includes('education') || desc.includes('tuition')) return 'education';
    if (desc.includes('movie') || desc.includes('entertainment')) return 'entertainment';
    if (desc.includes('shopping') || desc.includes('amazon') || desc.includes('flipkart')) return 'shopping';
    if (desc.includes('uber') || desc.includes('ola') || desc.includes('taxi')) return 'transportation';
    if (desc.includes('mutual fund') || desc.includes('sip') || desc.includes('investment')) return 'investment';
    if (desc.includes('transfer') || desc.includes('neft') || desc.includes('imps')) return 'transfer';
    
    return 'other';
  }

  async validateBankDetails(ifscCode: string, accountNumber: string): Promise<{ isValid: boolean; bankName?: string; branchName?: string }> {
    // Basic IFSC validation
    const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
    if (!ifscRegex.test(ifscCode)) {
      return { isValid: false };
    }

    // Extract bank code from IFSC
    const bankCode = ifscCode.substring(0, 4);
    
    // Find matching bank
    const bank = Object.values(SUPPORTED_BANKS).find(b => b.code.startsWith(bankCode));
    
    if (bank) {
      return {
        isValid: true,
        bankName: bank.name,
        branchName: `${bank.name} Branch`
      };
    }

    // For unknown banks, still validate IFSC format but mark as custom
    return {
      isValid: true,
      bankName: 'Custom Bank',
      branchName: 'Unknown Branch'
    };
  }

  getBankList(): Array<{ code: string; name: string; aaSupported: boolean }> {
    return Object.entries(SUPPORTED_BANKS).map(([code, details]) => ({
      code,
      name: details.name,
      aaSupported: details.aaSupported
    }));
  }
}

export const bankIntegrationService = new BankIntegrationService();