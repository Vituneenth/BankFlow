import {
  users,
  bankAccounts,
  transactions,
  spendingLimits,
  bills,
  alerts,
  bankSyncSessions,
  customBanks,
  type User,
  type UpsertUser,
  type BankAccount,
  type InsertBankAccount,
  type Transaction,
  type InsertTransaction,
  type SpendingLimit,
  type InsertSpendingLimit,
  type Bill,
  type InsertBill,
  type Alert,
  type InsertAlert,
  type BankSyncSession,
  type InsertBankSyncSession,
  type CustomBank,
  type InsertCustomBank,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, lte, sql } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserProfile(id: string, profileData: Partial<User>): Promise<User>;
  
  // Bank account operations
  getBankAccounts(userId: string): Promise<BankAccount[]>;
  createBankAccount(account: InsertBankAccount): Promise<BankAccount>;
  updateBankAccount(id: string, account: Partial<InsertBankAccount>): Promise<BankAccount>;
  deleteBankAccount(id: string): Promise<void>;
  setPrimaryAccount(userId: string, accountId: string): Promise<void>;
  
  // Transaction operations
  getTransactions(userId: string, limit?: number): Promise<Transaction[]>;
  getTransactionsByAccount(accountId: string, limit?: number): Promise<Transaction[]>;
  getTransactionsByDateRange(userId: string, startDate: Date, endDate: Date): Promise<Transaction[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  
  // Spending limit operations
  getSpendingLimit(userId: string, month: number, year: number): Promise<SpendingLimit | undefined>;
  upsertSpendingLimit(limit: InsertSpendingLimit): Promise<SpendingLimit>;
  updateSpentAmount(userId: string, month: number, year: number, amount: string): Promise<void>;
  
  // Bills operations
  getBills(userId: string): Promise<Bill[]>;
  createBill(bill: InsertBill): Promise<Bill>;
  updateBill(id: string, bill: Partial<InsertBill>): Promise<Bill>;
  deleteBill(id: string): Promise<void>;
  
  // Alerts operations
  getAlerts(userId: string, limit?: number): Promise<Alert[]>;
  createAlert(alert: InsertAlert): Promise<Alert>;
  markAlertAsRead(id: string): Promise<void>;
  
  // Analytics operations
  getMonthlySpending(userId: string, month: number, year: number): Promise<{ category: string; total: string }[]>;
  getTotalBalance(userId: string): Promise<string>;
  getMonthlyIncome(userId: string, month: number, year: number): Promise<string>;
  
  // Bank sync operations
  createBankSyncSession(session: InsertBankSyncSession): Promise<BankSyncSession>;
  updateBankSyncSession(id: string, updates: Partial<BankSyncSession>): Promise<BankSyncSession>;
  getBankSyncSessions(userId: string, limit?: number): Promise<BankSyncSession[]>;
  
  // Custom bank operations
  createCustomBank(customBank: InsertCustomBank): Promise<CustomBank>;
  getCustomBanks(userId: string): Promise<CustomBank[]>;
  updateBankConnection(accountId: string, connectionData: { isConnected: boolean; connectionId?: string; lastSyncedAt?: Date }): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserProfile(id: string, profileData: Partial<User>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ 
        ...profileData, 
        updatedAt: new Date() 
      })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async getBankAccounts(userId: string): Promise<BankAccount[]> {
    return await db
      .select()
      .from(bankAccounts)
      .where(and(eq(bankAccounts.userId, userId), eq(bankAccounts.isActive, true)))
      .orderBy(desc(bankAccounts.isPrimary), bankAccounts.bankName);
  }

  async createBankAccount(account: InsertBankAccount): Promise<BankAccount> {
    // If this is set as primary, unset all other primary accounts for this user
    if (account.isPrimary) {
      await db
        .update(bankAccounts)
        .set({ isPrimary: false })
        .where(eq(bankAccounts.userId, account.userId));
    }

    const [newAccount] = await db
      .insert(bankAccounts)
      .values(account)
      .returning();
    
    return newAccount;
  }

  async updateBankAccount(id: string, account: Partial<InsertBankAccount>): Promise<BankAccount> {
    const [updatedAccount] = await db
      .update(bankAccounts)
      .set({ ...account, updatedAt: new Date() })
      .where(eq(bankAccounts.id, id))
      .returning();
    
    return updatedAccount;
  }

  async deleteBankAccount(id: string): Promise<void> {
    await db
      .update(bankAccounts)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(bankAccounts.id, id));
  }

  async setPrimaryAccount(userId: string, accountId: string): Promise<void> {
    // Unset all primary accounts for this user
    await db
      .update(bankAccounts)
      .set({ isPrimary: false })
      .where(eq(bankAccounts.userId, userId));

    // Set the specified account as primary
    await db
      .update(bankAccounts)
      .set({ isPrimary: true })
      .where(eq(bankAccounts.id, accountId));
  }

  async getTransactions(userId: string, limit = 10): Promise<Transaction[]> {
    return await db
      .select()
      .from(transactions)
      .where(eq(transactions.userId, userId))
      .orderBy(desc(transactions.transactionDate))
      .limit(limit);
  }

  async getTransactionsByAccount(accountId: string, limit = 10): Promise<Transaction[]> {
    return await db
      .select()
      .from(transactions)
      .where(eq(transactions.accountId, accountId))
      .orderBy(desc(transactions.transactionDate))
      .limit(limit);
  }

  async getTransactionsByDateRange(userId: string, startDate: Date, endDate: Date): Promise<Transaction[]> {
    return await db
      .select()
      .from(transactions)
      .where(
        and(
          eq(transactions.userId, userId),
          gte(transactions.transactionDate, startDate),
          lte(transactions.transactionDate, endDate)
        )
      )
      .orderBy(desc(transactions.transactionDate));
  }

  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const [newTransaction] = await db
      .insert(transactions)
      .values(transaction)
      .returning();
    
    return newTransaction;
  }

  async getSpendingLimit(userId: string, month: number, year: number): Promise<SpendingLimit | undefined> {
    const [limit] = await db
      .select()
      .from(spendingLimits)
      .where(
        and(
          eq(spendingLimits.userId, userId),
          eq(spendingLimits.month, month),
          eq(spendingLimits.year, year)
        )
      );
    return limit;
  }

  async upsertSpendingLimit(limit: InsertSpendingLimit): Promise<SpendingLimit> {
    const existing = await this.getSpendingLimit(limit.userId, limit.month, limit.year);
    
    if (existing) {
      const [updated] = await db
        .update(spendingLimits)
        .set({ ...limit, updatedAt: new Date() })
        .where(eq(spendingLimits.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(spendingLimits)
        .values(limit)
        .returning();
      return created;
    }
  }

  async updateSpentAmount(userId: string, month: number, year: number, amount: string): Promise<void> {
    const limit = await this.getSpendingLimit(userId, month, year);
    if (limit) {
      await db
        .update(spendingLimits)
        .set({ currentSpent: amount, updatedAt: new Date() })
        .where(eq(spendingLimits.id, limit.id));
    }
  }

  async getBills(userId: string): Promise<Bill[]> {
    return await db
      .select()
      .from(bills)
      .where(and(eq(bills.userId, userId), eq(bills.isActive, true)))
      .orderBy(bills.dueDate);
  }

  async createBill(bill: InsertBill): Promise<Bill> {
    const [newBill] = await db
      .insert(bills)
      .values(bill)
      .returning();
    
    return newBill;
  }

  async updateBill(id: string, bill: Partial<InsertBill>): Promise<Bill> {
    const [updatedBill] = await db
      .update(bills)
      .set({ ...bill, updatedAt: new Date() })
      .where(eq(bills.id, id))
      .returning();
    
    return updatedBill;
  }

  async deleteBill(id: string): Promise<void> {
    await db
      .update(bills)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(bills.id, id));
  }

  async getAlerts(userId: string, limit = 10): Promise<Alert[]> {
    return await db
      .select()
      .from(alerts)
      .where(eq(alerts.userId, userId))
      .orderBy(desc(alerts.createdAt))
      .limit(limit);
  }

  async createAlert(alert: InsertAlert): Promise<Alert> {
    const [newAlert] = await db
      .insert(alerts)
      .values(alert)
      .returning();
    
    return newAlert;
  }

  async markAlertAsRead(id: string): Promise<void> {
    await db
      .update(alerts)
      .set({ isRead: true })
      .where(eq(alerts.id, id));
  }

  async getMonthlySpending(userId: string, month: number, year: number): Promise<{ category: string; total: string }[]> {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const result = await db
      .select({
        category: transactions.category,
        total: sql<string>`SUM(${transactions.amount})`,
      })
      .from(transactions)
      .where(
        and(
          eq(transactions.userId, userId),
          eq(transactions.type, "debit"),
          gte(transactions.transactionDate, startDate),
          lte(transactions.transactionDate, endDate)
        )
      )
      .groupBy(transactions.category);

    return result;
  }

  async getTotalBalance(userId: string): Promise<string> {
    const accounts = await this.getBankAccounts(userId);
    const total = accounts.reduce((sum, account) => sum + parseFloat(account.balance), 0);
    return total.toString();
  }

  async getMonthlyIncome(userId: string, month: number, year: number): Promise<string> {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const result = await db
      .select({
        total: sql<string>`SUM(${transactions.amount})`,
      })
      .from(transactions)
      .where(
        and(
          eq(transactions.userId, userId),
          eq(transactions.type, "credit"),
          gte(transactions.transactionDate, startDate),
          lte(transactions.transactionDate, endDate)
        )
      );

    return result[0]?.total || "0";
  }

  // Bank sync operations
  async createBankSyncSession(session: InsertBankSyncSession): Promise<BankSyncSession> {
    const [newSession] = await db
      .insert(bankSyncSessions)
      .values(session)
      .returning();
    return newSession;
  }

  async updateBankSyncSession(id: string, updates: Partial<BankSyncSession>): Promise<BankSyncSession> {
    const [updatedSession] = await db
      .update(bankSyncSessions)
      .set(updates)
      .where(eq(bankSyncSessions.id, id))
      .returning();
    return updatedSession;
  }

  async getBankSyncSessions(userId: string, limit = 10): Promise<BankSyncSession[]> {
    return await db
      .select()
      .from(bankSyncSessions)
      .where(eq(bankSyncSessions.userId, userId))
      .orderBy(desc(bankSyncSessions.startedAt))
      .limit(limit);
  }

  // Custom bank operations
  async createCustomBank(customBank: InsertCustomBank): Promise<CustomBank> {
    const [newBank] = await db
      .insert(customBanks)
      .values(customBank)
      .returning();
    return newBank;
  }

  async getCustomBanks(userId: string): Promise<CustomBank[]> {
    return await db
      .select()
      .from(customBanks)
      .where(eq(customBanks.userId, userId))
      .orderBy(customBanks.bankName);
  }

  async updateBankConnection(accountId: string, connectionData: { isConnected: boolean; connectionId?: string; lastSyncedAt?: Date }): Promise<void> {
    await db
      .update(bankAccounts)
      .set({
        isConnected: connectionData.isConnected,
        connectionId: connectionData.connectionId,
        lastSyncedAt: connectionData.lastSyncedAt,
        syncEnabled: connectionData.isConnected,
        updatedAt: new Date()
      })
      .where(eq(bankAccounts.id, accountId));
  }
}

export const storage = new DatabaseStorage();
