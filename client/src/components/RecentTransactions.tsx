import { Button } from "@/components/ui/button";
import { ShoppingCart, DollarSign, Car, Film, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import type { Transaction } from "@shared/schema";

interface RecentTransactionsProps {
  transactions: Transaction[];
}

export default function RecentTransactions({ transactions }: RecentTransactionsProps) {
  const getCategoryIcon = (category: string) => {
    const iconMap: Record<string, any> = {
      food_dining: ShoppingCart,
      income: DollarSign,
      transportation: Car,
      entertainment: Film,
      shopping: ShoppingCart,
    };
    
    return iconMap[category] || ShoppingCart;
  };

  const getCategoryColor = (category: string) => {
    const colorMap: Record<string, string> = {
      food_dining: "text-error bg-error/20",
      income: "text-success bg-success/20",
      transportation: "text-warning bg-warning/20",
      entertainment: "text-purple-500 bg-purple-500/20",
      shopping: "text-blue-500 bg-blue-500/20",
    };
    
    return colorMap[category] || "text-gray-500 bg-gray-500/20";
  };

  const formatCurrency = (amount: string) => {
    const num = parseFloat(amount);
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(num);
  };

  const formatCategory = (category: string) => {
    return category.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="bg-surface rounded-xl p-6 border border-gray-700">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-text-primary">Recent Transactions</h3>
        <Link href="/transactions">
          <Button variant="ghost" className="text-primary hover:text-primary/80">
            View All
            <ArrowRight className="h-4 w-4 ml-1" />
          </Button>
        </Link>
      </div>

      <div className="space-y-4">
        {transactions.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-text-secondary">No transactions found</p>
          </div>
        ) : (
          transactions.map((transaction) => {
            const Icon = getCategoryIcon(transaction.category);
            const colorClasses = getCategoryColor(transaction.category);
            const isCredit = transaction.type === "credit";
            
            return (
              <div key={transaction.id} className="flex items-center justify-between p-3 bg-background rounded-lg">
                <div className="flex items-center">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center mr-3 ${colorClasses}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-medium text-text-primary">{transaction.description}</h4>
                    <p className="text-text-secondary text-sm">{formatCategory(transaction.category)}</p>
                    <p className="text-text-secondary text-xs">{formatDate(transaction.transactionDate)}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-semibold ${isCredit ? 'text-success' : 'text-error'}`}>
                    {isCredit ? '+' : '-'}{formatCurrency(transaction.amount)}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
