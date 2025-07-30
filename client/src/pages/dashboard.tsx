import { useQuery } from "@tanstack/react-query";
import AccountOverview from "@/components/AccountOverview";
import BankAccountsList from "@/components/BankAccountsList";
import SpendingLimitCard from "@/components/SpendingLimitCard";
import RecentTransactions from "@/components/RecentTransactions";
import MonthlyInsights from "@/components/MonthlyInsights";
import AlertsSection from "@/components/AlertsSection";

export default function Dashboard() {
  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ["/api/dashboard/summary"],
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-surface rounded-xl p-6 border border-gray-700 animate-pulse">
              <div className="h-4 bg-gray-700 rounded w-3/4 mb-2"></div>
              <div className="h-8 bg-gray-700 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="text-center py-20">
        <p className="text-text-secondary">No data available. Please refresh the page.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20 lg:pb-6">
      {/* Account Overview Cards */}
      <AccountOverview data={dashboardData} />

      {/* Bank Accounts and Spending Limit */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <BankAccountsList accounts={dashboardData.accounts} />
        </div>
        <SpendingLimitCard 
          limitAmount={dashboardData.spendingLimit}
          currentSpent={dashboardData.currentSpent}
        />
      </div>

      {/* Recent Transactions and Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentTransactions transactions={dashboardData.recentTransactions} />
        <MonthlyInsights 
          spendingData={dashboardData.monthlySpending}
          totalIncome={dashboardData.monthlyIncome}
        />
      </div>

      {/* Alerts */}
      <AlertsSection alerts={dashboardData.alerts} />
    </div>
  );
}
