import { sql, relations } from "drizzle-orm";
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  decimal,
  boolean,
  pgEnum,
  integer,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table.
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table.
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  dateOfBirth: timestamp("date_of_birth"),
  gender: varchar("gender"),
  city: varchar("city"),
  maritalStatus: varchar("marital_status"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const bankAccounts = pgTable("bank_accounts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  bankName: varchar("bank_name").notNull(),
  accountHolderName: varchar("account_holder_name").notNull(),
  accountNumber: varchar("account_number").notNull(),
  ifscCode: varchar("ifsc_code").notNull(),
  accountType: varchar("account_type").notNull().default("savings"),
  balance: decimal("balance", { precision: 15, scale: 2 }).notNull().default("0.00"),
  isPrimary: boolean("is_primary").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  isConnected: boolean("is_connected").notNull().default(false),
  connectionId: varchar("connection_id"), // Account Aggregator connection ID
  lastSyncedAt: timestamp("last_synced_at"),
  syncEnabled: boolean("sync_enabled").notNull().default(false),
  customBankData: jsonb("custom_bank_data"), // For storing custom bank information
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const transactionCategoryEnum = pgEnum("transaction_category", [
  "food_dining",
  "transportation",
  "shopping",
  "entertainment",
  "bills_utilities",
  "healthcare",
  "education",
  "travel",
  "investment",
  "income",
  "transfer",
  "other",
]);

export const transactionTypeEnum = pgEnum("transaction_type", [
  "credit",
  "debit",
]);

export const transactions = pgTable("transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  accountId: varchar("account_id").notNull().references(() => bankAccounts.id, { onDelete: "cascade" }),
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  type: transactionTypeEnum("type").notNull(),
  category: transactionCategoryEnum("category").notNull(),
  description: text("description").notNull(),
  transactionDate: timestamp("transaction_date").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const spendingLimits = pgTable("spending_limits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  accountId: varchar("account_id").references(() => bankAccounts.id, { onDelete: "cascade" }),
  limitAmount: decimal("limit_amount", { precision: 15, scale: 2 }).notNull(),
  currentSpent: decimal("current_spent", { precision: 15, scale: 2 }).notNull().default("0.00"),
  month: integer("month").notNull(),
  year: integer("year").notNull(),
  alertAt50: boolean("alert_at_50").notNull().default(true),
  alertAt75: boolean("alert_at_75").notNull().default(true),
  alertAt90: boolean("alert_at_90").notNull().default(true),
  alertAt100: boolean("alert_at_100").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const bills = pgTable("bills", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name").notNull(),
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  dueDate: timestamp("due_date").notNull(),
  isRecurring: boolean("is_recurring").notNull().default(false),
  recurringInterval: varchar("recurring_interval"), // monthly, yearly
  category: transactionCategoryEnum("category").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const alerts = pgTable("alerts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: varchar("type").notNull(), // limit_alert, credit_alert, bill_reminder, sync_success, sync_failed
  title: varchar("title").notNull(),
  message: text("message").notNull(),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const bankSyncSessions = pgTable("bank_sync_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  accountId: varchar("account_id").notNull().references(() => bankAccounts.id, { onDelete: "cascade" }),
  status: varchar("status").notNull(), // pending, in_progress, completed, failed
  consentId: varchar("consent_id"),
  sessionId: varchar("session_id"),
  transactionsFetched: integer("transactions_fetched").default(0),
  dateRange: jsonb("date_range"), // {startDate, endDate}
  errorMessage: text("error_message"),
  startedAt: timestamp("started_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const customBanks = pgTable("custom_banks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  bankName: varchar("bank_name").notNull(),
  bankCode: varchar("bank_code"),
  branchCode: varchar("branch_code"),
  branchName: varchar("branch_name"),
  city: varchar("city"),
  state: varchar("state"),
  supportedServices: jsonb("supported_services"), // Available services like net banking, UPI, etc
  isVerified: boolean("is_verified").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  bankAccounts: many(bankAccounts),
  transactions: many(transactions),
  spendingLimits: many(spendingLimits),
  bills: many(bills),
  alerts: many(alerts),
}));

export const bankAccountsRelations = relations(bankAccounts, ({ one, many }) => ({
  user: one(users, {
    fields: [bankAccounts.userId],
    references: [users.id],
  }),
  transactions: many(transactions),
  spendingLimits: many(spendingLimits),
}));

export const transactionsRelations = relations(transactions, ({ one }) => ({
  user: one(users, {
    fields: [transactions.userId],
    references: [users.id],
  }),
  account: one(bankAccounts, {
    fields: [transactions.accountId],
    references: [bankAccounts.id],
  }),
}));

export const spendingLimitsRelations = relations(spendingLimits, ({ one }) => ({
  user: one(users, {
    fields: [spendingLimits.userId],
    references: [users.id],
  }),
  account: one(bankAccounts, {
    fields: [spendingLimits.accountId],
    references: [bankAccounts.id],
  }),
}));

export const billsRelations = relations(bills, ({ one }) => ({
  user: one(users, {
    fields: [bills.userId],
    references: [users.id],
  }),
}));

export const alertsRelations = relations(alerts, ({ one }) => ({
  user: one(users, {
    fields: [alerts.userId],
    references: [users.id],
  }),
}));

export const bankSyncSessionsRelations = relations(bankSyncSessions, ({ one }) => ({
  user: one(users, {
    fields: [bankSyncSessions.userId],
    references: [users.id],
  }),
  account: one(bankAccounts, {
    fields: [bankSyncSessions.accountId],
    references: [bankAccounts.id],
  }),
}));

export const customBanksRelations = relations(customBanks, ({ one }) => ({
  user: one(users, {
    fields: [customBanks.userId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const upsertUserSchema = createInsertSchema(users).pick({
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  profileImageUrl: true,
});

export const updateProfileSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  dateOfBirth: z.string().datetime("Invalid date format"),
  gender: z.string().min(1, "Gender is required"),
  city: z.string().min(1, "City is required"),
  maritalStatus: z.string().min(1, "Marital status is required"),
});

export const insertBankAccountSchema = createInsertSchema(bankAccounts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
  createdAt: true,
});

export const insertSpendingLimitSchema = createInsertSchema(spendingLimits).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBillSchema = createInsertSchema(bills).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAlertSchema = createInsertSchema(alerts).omit({
  id: true,
  createdAt: true,
});

export const insertBankSyncSessionSchema = createInsertSchema(bankSyncSessions).omit({
  id: true,
  startedAt: true,
});

export const insertCustomBankSchema = createInsertSchema(customBanks).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type BankAccount = typeof bankAccounts.$inferSelect;
export type InsertBankAccount = z.infer<typeof insertBankAccountSchema>;
export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type SpendingLimit = typeof spendingLimits.$inferSelect;
export type InsertSpendingLimit = z.infer<typeof insertSpendingLimitSchema>;
export type Bill = typeof bills.$inferSelect;
export type InsertBill = z.infer<typeof insertBillSchema>;
export type Alert = typeof alerts.$inferSelect;
export type InsertAlert = z.infer<typeof insertAlertSchema>;
export type BankSyncSession = typeof bankSyncSessions.$inferSelect;
export type InsertBankSyncSession = z.infer<typeof insertBankSyncSessionSchema>;
export type CustomBank = typeof customBanks.$inferSelect;
export type InsertCustomBank = z.infer<typeof insertCustomBankSchema>;
