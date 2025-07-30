import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { 
  University, 
  Plus, 
  Star, 
  Trash2, 
  MoreVertical,
  CreditCard,
  Building2
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import AddAccountDialog from "@/components/dialogs/AddAccountDialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { BankAccount } from "@shared/schema";

export default function Accounts() {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [deleteAccount, setDeleteAccount] = useState<BankAccount | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: accounts, isLoading } = useQuery({
    queryKey: ["/api/bank-accounts"],
  });

  const setPrimaryMutation = useMutation({
    mutationFn: async (accountId: string) => {
      return apiRequest("PATCH", `/api/bank-accounts/${accountId}/primary`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bank-accounts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/summary"] });
      toast({
        title: "Success",
        description: "Primary account updated successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to set primary account",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (accountId: string) => {
      return apiRequest("DELETE", `/api/bank-accounts/${accountId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bank-accounts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/summary"] });
      toast({
        title: "Success",
        description: "Account deleted successfully",
      });
      setDeleteAccount(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete account",
        variant: "destructive",
      });
    },
  });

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
      'HDFC': 'text-blue-500 bg-blue-500/20',
      'ICICI': 'text-orange-500 bg-orange-500/20',
      'SBI': 'text-blue-600 bg-blue-600/20',
      'Axis': 'text-red-500 bg-red-500/20',
      'Kotak': 'text-red-600 bg-red-600/20',
      'IndusInd': 'text-purple-500 bg-purple-500/20',
    };
    
    const bank = Object.keys(colors).find(key => 
      bankName.toUpperCase().includes(key.toUpperCase())
    );
    
    return bank ? colors[bank] : 'text-primary bg-primary/20';
  };

  const totalBalance = accounts?.reduce((sum: number, account: BankAccount) => 
    sum + parseFloat(account.balance), 0) || 0;

  if (isLoading) {
    return (
      <div className="space-y-6 pb-20 lg:pb-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="h-8 bg-gray-700 rounded w-48 animate-pulse"></div>
            <div className="h-4 bg-gray-700 rounded w-32 mt-2 animate-pulse"></div>
          </div>
        </div>
        <div className="grid gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-32 bg-surface rounded-xl animate-pulse"></div>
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
          <h1 className="text-3xl font-bold text-text-primary">Bank Accounts</h1>
          <p className="text-text-secondary mt-2">
            Manage your connected bank accounts and balances
          </p>
        </div>
        <Button 
          onClick={() => setShowAddDialog(true)}
          className="bg-primary hover:bg-primary/90 text-white"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Account
        </Button>
      </div>

      {/* Summary Card */}
      <Card className="bg-surface border-gray-700">
        <CardHeader>
          <CardTitle className="text-text-primary flex items-center">
            <Building2 className="h-5 w-5 mr-2" />
            Account Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-text-secondary text-sm">Total Accounts</p>
              <p className="text-2xl font-bold text-text-primary">{accounts?.length || 0}</p>
            </div>
            <div className="text-center">
              <p className="text-text-secondary text-sm">Total Balance</p>
              <p className="text-2xl font-bold text-success">{formatCurrency(totalBalance.toString())}</p>
            </div>
            <div className="text-center">
              <p className="text-text-secondary text-sm">Primary Account</p>
              <p className="text-lg font-semibold text-text-primary">
                {accounts?.find((acc: BankAccount) => acc.isPrimary)?.bankName || "None"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Accounts List */}
      <div className="space-y-4">
        {!accounts || accounts.length === 0 ? (
          <Card className="bg-surface border-gray-700">
            <CardContent className="text-center py-12">
              <University className="h-16 w-16 text-text-secondary mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-text-primary mb-2">No Bank Accounts</h3>
              <p className="text-text-secondary mb-6">
                Get started by connecting your first bank account to track your finances.
              </p>
              <Button 
                onClick={() => setShowAddDialog(true)}
                className="bg-primary hover:bg-primary/90 text-white"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Account
              </Button>
            </CardContent>
          </Card>
        ) : (
          accounts.map((account: BankAccount) => {
            const colorClasses = getBankColor(account.bankName);
            const [textColor, bgColor] = colorClasses.split(' ');
            
            return (
              <Card key={account.id} className="bg-surface border-gray-700 hover:border-gray-600 transition-colors">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className={`w-16 h-16 rounded-lg flex items-center justify-center ${bgColor}`}>
                        <University className={`h-8 w-8 ${textColor}`} />
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <h3 className="text-xl font-semibold text-text-primary">{account.bankName}</h3>
                          {account.isPrimary && (
                            <Badge variant="secondary" className="bg-primary/20 text-primary border-primary/30">
                              <Star className="h-3 w-3 mr-1" />
                              Primary
                            </Badge>
                          )}
                        </div>
                        <p className="text-text-secondary">{account.accountHolderName}</p>
                        <p className="text-text-secondary text-sm">
                          <CreditCard className="h-4 w-4 inline mr-1" />
                          ****{account.accountNumber.slice(-4)} • {account.accountType.toUpperCase()}
                        </p>
                        <p className="text-text-secondary text-sm">IFSC: {account.ifscCode}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <p className="text-text-secondary text-sm">Available Balance</p>
                        <p className="text-2xl font-bold text-text-primary">{formatCurrency(account.balance)}</p>
                      </div>
                      
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="text-text-secondary">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="bg-surface border-gray-600">
                          {!account.isPrimary && (
                            <DropdownMenuItem 
                              onClick={() => setPrimaryMutation.mutate(account.id)}
                              className="text-text-primary hover:bg-gray-700"
                            >
                              <Star className="h-4 w-4 mr-2" />
                              Set as Primary
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem 
                            onClick={() => setDeleteAccount(account)}
                            className="text-error hover:bg-error/10"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete Account
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Add Account Dialog */}
      <AddAccountDialog 
        open={showAddDialog} 
        onOpenChange={setShowAddDialog} 
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteAccount} onOpenChange={() => setDeleteAccount(null)}>
        <AlertDialogContent className="bg-surface border-gray-700">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-text-primary">Delete Bank Account</AlertDialogTitle>
            <AlertDialogDescription className="text-text-secondary">
              Are you sure you want to delete {deleteAccount?.bankName} account ending in ****{deleteAccount?.accountNumber.slice(-4)}? 
              This action cannot be undone and will remove all associated transaction history.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-gray-600 text-text-primary">Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => deleteAccount && deleteMutation.mutate(deleteAccount.id)}
              className="bg-error hover:bg-error/90 text-white"
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete Account"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
