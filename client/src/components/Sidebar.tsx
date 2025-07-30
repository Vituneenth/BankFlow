import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { User as UserType } from "@shared/schema";
import { 
  University, 
  LayoutDashboard, 
  CreditCard, 
  ArrowLeftRight, 
  TrendingUp, 
  Receipt, 
  User,
  LogOut,
  X,
  Link as LinkIcon
} from "lucide-react";

interface SidebarProps {
  onClose?: () => void;
}

export default function Sidebar({ onClose }: SidebarProps) {
  const [location] = useLocation();
  const { user } = useAuth();

  const navigation = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "Bank Accounts", href: "/accounts", icon: CreditCard },
    { name: "Bank Integration", href: "/banks", icon: LinkIcon },
    { name: "Transactions", href: "/transactions", icon: ArrowLeftRight },
    { name: "Insights", href: "/insights", icon: TrendingUp },
    { name: "Bills & Subscriptions", href: "/bills", icon: Receipt },
    { name: "Profile", href: "/profile", icon: User },
  ];

  const getAge = () => {
    if (!(user as UserType)?.dateOfBirth) return null;
    const birthDate = new Date((user as UserType).dateOfBirth!);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const getInitials = () => {
    if ((user as UserType)?.firstName && (user as UserType)?.lastName) {
      return `${(user as UserType).firstName!.charAt(0)}${(user as UserType).lastName!.charAt(0)}`.toUpperCase();
    }
    return (user as UserType)?.email?.charAt(0).toUpperCase() || "U";
  };

  return (
    <div className="flex flex-col flex-grow bg-surface border-r border-gray-700 w-64">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-700">
        <div className="flex items-center">
          <University className="text-primary text-2xl mr-3" />
          <h1 className="text-xl font-bold text-text-primary">MultiBank Insight</h1>
        </div>
        {onClose && (
          <Button variant="ghost" size="sm" onClick={onClose} className="text-text-primary">
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-4 space-y-2">
        {navigation.map((item) => {
          const isActive = location === item.href;
          const Icon = item.icon;
          
          return (
            <Link key={item.name} href={item.href}>
              <a 
                className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg group transition-colors ${
                  isActive 
                    ? "text-text-primary bg-primary/20 text-primary" 
                    : "text-text-secondary hover:text-text-primary hover:bg-gray-700"
                }`}
                onClick={onClose}
              >
                <Icon className={`mr-3 h-5 w-5 ${isActive ? "text-primary" : ""}`} />
                {item.name}
              </a>
            </Link>
          );
        })}
      </nav>

      {/* User Profile */}
      <div className="px-4 py-4 border-t border-gray-700">
        <div className="flex items-center mb-4">
          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
            <span className="text-sm font-medium text-white">{getInitials()}</span>
          </div>
          <div className="ml-3">
            <p className="text-sm font-medium text-text-primary">
              {(user as UserType)?.firstName && (user as UserType)?.lastName 
                ? `${(user as UserType).firstName} ${(user as UserType).lastName}` 
                : (user as UserType)?.email || "User"}
            </p>
            {getAge() && (
              <p className="text-xs text-text-secondary">Age: {getAge()}</p>
            )}
          </div>
        </div>
        
        <Button 
          variant="ghost" 
          size="sm" 
          className="w-full justify-start text-text-secondary hover:text-text-primary"
          onClick={() => window.location.href = '/api/logout'}
        >
          <LogOut className="mr-2 h-4 w-4" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}
