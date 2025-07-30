import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  TrendingUp, 
  TrendingDown, 
  PieChart, 
  Calendar,
  Target,
  AlertTriangle,
  Lightbulb,
  CreditCard,
  ShoppingCart,
  Car,
  Film,
  Receipt,
  BarChart3
} from "lucide-react";
import { PieChart as RechartsPie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";

export default function Insights() {
  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ["/api/dashboard/summary"],
  });

  const formatCurrency = (amount: string | number) => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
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

  const getCategoryIcon = (category: string) => {
    const iconMap: Record<string, any> = {
      food_dining: ShoppingCart,
      transportation: Car,
      entertainment: Film,
      bills_utilities: Receipt,
      shopping: CreditCard,
    };
    
    return iconMap[category] || CreditCard;
  };

  const getCategoryColor = (index: number) => {
    const colors = ['#F44336', '#FF9800', '#2196F3', '#4CAF50', '#9C27B0', '#FF5722'];
    return colors[index % colors.length];
  };

  if (isLoading) {
    return (
      <div className="space-y-6 pb-20 lg:pb-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-64 bg-surface rounded-xl animate-pulse border border-gray-700"></div>
          ))}
        </div>
      </div>
    );
  }

  const spendingData = dashboardData?.monthlySpending || [];
  const totalIncome = parseFloat(dashboardData?.monthlyIncome || "0");
  const totalExpenses = parseFloat(dashboardData?.monthlyExpenses || "0");
  const savingsAmount = totalIncome - totalExpenses;
  const savingsRate = parseFloat(dashboardData?.savingsRate?.replace('%', '') || "0");

  // Prepare chart data
  const pieChartData = spendingData.map((item: any, index: number) => ({
    name: formatCategory(item.category),
    value: parseFloat(item.total),
    color: getCategoryColor(index),
  }));

  const barChartData = spendingData.map((item: any) => ({
    category: formatCategory(item.category).split(' ')[0],
    amount: parseFloat(item.total),
  }));

  // Financial health insights
  const getFinancialHealthScore = () => {
    let score = 0;
    if (savingsRate >= 20) score += 30;
    else if (savingsRate >= 10) score += 20;
    else if (savingsRate >= 5) score += 10;

    if (totalExpenses > 0 && totalIncome > totalExpenses) score += 30;
    if (spendingData.length <= 5) score += 20; // Diverse spending
    score += 20; // Base score for having data
    
    return Math.min(score, 100);
  };

  const healthScore = getFinancialHealthScore();
  const getHealthColor = (score: number) => {
    if (score >= 80) return "text-success";
    if (score >= 60) return "text-warning";
    return "text-error";
  };

  const insights = [
    {
      type: "savings",
      title: "Savings Goal",
      description: savingsRate >= 20 
        ? "Excellent! You're saving above the recommended 20%." 
        : savingsRate >= 10 
        ? "Good progress! Try to increase savings to 20% of income."
        : "Consider increasing your savings rate to at least 10% of income.",
      icon: Target,
      color: savingsRate >= 20 ? "text-success" : savingsRate >= 10 ? "text-warning" : "text-error",
    },
    {
      type: "spending",
      title: "Top Spending Category",
      description: spendingData.length > 0 
        ? `${formatCategory(spendingData[0]?.category)} is your highest expense category.`
        : "No spending data available.",
      icon: TrendingDown,
      color: "text-primary",
    },
    {
      type: "prediction",
      title: "Next Week Prediction",
      description: `Based on patterns, you may spend ${formatCurrency((totalExpenses * 0.25).toString())} next week.`,
      icon: Lightbulb,
      color: "text-warning",
    },
  ];

  return (
    <div className="space-y-6 pb-20 lg:pb-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-text-primary">Financial Insights</h1>
        <p className="text-text-secondary mt-2">
          Understand your spending patterns and financial health
        </p>
      </div>

      {/* Financial Health Score */}
      <Card className="bg-surface border-gray-700">
        <CardHeader>
          <CardTitle className="text-text-primary flex items-center">
            <BarChart3 className="h-5 w-5 mr-2" />
            Financial Health Score
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center space-x-2">
                <span className={`text-4xl font-bold ${getHealthColor(healthScore)}`}>
                  {healthScore}
                </span>
                <span className="text-2xl text-text-secondary">/100</span>
              </div>
              <p className="text-text-secondary mt-2">
                {healthScore >= 80 ? "Excellent financial health!" :
                 healthScore >= 60 ? "Good financial health" :
                 "Room for improvement"}
              </p>
            </div>
            <div className="w-24 h-24 relative">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className={`w-20 h-20 rounded-full border-4 ${
                  healthScore >= 80 ? "border-success" :
                  healthScore >= 60 ? "border-warning" : "border-error"
                } flex items-center justify-center`}>
                  {healthScore >= 80 ? "💪" : healthScore >= 60 ? "👍" : "⚠️"}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-surface border-gray-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text-secondary text-sm">Monthly Savings</p>
                <p className={`text-2xl font-bold ${savingsAmount >= 0 ? 'text-success' : 'text-error'}`}>
                  {formatCurrency(savingsAmount.toString())}
                </p>
                <p className="text-text-secondary text-sm">
                  {savingsRate.toFixed(1)}% of income
                </p>
              </div>
              <div className={`p-3 rounded-lg ${savingsAmount >= 0 ? 'bg-success/20' : 'bg-error/20'}`}>
                {savingsAmount >= 0 ? 
                  <TrendingUp className="h-6 w-6 text-success" /> :
                  <TrendingDown className="h-6 w-6 text-error" />
                }
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-surface border-gray-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text-secondary text-sm">Spending Categories</p>
                <p className="text-2xl font-bold text-text-primary">{spendingData.length}</p>
                <p className="text-text-secondary text-sm">Active categories</p>
              </div>
              <div className="bg-primary/20 p-3 rounded-lg">
                <PieChart className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-surface border-gray-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text-secondary text-sm">Expense Ratio</p>
                <p className="text-2xl font-bold text-text-primary">
                  {totalIncome > 0 ? ((totalExpenses / totalIncome) * 100).toFixed(1) : "0"}%
                </p>
                <p className="text-text-secondary text-sm">Of total income</p>
              </div>
              <div className="bg-warning/20 p-3 rounded-lg">
                <Calendar className="h-6 w-6 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Spending by Category Pie Chart */}
        <Card className="bg-surface border-gray-700">
          <CardHeader>
            <CardTitle className="text-text-primary">Spending by Category</CardTitle>
          </CardHeader>
          <CardContent>
            {pieChartData.length === 0 ? (
              <div className="h-64 flex items-center justify-center">
                <p className="text-text-secondary">No spending data available</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <RechartsPie data={pieChartData}>
                  <PieChart>
                    {pieChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </PieChart>
                  <Tooltip 
                    formatter={(value: any) => formatCurrency(value)}
                    contentStyle={{
                      backgroundColor: 'var(--surface)',
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                      color: 'var(--text-primary)'
                    }}
                  />
                  <Legend />
                </RechartsPie>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Monthly Spending Trends */}
        <Card className="bg-surface border-gray-700">
          <CardHeader>
            <CardTitle className="text-text-primary">Category Comparison</CardTitle>
          </CardHeader>
          <CardContent>
            {barChartData.length === 0 ? (
              <div className="h-64 flex items-center justify-center">
                <p className="text-text-secondary">No spending data available</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={barChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis 
                    dataKey="category" 
                    stroke="#9CA3AF"
                    fontSize={12}
                  />
                  <YAxis 
                    stroke="#9CA3AF"
                    fontSize={12}
                    tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}K`}
                  />
                  <Tooltip 
                    formatter={(value: any) => [formatCurrency(value), "Amount"]}
                    contentStyle={{
                      backgroundColor: 'var(--surface)',
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                      color: 'var(--text-primary)'
                    }}
                  />
                  <Bar dataKey="amount" fill="#2196F3" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Top Spending Categories */}
      <Card className="bg-surface border-gray-700">
        <CardHeader>
          <CardTitle className="text-text-primary">Top Spending Categories</CardTitle>
        </CardHeader>
        <CardContent>
          {spendingData.length === 0 ? (
            <div className="text-center py-8">
              <PieChart className="h-12 w-12 text-text-secondary mx-auto mb-4" />
              <p className="text-text-secondary">No spending data available</p>
            </div>
          ) : (
            <div className="space-y-4">
              {spendingData.slice(0, 5).map((category: any, index: number) => {
                const Icon = getCategoryIcon(category.category);
                const percentage = totalExpenses > 0 ? ((parseFloat(category.total) / totalExpenses) * 100).toFixed(1) : "0";
                
                return (
                  <div key={category.category} className="flex items-center justify-between p-4 bg-background rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-medium text-text-primary">{formatCategory(category.category)}</h4>
                        <p className="text-text-secondary text-sm">{percentage}% of total spending</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-text-primary">{formatCurrency(category.total)}</p>
                      <Badge variant="outline" className="border-gray-600 text-text-secondary">
                        #{index + 1}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Financial Insights */}
      <Card className="bg-surface border-gray-700">
        <CardHeader>
          <CardTitle className="text-text-primary flex items-center">
            <Lightbulb className="h-5 w-5 mr-2" />
            Financial Insights & Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {insights.map((insight, index) => {
              const Icon = insight.icon;
              return (
                <div key={index} className="flex items-start p-4 bg-background rounded-lg">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center mr-4 ${insight.color.replace('text-', 'bg-')}/20`}>
                    <Icon className={`h-5 w-5 ${insight.color}`} />
                  </div>
                  <div>
                    <h4 className="font-semibold text-text-primary">{insight.title}</h4>
                    <p className="text-text-secondary mt-1">{insight.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
