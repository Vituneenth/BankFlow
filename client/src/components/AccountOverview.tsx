import { Wallet, TrendingUp, TrendingDown, PiggyBank } from "lucide-react";

interface AccountOverviewProps {
  data: {
    totalBalance: string;
    monthlyIncome: string;
    monthlyExpenses: string;
    savingsRate: string;
  };
}

export default function AccountOverview({ data }: AccountOverviewProps) {
  const formatCurrency = (amount: string) => {
    const num = parseFloat(amount);
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(num);
  };

  const cards = [
    {
      title: "Total Balance",
      value: formatCurrency(data.totalBalance),
      icon: Wallet,
      iconBg: "bg-success/20",
      iconColor: "text-success",
      change: "+5.2%",
      changeText: "from last month",
      changeColor: "text-success",
    },
    {
      title: "Monthly Income",
      value: formatCurrency(data.monthlyIncome),
      icon: TrendingUp,
      iconBg: "bg-success/20",
      iconColor: "text-success",
      change: "+2.1%",
      changeText: "vs last month",
      changeColor: "text-success",
    },
    {
      title: "Monthly Expenses",
      value: formatCurrency(data.monthlyExpenses),
      icon: TrendingDown,
      iconBg: "bg-error/20",
      iconColor: "text-error",
      change: "+8.4%",
      changeText: "from last month",
      changeColor: "text-error",
    },
    {
      title: "Savings Rate",
      value: data.savingsRate,
      icon: PiggyBank,
      iconBg: "bg-primary/20",
      iconColor: "text-primary",
      change: "Target: 35%",
      changeText: "",
      changeColor: "text-text-secondary",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <div key={index} className="bg-surface rounded-xl p-6 border border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text-secondary text-sm font-medium">{card.title}</p>
                <p className="text-2xl font-bold text-text-primary mt-1">{card.value}</p>
              </div>
              <div className={`${card.iconBg} p-3 rounded-lg`}>
                <Icon className={`${card.iconColor} text-xl h-6 w-6`} />
              </div>
            </div>
            <div className="flex items-center mt-4">
              <span className={`${card.changeColor} text-sm font-medium`}>
                {card.change}
              </span>
              {card.changeText && (
                <span className="text-text-secondary text-sm ml-2">{card.changeText}</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
