import { useState } from "react";
import { Button } from "@/components/ui/button";
import { University, Plus } from "lucide-react";
import AddAccountDialog from "./dialogs/AddAccountDialog";
import type { BankAccount } from "@shared/schema";

interface BankAccountsListProps {
  accounts: BankAccount[];
}

export default function BankAccountsList({ accounts }: BankAccountsListProps) {
  const [showAddDialog, setShowAddDialog] = useState(false);

  const formatCurrency = (amount: string) => {
    const num = parseFloat(amount);
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(num);
  };

  const getBankColor = (bankName: string) => {
    const colors: Record<string, string> = {
      'HDFC': 'text-blue-500',
      'ICICI': 'text-orange-500',
      'SBI': 'text-blue-600',
      'Axis': 'text-red-500',
      'Kotak': 'text-red-600',
      'IndusInd': 'text-purple-500',
    };
    
    const bank = Object.keys(colors).find(key => 
      bankName.toUpperCase().includes(key.toUpperCase())
    );
    
    return bank ? colors[bank] : 'text-primary';
  };

  return (
    <div className="bg-surface rounded-xl p-6 border border-gray-700">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-text-primary">Bank Accounts</h3>
        <Button 
          onClick={() => setShowAddDialog(true)}
          className="bg-primary hover:bg-primary/90 text-white"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Account
        </Button>
      </div>
      
      <div className="space-y-4">
        {accounts.length === 0 ? (
          <div className="text-center py-8">
            <University className="h-12 w-12 text-text-secondary mx-auto mb-4" />
            <p className="text-text-secondary">No bank accounts connected</p>
            <p className="text-text-secondary text-sm">Add your first account to get started</p>
          </div>
        ) : (
          accounts.map((account) => (
            <div 
              key={account.id} 
              className="flex items-center justify-between p-4 bg-background rounded-lg border border-gray-600"
            >
              <div className="flex items-center">
                <div className={`w-12 h-12 ${getBankColor(account.bankName)}/20 rounded-lg flex items-center justify-center mr-4`}>
                  <University className={`${getBankColor(account.bankName)} h-6 w-6`} />
                </div>
                <div>
                  <h4 className="font-semibold text-text-primary">{account.bankName}</h4>
                  <p className="text-text-secondary text-sm">****{account.accountNumber.slice(-4)}</p>
                  {account.isPrimary && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary/20 text-primary mt-1">
                      Primary
                    </span>
                  )}
                </div>
              </div>
              <div className="text-right">
                <p className="text-xl font-bold text-text-primary">{formatCurrency(account.balance)}</p>
                <p className="text-text-secondary text-sm">Available</p>
              </div>
            </div>
          ))
        )}
      </div>

      <AddAccountDialog 
        open={showAddDialog} 
        onOpenChange={setShowAddDialog} 
      />
    </div>
  );
}
