import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  CreditCard, 
  ArrowLeftRight, 
  TrendingUp, 
  User 
} from "lucide-react";

export default function MobileNav() {
  const [location] = useLocation();

  const navigation = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "Accounts", href: "/accounts", icon: CreditCard },
    { name: "Transactions", href: "/transactions", icon: ArrowLeftRight },
    { name: "Insights", href: "/insights", icon: TrendingUp },
    { name: "Profile", href: "/profile", icon: User },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-surface border-t border-gray-700 z-40">
      <div className="grid grid-cols-5 py-2">
        {navigation.map((item) => {
          const isActive = location === item.href;
          const Icon = item.icon;
          
          return (
            <Link key={item.name} href={item.href}>
              <a className={`flex flex-col items-center py-2 px-1 ${
                isActive ? "text-primary" : "text-text-secondary"
              }`}>
                <Icon className="h-5 w-5" />
                <span className="text-xs mt-1">{item.name}</span>
              </a>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
