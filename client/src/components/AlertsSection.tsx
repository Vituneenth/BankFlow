import { AlertTriangle, TrendingUp, Bell } from "lucide-react";
import type { Alert } from "@shared/schema";

interface AlertsSectionProps {
  alerts: Alert[];
}

export default function AlertsSection({ alerts }: AlertsSectionProps) {
  const getAlertIcon = (type: string) => {
    const iconMap: Record<string, any> = {
      limit_alert: AlertTriangle,
      credit_alert: TrendingUp,
      bill_reminder: Bell,
    };
    
    return iconMap[type] || Bell;
  };

  const getAlertStyle = (type: string) => {
    const styleMap: Record<string, string> = {
      limit_alert: "bg-error/10 border-error/30 text-error",
      credit_alert: "bg-success/10 border-success/30 text-success",
      bill_reminder: "bg-warning/10 border-warning/30 text-warning",
    };
    
    return styleMap[type] || "bg-gray-500/10 border-gray-500/30 text-gray-500";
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

  return (
    <div className="bg-surface rounded-xl p-6 border border-gray-700">
      <h3 className="text-xl font-bold text-text-primary mb-6">Recent Alerts</h3>
      
      <div className="space-y-4">
        {alerts.length === 0 ? (
          <div className="text-center py-8">
            <Bell className="h-12 w-12 text-text-secondary mx-auto mb-4" />
            <p className="text-text-secondary">No alerts</p>
            <p className="text-text-secondary text-sm">You're all caught up!</p>
          </div>
        ) : (
          alerts.map((alert) => {
            const Icon = getAlertIcon(alert.type);
            const styleClasses = getAlertStyle(alert.type);
            
            return (
              <div key={alert.id} className={`flex items-start p-4 border rounded-lg ${styleClasses}`}>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center mr-3 mt-1 ${styleClasses.replace(/text-/, 'bg-').replace(/bg-/, 'bg-').replace(/\/10/, '/20')}`}>
                  <Icon className="text-sm h-4 w-4" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold">{alert.title}</h4>
                  <p className="text-sm mt-1 opacity-80">{alert.message}</p>
                  <p className="text-xs mt-2 opacity-60">{formatDate(alert.createdAt)}</p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
