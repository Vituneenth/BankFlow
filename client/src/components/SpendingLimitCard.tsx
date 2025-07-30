import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";
import EditLimitDialog from "./dialogs/EditLimitDialog";

interface SpendingLimitCardProps {
  limitAmount: string;
  currentSpent: string;
}

export default function SpendingLimitCard({ limitAmount, currentSpent }: SpendingLimitCardProps) {
  const [showEditDialog, setShowEditDialog] = useState(false);

  const limit = parseFloat(limitAmount);
  const spent = parseFloat(currentSpent);
  const percentage = limit > 0 ? Math.round((spent / limit) * 100) : 0;
  const remaining = limit - spent;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getCircleColor = () => {
    if (percentage >= 100) return "#F44336";
    if (percentage >= 90) return "#FF5722";
    if (percentage >= 75) return "#FF9800";
    return "#4CAF50";
  };

  const getAlertLevel = () => {
    if (percentage >= 100) return { color: "text-error", bg: "bg-error/10", border: "border-error/30", message: "100% limit reached" };
    if (percentage >= 90) return { color: "text-error", bg: "bg-error/10", border: "border-error/30", message: "90% limit reached" };
    if (percentage >= 75) return { color: "text-warning", bg: "bg-warning/10", border: "border-warning/30", message: "75% limit reached" };
    return null;
  };

  const alert = getAlertLevel();
  const circumference = 2 * Math.PI * 40;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="bg-surface rounded-xl p-6 border border-gray-700">
      <h3 className="text-xl font-bold text-text-primary mb-6">Monthly Limit</h3>
      
      <div className="space-y-4">
        <div className="text-center">
          <div className="relative w-32 h-32 mx-auto mb-4">
            <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
              <circle 
                cx="50" 
                cy="50" 
                r="40" 
                stroke="#374151" 
                strokeWidth="8" 
                fill="none"
              />
              <circle 
                cx="50" 
                cy="50" 
                r="40" 
                stroke={getCircleColor()} 
                strokeWidth="8" 
                fill="none" 
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-300"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-2xl font-bold" style={{ color: getCircleColor() }}>
                {percentage}%
              </span>
            </div>
          </div>
          <p className="text-text-secondary text-sm">of monthly limit used</p>
        </div>

        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-text-secondary">Spent</span>
            <span className="text-text-primary font-medium">{formatCurrency(spent)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-secondary">Limit</span>
            <span className="text-text-primary font-medium">{formatCurrency(limit)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-secondary">Remaining</span>
            <span className={`font-medium ${remaining < 0 ? 'text-error' : 'text-text-primary'}`}>
              {formatCurrency(remaining)}
            </span>
          </div>
        </div>

        {alert && (
          <div className={`${alert.bg} ${alert.border} border rounded-lg p-3`}>
            <div className="flex items-center">
              <AlertTriangle className={`${alert.color} mr-2 h-4 w-4`} />
              <span className={`${alert.color} text-sm font-medium`}>{alert.message}</span>
            </div>
          </div>
        )}

        <Button 
          onClick={() => setShowEditDialog(true)}
          variant="secondary"
          className="w-full"
        >
          Edit Limit
        </Button>
      </div>

      <EditLimitDialog 
        open={showEditDialog} 
        onOpenChange={setShowEditDialog}
        currentLimit={limitAmount}
      />
    </div>
  );
}
