import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertBankAccountSchema, insertSpendingLimitSchema, insertBillSchema, updateProfileSchema, insertCustomBankSchema } from "@shared/schema";
import { z } from "zod";
import { bankIntegrationService } from "./bankIntegration";
import { subYears } from "date-fns";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // User profile routes
  app.patch('/api/user/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Validate and transform the request data
      const validatedData = updateProfileSchema.parse(req.body);
      
      // Convert dateOfBirth ISO string to Date object if provided
      const updateData = {
        ...validatedData,
        dateOfBirth: validatedData.dateOfBirth ? new Date(validatedData.dateOfBirth) : undefined,
      };
      
      const user = await storage.updateUserProfile(userId, updateData);
      
      res.json(user);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid profile data", errors: error.errors });
      }
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Bank accounts routes
  app.get('/api/bank-accounts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const accounts = await storage.getBankAccounts(userId);
      res.json(accounts);
    } catch (error) {
      console.error("Error fetching bank accounts:", error);
      res.status(500).json({ message: "Failed to fetch bank accounts" });
    }
  });

  app.post('/api/bank-accounts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const accountData = insertBankAccountSchema.parse({
        ...req.body,
        userId,
      });
      
      const account = await storage.createBankAccount(accountData);
      res.json(account);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid account data", errors: error.errors });
      }
      console.error("Error creating bank account:", error);
      res.status(500).json({ message: "Failed to create bank account" });
    }
  });

  app.patch('/api/bank-accounts/:id/primary', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const accountId = req.params.id;
      
      await storage.setPrimaryAccount(userId, accountId);
      res.json({ message: "Primary account updated" });
    } catch (error) {
      console.error("Error setting primary account:", error);
      res.status(500).json({ message: "Failed to set primary account" });
    }
  });

  app.delete('/api/bank-accounts/:id', isAuthenticated, async (req: any, res) => {
    try {
      const accountId = req.params.id;
      await storage.deleteBankAccount(accountId);
      res.json({ message: "Account deleted" });
    } catch (error) {
      console.error("Error deleting bank account:", error);
      res.status(500).json({ message: "Failed to delete bank account" });
    }
  });

  // Transactions routes
  app.get('/api/transactions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
      const transactions = await storage.getTransactions(userId, limit);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  app.get('/api/transactions/account/:accountId', isAuthenticated, async (req: any, res) => {
    try {
      const accountId = req.params.accountId;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
      const transactions = await storage.getTransactionsByAccount(accountId, limit);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching account transactions:", error);
      res.status(500).json({ message: "Failed to fetch account transactions" });
    }
  });

  // Dashboard analytics routes
  app.get('/api/dashboard/summary', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const currentDate = new Date();
      const month = currentDate.getMonth() + 1;
      const year = currentDate.getFullYear();

      const [
        totalBalance,
        monthlyIncome,
        monthlySpending,
        spendingLimit,
        accounts,
        recentTransactions,
        alerts
      ] = await Promise.all([
        storage.getTotalBalance(userId),
        storage.getMonthlyIncome(userId, month, year),
        storage.getMonthlySpending(userId, month, year),
        storage.getSpendingLimit(userId, month, year),
        storage.getBankAccounts(userId),
        storage.getTransactions(userId, 5),
        storage.getAlerts(userId, 5)
      ]);

      const totalSpent = monthlySpending.reduce((sum, cat) => sum + parseFloat(cat.total), 0);
      const savingsRate = parseFloat(monthlyIncome) > 0 
        ? ((parseFloat(monthlyIncome) - totalSpent) / parseFloat(monthlyIncome) * 100).toFixed(1)
        : "0.0";

      res.json({
        totalBalance,
        monthlyIncome,
        monthlyExpenses: totalSpent.toString(),
        savingsRate: `${savingsRate}%`,
        spendingLimit: spendingLimit?.limitAmount || "0",
        currentSpent: spendingLimit?.currentSpent || "0",
        accounts,
        recentTransactions,
        alerts,
        monthlySpending
      });
    } catch (error) {
      console.error("Error fetching dashboard summary:", error);
      res.status(500).json({ message: "Failed to fetch dashboard summary" });
    }
  });

  // Spending limits routes
  app.get('/api/spending-limit', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const currentDate = new Date();
      const month = currentDate.getMonth() + 1;
      const year = currentDate.getFullYear();
      
      const limit = await storage.getSpendingLimit(userId, month, year);
      res.json(limit);
    } catch (error) {
      console.error("Error fetching spending limit:", error);
      res.status(500).json({ message: "Failed to fetch spending limit" });
    }
  });

  app.post('/api/spending-limit', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const currentDate = new Date();
      const month = currentDate.getMonth() + 1;
      const year = currentDate.getFullYear();
      
      const limitData = insertSpendingLimitSchema.parse({
        ...req.body,
        userId,
        month,
        year,
      });
      
      const limit = await storage.upsertSpendingLimit(limitData);
      res.json(limit);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid limit data", errors: error.errors });
      }
      console.error("Error setting spending limit:", error);
      res.status(500).json({ message: "Failed to set spending limit" });
    }
  });

  // Bills routes
  app.get('/api/bills', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const bills = await storage.getBills(userId);
      res.json(bills);
    } catch (error) {
      console.error("Error fetching bills:", error);
      res.status(500).json({ message: "Failed to fetch bills" });
    }
  });

  app.post('/api/bills', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const billData = insertBillSchema.parse({
        ...req.body,
        userId,
      });
      
      const bill = await storage.createBill(billData);
      res.json(bill);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid bill data", errors: error.errors });
      }
      console.error("Error creating bill:", error);
      res.status(500).json({ message: "Failed to create bill" });
    }
  });

  // Alerts routes
  app.get('/api/alerts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const alerts = await storage.getAlerts(userId);
      res.json(alerts);
    } catch (error) {
      console.error("Error fetching alerts:", error);
      res.status(500).json({ message: "Failed to fetch alerts" });
    }
  });

  app.patch('/api/alerts/:id/read', isAuthenticated, async (req: any, res) => {
    try {
      const alertId = req.params.id;
      await storage.markAlertAsRead(alertId);
      res.json({ message: "Alert marked as read" });
    } catch (error) {
      console.error("Error marking alert as read:", error);
      res.status(500).json({ message: "Failed to mark alert as read" });
    }
  });

  // Bank integration routes
  app.get('/api/banks/supported', async (req, res) => {
    try {
      const banks = bankIntegrationService.getBankList();
      res.json(banks);
    } catch (error) {
      console.error("Error fetching supported banks:", error);
      res.status(500).json({ message: "Failed to fetch supported banks" });
    }
  });

  app.post('/api/banks/validate', async (req, res) => {
    try {
      const { ifscCode, accountNumber } = req.body;
      
      if (!ifscCode || !accountNumber) {
        return res.status(400).json({ message: "IFSC code and account number are required" });
      }

      const validation = await bankIntegrationService.validateBankDetails(ifscCode, accountNumber);
      res.json(validation);
    } catch (error) {
      console.error("Error validating bank details:", error);
      res.status(500).json({ message: "Failed to validate bank details" });
    }
  });

  app.post('/api/banks/connect', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { accountId, bankCode, accountNumber, ifscCode, mobileNumber } = req.body;

      if (!accountId || !bankCode || !accountNumber || !ifscCode || !mobileNumber) {
        return res.status(400).json({ message: "All bank connection details are required" });
      }

      // Create sync session
      const syncSession = await storage.createBankSyncSession({
        userId,
        accountId,
        bankCode,
        status: 'pending',
        startedAt: new Date()
      });

      try {
        // Initiate consent with Account Aggregator
        const consentResult = await bankIntegrationService.initiateConsent({
          accountId,
          bankCode,
          accountNumber,
          ifscCode,
          mobileNumber
        });

        // Update session with consent details
        await storage.updateBankSyncSession(syncSession.id, {
          consentId: consentResult.consentId,
          status: 'consent_pending'
        });

        res.json({
          sessionId: syncSession.id,
          consentUrl: consentResult.consentUrl,
          message: "Please complete the bank consent process"
        });
      } catch (error) {
        // Update session as failed
        await storage.updateBankSyncSession(syncSession.id, {
          status: 'failed',
          errorMessage: error instanceof Error ? error.message : 'Unknown error',
          completedAt: new Date()
        });

        if (error instanceof Error && error.message.includes('credentials not configured')) {
          return res.status(400).json({ 
            message: "Bank integration requires API credentials. Please contact support.",
            requiresApiKey: true
          });
        }

        throw error;
      }
    } catch (error) {
      console.error("Error initiating bank connection:", error);
      res.status(500).json({ message: "Failed to initiate bank connection" });
    }
  });

  app.post('/api/banks/sync/:sessionId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { sessionId } = req.params;

      // Get sync session
      const sessions = await storage.getBankSyncSessions(userId, 100);
      const session = sessions.find(s => s.id === sessionId);

      if (!session) {
        return res.status(404).json({ message: "Sync session not found" });
      }

      if (!session.consentId) {
        return res.status(400).json({ message: "No consent ID found for this session" });
      }

      // Check consent status
      const consentStatus = await bankIntegrationService.checkConsentStatus(session.consentId);
      
      if (!consentStatus.isApproved) {
        await storage.updateBankSyncSession(sessionId, {
          status: 'consent_denied',
          errorMessage: 'User consent not approved',
          completedAt: new Date()
        });
        return res.status(400).json({ message: "Bank consent not approved. Please try connecting again." });
      }

      // Update session status
      await storage.updateBankSyncSession(sessionId, {
        status: 'syncing'
      });

      // Fetch transactions for the last 2 years
      const endDate = new Date();
      const startDate = subYears(endDate, 2);

      const transactions = await bankIntegrationService.fetchTransactions({
        accountId: session.accountId,
        dateRange: { startDate, endDate }
      }, session.consentId);

      // Save transactions to database
      let syncedCount = 0;
      for (const txn of transactions) {
        try {
          await storage.createTransaction({
            userId,
            accountId: session.accountId,
            amount: txn.amount.toString(),
            type: txn.type,
            description: txn.description,
            category: txn.category,
            transactionDate: txn.date,
            externalId: txn.id
          });
          syncedCount++;
        } catch (error) {
          // Skip duplicate transactions
          if (error instanceof Error && error.message.includes('duplicate')) {
            continue;
          }
          console.error("Error saving transaction:", error);
        }
      }

      // Update bank account connection status
      await storage.updateBankConnection(session.accountId, {
        isConnected: true,
        connectionId: session.consentId,
        lastSyncedAt: new Date()
      });

      // Complete sync session
      await storage.updateBankSyncSession(sessionId, {
        status: 'completed',
        syncedTransactions: syncedCount,
        completedAt: new Date()
      });

      res.json({
        message: `Successfully synced ${syncedCount} transactions`,
        syncedTransactions: syncedCount
      });

    } catch (error) {
      console.error("Error syncing transactions:", error);
      
      // Update session as failed
      try {
        await storage.updateBankSyncSession(req.params.sessionId, {
          status: 'failed',
          errorMessage: error instanceof Error ? error.message : 'Unknown error',
          completedAt: new Date()
        });
      } catch (updateError) {
        console.error("Error updating failed session:", updateError);
      }

      res.status(500).json({ message: "Failed to sync transactions" });
    }
  });

  app.get('/api/banks/sync-sessions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const sessions = await storage.getBankSyncSessions(userId, 20);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching sync sessions:", error);
      res.status(500).json({ message: "Failed to fetch sync sessions" });
    }
  });

  // Custom banks routes
  app.get('/api/banks/custom', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const customBanks = await storage.getCustomBanks(userId);
      res.json(customBanks);
    } catch (error) {
      console.error("Error fetching custom banks:", error);
      res.status(500).json({ message: "Failed to fetch custom banks" });
    }
  });

  app.post('/api/banks/custom', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const customBankData = insertCustomBankSchema.parse({
        ...req.body,
        userId,
      });
      
      const customBank = await storage.createCustomBank(customBankData);
      res.json(customBank);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid custom bank data", errors: error.errors });
      }
      console.error("Error creating custom bank:", error);
      res.status(500).json({ message: "Failed to create custom bank" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
