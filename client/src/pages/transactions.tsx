import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Search, 
  Filter, 
  Download,
  ArrowUpDown,
  ShoppingCart,
  DollarSign,
  Car,
  Film,
  Receipt,
  Stethoscope,
  GraduationCap,
  Plane,
  TrendingUp,
  ArrowLeftRight,
  MoreHorizontal
} from "lucide-react";
import type { Transaction, BankAccount } from "@shared/schema";

export default function Transactions() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAccount, setSelectedAccount] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedType, setSelectedType] = useState<string>("all");

  const { data: transactions, isLoading: transactionsLoading } = useQuery({
    queryKey: ["/api/transactions"],
  });

  const { data: accounts } = useQuery({
    queryKey: ["/api/bank-accounts"],
  });

  const getCategoryIcon = (category: string) => {
    const iconMap: Record<string, any> = {
      food_dining: ShoppingCart,
      income: DollarSign,
      transportation: Car,
      entertainment: Film,
      bills_utilities: Receipt,
      healthcare: Stethoscope,
      education: GraduationCap,
      travel: Plane,
      investment: TrendingUp,
      transfer: ArrowLeftRight,
      shopping: ShoppingCart,
      other: MoreHorizontal,
    };
    
    return iconMap[category] || MoreHorizontal;
  };

  const getCategoryColor = (category: string) => {
    const colorMap: Record<string, string> = {
      food_dining: "text-error bg-error/20",
      income: "text-success bg-success/20",
      transportation: "text-warning bg-warning/20",
      entertainment: "text-purple-500 bg-purple-500/20",
      bills_utilities: "text-blue-500 bg-blue-500/20",
      healthcare: "text-green-500 bg-green-500/20",
      education: "text-indigo-500 bg-indigo-500/20",
      travel: "text-pink-500 bg-pink-500/20",
      investment: "text-emerald-500 bg-emerald-500/20",
      transfer: "text-gray-500 bg-gray-500/20",
      shopping: "text-blue-600 bg-blue-600/20",
      other: "text-gray-400 bg-gray-400/20",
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
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getAccountName = (accountId: string) => {
    const account = accounts?.find((acc: BankAccount) => acc.id === accountId);
    return account ? `${account.bankName} ****${account.accountNumber.slice(-4)}` : "Unknown Account";
  };

  const filteredTransactions = transactions?.filter((transaction: Transaction) => {
    const matchesSearch = transaction.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesAccount = selectedAccount === "all" || transaction.accountId === selectedAccount;
    const matchesCategory = selectedCategory === "all" || transaction.category === selectedCategory;
    const matchesType = selectedType === "all" || transaction.type === selectedType;
    
    return matchesSearch && matchesAccount && matchesCategory && matchesType;
  }) || [];

  const totalCredits = filteredTransactions
    .filter((t: Transaction) => t.type === "credit")
    .reduce((sum: number, t: Transaction) => sum + parseFloat(t.amount), 0);

  const totalDebits = filteredTransactions
    .filter((t: Transaction) => t.type === "debit")
    .reduce((sum: number, t: Transaction) => sum + parseFloat(t.amount), 0);

  if (transactionsLoading) {
    return (
      <div className="space-y-6 pb-20 lg:pb-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="h-8 bg-gray-700 rounded w-48 animate-pulse"></div>
            <div className="h-4 bg-gray-700 rounded w-32 mt-2 animate-pulse"></div>
          </div>
        </div>
        <div className="grid gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-20 bg-surface rounded-xl animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20 lg:pb-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-text-primary">Transactions</h1>
          <p className="text-text-secondary mt-2">
            View and filter your transaction history
          </p>
        </div>
        <Button variant="outline" className="border-gray-600 text-text-primary">
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-surface border-gray-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text-secondary text-sm">Total Transactions</p>
                <p className="text-2xl font-bold text-text-primary">{filteredTransactions.length}</p>
              </div>
              <div className="bg-primary/20 p-3 rounded-lg">
                <ArrowLeftRight className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-surface border-gray-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text-secondary text-sm">Total Credits</p>
                <p className="text-2xl font-bold text-success">{formatCurrency(totalCredits.toString())}</p>
              </div>
              <div className="bg-success/20 p-3 rounded-lg">
                <TrendingUp className="h-6 w-6 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-surface border-gray-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text-secondary text-sm">Total Debits</p>
                <p className="text-2xl font-bold text-error">{formatCurrency(totalDebits.toString())}</p>
              </div>
              <div className="bg-error/20 p-3 rounded-lg">
                <ArrowUpDown className="h-6 w-6 text-error" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-surface border-gray-700">
        <CardHeader>
          <CardTitle className="text-text-primary flex items-center">
            <Filter className="h-5 w-5 mr-2" />
            Filter Transactions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-text-secondary" />
              <Input
                placeholder="Search transactions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-background border-gray-600 text-text-primary"
              />
            </div>

            <Select value={selectedAccount} onValueChange={setSelectedAccount}>
              <SelectTrigger className="bg-background border-gray-600 text-text-primary">
                <SelectValue placeholder="All Accounts" />
              </SelectTrigger>
              <SelectContent className="bg-surface border-gray-600">
                <SelectItem value="all" className="text-text-primary">All Accounts</SelectItem>
                {accounts?.map((account: BankAccount) => (
                  <SelectItem key={account.id} value={account.id} className="text-text-primary">
                    {account.bankName} ****{account.accountNumber.slice(-4)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="bg-background border-gray-600 text-text-primary">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent className="bg-surface border-gray-600">
                <SelectItem value="all" className="text-text-primary">All Categories</SelectItem>
                <SelectItem value="food_dining" className="text-text-primary">Food & Dining</SelectItem>
                <SelectItem value="transportation" className="text-text-primary">Transportation</SelectItem>
                <SelectItem value="shopping" className="text-text-primary">Shopping</SelectItem>
                <SelectItem value="entertainment" className="text-text-primary">Entertainment</SelectItem>
                <SelectItem value="bills_utilities" className="text-text-primary">Bills & Utilities</SelectItem>
                <SelectItem value="healthcare" className="text-text-primary">Healthcare</SelectItem>
                <SelectItem value="education" className="text-text-primary">Education</SelectItem>
                <SelectItem value="travel" className="text-text-primary">Travel</SelectItem>
                <SelectItem value="investment" className="text-text-primary">Investment</SelectItem>
                <SelectItem value="income" className="text-text-primary">Income</SelectItem>
                <SelectItem value="transfer" className="text-text-primary">Transfer</SelectItem>
                <SelectItem value="other" className="text-text-primary">Other</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="bg-background border-gray-600 text-text-primary">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent className="bg-surface border-gray-600">
                <SelectItem value="all" className="text-text-primary">All Types</SelectItem>
                <SelectItem value="credit" className="text-text-primary">Credits</SelectItem>
                <SelectItem value="debit" className="text-text-primary">Debits</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Transactions List */}
      <Card className="bg-surface border-gray-700">
        <CardHeader>
          <CardTitle className="text-text-primary">Transaction History</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredTransactions.length === 0 ? (
            <div className="text-center py-12">
              <ArrowLeftRight className="h-16 w-16 text-text-secondary mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-text-primary mb-2">No Transactions Found</h3>
              <p className="text-text-secondary">
                {transactions?.length === 0 
                  ? "No transactions have been recorded yet."
                  : "Try adjusting your search or filter criteria."
                }
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTransactions.map((transaction: Transaction) => {
                const Icon = getCategoryIcon(transaction.category);
                const colorClasses = getCategoryColor(transaction.category);
                const isCredit = transaction.type === "credit";
                
                return (
                  <div key={transaction.id} className="flex items-center justify-between p-4 bg-background rounded-lg border border-gray-600 hover:border-gray-500 transition-colors">
                    <div className="flex items-center space-x-4">
                      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${colorClasses}`}>
                        <Icon className="h-6 w-6" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-text-primary">{transaction.description}</h4>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="border-gray-600 text-text-secondary">
                            {formatCategory(transaction.category)}
                          </Badge>
                          <Badge 
                            variant={isCredit ? "default" : "destructive"}
                            className={isCredit ? "bg-success/20 text-success border-success/30" : "bg-error/20 text-error border-error/30"}
                          >
                            {isCredit ? "Credit" : "Debit"}
                          </Badge>
                        </div>
                        <p className="text-text-secondary text-sm mt-1">
                          {getAccountName(transaction.accountId)}
                        </p>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <p className={`text-xl font-bold ${isCredit ? 'text-success' : 'text-error'}`}>
                        {isCredit ? '+' : '-'}{formatCurrency(transaction.amount)}
                      </p>
                      <p className="text-text-secondary text-sm">{formatDate(transaction.transactionDate)}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
