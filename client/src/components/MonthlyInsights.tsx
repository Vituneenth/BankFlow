interface MonthlyInsightsProps {
  spendingData: { category: string; total: string }[];
  totalIncome: string;
}

export default function MonthlyInsights({ spendingData, totalIncome }: MonthlyInsightsProps) {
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

  const getCategoryColor = (category: string) => {
    const colorMap: Record<string, string> = {
      food_dining: "bg-error",
      transportation: "bg-warning",
      shopping: "bg-primary",
      entertainment: "bg-purple-500",
      bills_utilities: "bg-blue-500",
      healthcare: "bg-green-500",
    };
    
    return colorMap[category] || "bg-gray-500";
  };

  const topCategories = spendingData
    .sort((a, b) => parseFloat(b.total) - parseFloat(a.total))
    .slice(0, 3);

  const totalSpent = spendingData.reduce((sum, cat) => sum + parseFloat(cat.total), 0);
  const predictedNextWeek = Math.round(totalSpent * 0.25);

  return (
    <div className="bg-surface rounded-xl p-6 border border-gray-700">
      <h3 className="text-xl font-bold text-text-primary mb-6">Monthly Insights</h3>
      
      <div className="space-y-6">
        {/* Spending by Category */}
        <div>
          <h4 className="font-semibold text-text-primary mb-3">Top Spending Categories</h4>
          <div className="space-y-3">
            {topCategories.length === 0 ? (
              <p className="text-text-secondary text-sm">No spending data available</p>
            ) : (
              topCategories.map((category) => (
                <div key={category.category} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className={`w-3 h-3 rounded-full mr-3 ${getCategoryColor(category.category)}`}></div>
                    <span className="text-text-secondary">{formatCategory(category.category)}</span>
                  </div>
                  <span className="text-text-primary font-medium">{formatCurrency(category.total)}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Predicted Expenses */}
        <div>
          <h4 className="font-semibold text-text-primary mb-3">Upcoming Predictions</h4>
          <div className="bg-background rounded-lg p-4">
            <p className="text-text-secondary text-sm mb-2">Based on your spending patterns:</p>
            <p className="text-text-primary">
              You're likely to spend <span className="font-semibold text-warning">{formatCurrency(predictedNextWeek.toString())}</span> in the next week
            </p>
          </div>
        </div>

        {/* Bills & Subscriptions */}
        <div>
          <h4 className="font-semibold text-text-primary mb-3">Upcoming Bills</h4>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-text-secondary">Amazon Prime</span>
              <span className="text-text-primary">₹1,499 - Dec 20</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-text-secondary">Electricity Bill</span>
              <span className="text-text-primary">~₹2,800 - Dec 25</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
