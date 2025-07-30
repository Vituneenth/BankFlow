import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Building2, CreditCard, Link as LinkIcon, Plus, RefreshCw, Shield, Smartphone, CheckCircle, XCircle, Clock, AlertCircle } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import type { BankAccount, BankSyncSession, CustomBank } from "@shared/schema";

interface SupportedBank {
  code: string;
  name: string;
  aaSupported: boolean;
}

interface BankConnectionForm {
  bankCode: string;
  accountNumber: string;
  ifscCode: string;
  mobileNumber: string;
  accountId: string;
}

interface CustomBankForm {
  bankName: string;
  ifscCode: string;
  branchName: string;
  bankCode: string;
  contactInfo: string;
}

const statusIcons = {
  pending: <Clock className="h-4 w-4 text-yellow-500" />,
  consent_pending: <AlertCircle className="h-4 w-4 text-blue-500" />,
  syncing: <RefreshCw className="h-4 w-4 text-blue-500 animate-spin" />,
  completed: <CheckCircle className="h-4 w-4 text-green-500" />,
  failed: <XCircle className="h-4 w-4 text-red-500" />,
  consent_denied: <XCircle className="h-4 w-4 text-red-500" />,
};

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
  consent_pending: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  syncing: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  completed: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  failed: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
  consent_denied: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
};

export default function Banks() {
  const [showBankDialog, setShowBankDialog] = useState(false);
  const [showCustomBankDialog, setShowCustomBankDialog] = useState(false);
  const [connectionForm, setConnectionForm] = useState<BankConnectionForm>({
    bankCode: '',
    accountNumber: '',
    ifscCode: '',
    mobileNumber: '',
    accountId: ''
  });
  const [customBankForm, setCustomBankForm] = useState<CustomBankForm>({
    bankName: '',
    ifscCode: '',
    branchName: '',
    bankCode: '',
    contactInfo: ''
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch bank accounts
  const { data: bankAccounts = [], isLoading: accountsLoading } = useQuery<BankAccount[]>({
    queryKey: ['/api/accounts'],
  });

  // Fetch supported banks
  const { data: supportedBanks = [] } = useQuery<SupportedBank[]>({
    queryKey: ['/api/banks/supported'],
  });

  // Fetch sync sessions
  const { data: syncSessions = [] } = useQuery<BankSyncSession[]>({
    queryKey: ['/api/banks/sync-sessions'],
  });

  // Fetch custom banks
  const { data: customBanks = [] } = useQuery<CustomBank[]>({
    queryKey: ['/api/banks/custom'],
  });

  // Bank connection mutation
  const connectBankMutation = useMutation({
    mutationFn: async (data: BankConnectionForm) => {
      return await apiRequest('/api/banks/connect', 'POST', data);
    },
    onSuccess: (data: any) => {
      toast({
        title: "Bank Connection Initiated",
        description: data.message,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/banks/sync-sessions'] });
      setShowBankDialog(false);
      setConnectionForm({
        bankCode: '',
        accountNumber: '',
        ifscCode: '',
        mobileNumber: '',
        accountId: ''
      });
      
      // Open consent URL if provided
      if (data.consentUrl) {
        window.open(data.consentUrl, '_blank');
      }
    },
    onError: (error: any) => {
      toast({
        title: "Connection Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Sync transactions mutation
  const syncTransactionsMutation = useMutation({
    mutationFn: async (sessionId: string) => {
      return await apiRequest(`/api/banks/sync/${sessionId}`, 'POST');
    },
    onSuccess: (data: any) => {
      toast({
        title: "Sync Completed",
        description: data.message,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/banks/sync-sessions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/transactions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/accounts'] });
    },
    onError: (error: any) => {
      toast({
        title: "Sync Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Custom bank mutation
  const createCustomBankMutation = useMutation({
    mutationFn: async (data: CustomBankForm) => {
      return await apiRequest('/api/banks/custom', 'POST', data);
    },
    onSuccess: () => {
      toast({
        title: "Custom Bank Added",
        description: "Your custom bank has been added successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/banks/custom'] });
      setShowCustomBankDialog(false);
      setCustomBankForm({
        bankName: '',
        ifscCode: '',
        branchName: '',
        bankCode: '',
        contactInfo: ''
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Add Bank",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleConnectBank = () => {
    if (!connectionForm.bankCode || !connectionForm.accountId) {
      toast({
        title: "Missing Information",
        description: "Please select a bank and choose an account to connect.",
        variant: "destructive",
      });
      return;
    }

    connectBankMutation.mutate(connectionForm);
  };

  const handleSyncTransactions = (sessionId: string) => {
    syncTransactionsMutation.mutate(sessionId);
  };

  const handleCreateCustomBank = () => {
    if (!customBankForm.bankName || !customBankForm.ifscCode) {
      toast({
        title: "Missing Information",
        description: "Please provide bank name and IFSC code.",
        variant: "destructive",
      });
      return;
    }

    createCustomBankMutation.mutate(customBankForm);
  };

  const connectedAccounts = bankAccounts.filter(account => account.isConnected);
  const unconnectedAccounts = bankAccounts.filter(account => !account.isConnected);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">Bank Integration</h1>
          <p className="text-muted-foreground">Connect your bank accounts to automatically sync transactions</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={showCustomBankDialog} onOpenChange={setShowCustomBankDialog}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                Add Custom Bank
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Custom Bank</DialogTitle>
                <DialogDescription>
                  Add a bank that's not in our supported list (like cooperative banks)
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="bankName">Bank Name</Label>
                  <Input
                    id="bankName"
                    value={customBankForm.bankName}
                    onChange={(e) => setCustomBankForm({ ...customBankForm, bankName: e.target.value })}
                    placeholder="e.g., Udaipur Urban Cooperative Bank"
                  />
                </div>
                <div>
                  <Label htmlFor="customIfsc">IFSC Code</Label>
                  <Input
                    id="customIfsc"
                    value={customBankForm.ifscCode}
                    onChange={(e) => setCustomBankForm({ ...customBankForm, ifscCode: e.target.value.toUpperCase() })}
                    placeholder="e.g., UUCB0000001"
                  />
                </div>
                <div>
                  <Label htmlFor="branchName">Branch Name</Label>
                  <Input
                    id="branchName"
                    value={customBankForm.branchName}
                    onChange={(e) => setCustomBankForm({ ...customBankForm, branchName: e.target.value })}
                    placeholder="e.g., Main Branch"
                  />
                </div>
                <div>
                  <Label htmlFor="bankCode">Bank Code (Optional)</Label>
                  <Input
                    id="bankCode"
                    value={customBankForm.bankCode}
                    onChange={(e) => setCustomBankForm({ ...customBankForm, bankCode: e.target.value })}
                    placeholder="e.g., UUCB"
                  />
                </div>
                <div>
                  <Label htmlFor="contactInfo">Contact Information (Optional)</Label>
                  <Textarea
                    id="contactInfo"
                    value={customBankForm.contactInfo}
                    onChange={(e) => setCustomBankForm({ ...customBankForm, contactInfo: e.target.value })}
                    placeholder="Website, phone number, or other contact details"
                    rows={3}
                  />
                </div>
                <Button 
                  onClick={handleCreateCustomBank}
                  disabled={createCustomBankMutation.isPending}
                  className="w-full"
                >
                  {createCustomBankMutation.isPending ? "Adding..." : "Add Custom Bank"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
          
          <Dialog open={showBankDialog} onOpenChange={setShowBankDialog}>
            <DialogTrigger asChild>
              <Button>
                <LinkIcon className="h-4 w-4 mr-2" />
                Connect Bank Account
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Connect Bank Account</DialogTitle>
                <DialogDescription>
                  Connect your bank account to automatically sync 2 years of transaction history
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="account">Select Account</Label>
                  <Select 
                    value={connectionForm.accountId} 
                    onValueChange={(value) => setConnectionForm({ ...connectionForm, accountId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choose an account to connect" />
                    </SelectTrigger>
                    <SelectContent>
                      {unconnectedAccounts.map((account) => (
                        <SelectItem key={account.id} value={account.id}>
                          {account.accountHolderName} - {account.accountNumber} ({account.bankName})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="bank">Bank</Label>
                  <Select 
                    value={connectionForm.bankCode} 
                    onValueChange={(value) => setConnectionForm({ ...connectionForm, bankCode: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select your bank" />
                    </SelectTrigger>
                    <SelectContent>
                      {supportedBanks.map((bank) => (
                        <SelectItem key={bank.code} value={bank.code}>
                          <div className="flex items-center justify-between w-full">
                            <span>{bank.name}</span>
                            {bank.aaSupported && (
                              <Badge variant="secondary" className="ml-2">
                                <Shield className="h-3 w-3 mr-1" />
                                AA Supported
                              </Badge>
                            )}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="accountNumber">Account Number</Label>
                  <Input
                    id="accountNumber"
                    type="text"
                    value={connectionForm.accountNumber}
                    onChange={(e) => setConnectionForm({ ...connectionForm, accountNumber: e.target.value })}
                    placeholder="Enter your account number"
                  />
                </div>

                <div>
                  <Label htmlFor="ifscCode">IFSC Code</Label>
                  <Input
                    id="ifscCode"
                    type="text"
                    value={connectionForm.ifscCode}
                    onChange={(e) => setConnectionForm({ ...connectionForm, ifscCode: e.target.value.toUpperCase() })}
                    placeholder="e.g., HDFC0000001"
                  />
                </div>

                <div>
                  <Label htmlFor="mobile">Mobile Number</Label>
                  <Input
                    id="mobile"
                    type="tel"
                    value={connectionForm.mobileNumber}
                    onChange={(e) => setConnectionForm({ ...connectionForm, mobileNumber: e.target.value })}
                    placeholder="Your registered mobile number"
                  />
                </div>

                <Button 
                  onClick={handleConnectBank}
                  disabled={connectBankMutation.isPending}
                  className="w-full"
                >
                  {connectBankMutation.isPending ? "Connecting..." : "Connect Account"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Connected Accounts */}
      {connectedAccounts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              Connected Accounts
            </CardTitle>
            <CardDescription>
              Accounts with active bank connections and automatic sync
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
              {connectedAccounts.map((account) => (
                <div key={account.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Building2 className="h-5 w-5 text-blue-500" />
                    <div>
                      <p className="font-medium">{account.accountHolderName}</p>
                      <p className="text-sm text-muted-foreground">{account.bankName} - {account.accountNumber}</p>
                      {account.lastSyncedAt && (
                        <p className="text-xs text-muted-foreground">
                          Last synced: {new Date(account.lastSyncedAt).toLocaleString()}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Connected
                    </Badge>
                    <Badge variant="outline">₹{parseFloat(account.balance).toLocaleString('en-IN')}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Sync Sessions */}
      {syncSessions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Sync Activities</CardTitle>
            <CardDescription>
              Bank connection and transaction sync history
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {syncSessions.map((session) => (
                <div key={session.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {statusIcons[session.status as keyof typeof statusIcons]}
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium">
                          {bankAccounts.find(acc => acc.id === session.accountId)?.bankName || 'Unknown Bank'}
                        </p>
                        <Badge className={statusColors[session.status as keyof typeof statusColors]}>
                          {session.status.replace('_', ' ')}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Started: {session.startedAt ? new Date(session.startedAt).toLocaleString() : 'Unknown'}
                      </p>
                      {session.transactionsFetched !== null && (
                        <p className="text-sm text-green-600 dark:text-green-400">
                          Synced {session.transactionsFetched} transactions
                        </p>
                      )}
                      {session.errorMessage && (
                        <p className="text-sm text-red-600 dark:text-red-400">
                          Error: {session.errorMessage}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {session.status === 'consent_pending' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleSyncTransactions(session.id)}
                        disabled={syncTransactionsMutation.isPending}
                      >
                        {syncTransactionsMutation.isPending ? (
                          <RefreshCw className="h-4 w-4 animate-spin" />
                        ) : (
                          "Complete Sync"
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Custom Banks */}
      {customBanks.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Custom Banks</CardTitle>
            <CardDescription>
              Banks you've added that aren't in our standard list
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
              {customBanks.map((bank) => (
                <div key={bank.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Building2 className="h-5 w-5 text-gray-500" />
                    <div>
                      <p className="font-medium">{bank.bankName}</p>
                      <p className="text-sm text-muted-foreground">Code: {bank.bankCode || 'N/A'}</p>
                      {bank.branchName && (
                        <p className="text-sm text-muted-foreground">{bank.branchName}</p>
                      )}
                    </div>
                  </div>
                  <Badge variant="outline">Custom Bank</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {connectedAccounts.length === 0 && syncSessions.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="rounded-full bg-blue-100 dark:bg-blue-900 p-3 mb-4">
              <LinkIcon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No Bank Connections</h3>
            <p className="text-muted-foreground text-center mb-4 max-w-md">
              Connect your bank accounts to automatically sync transactions and get real-time financial insights.
            </p>
            <Button onClick={() => setShowBankDialog(true)}>
              <LinkIcon className="h-4 w-4 mr-2" />
              Connect Your First Bank
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Information Card */}
      <Card className="border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-900 dark:text-blue-100">
            <Shield className="h-5 w-5" />
            Secure Bank Integration
          </CardTitle>
        </CardHeader>
        <CardContent className="text-blue-800 dark:text-blue-200">
          <div className="space-y-2 text-sm">
            <p>• Uses India's Account Aggregator framework for secure, RBI-regulated data access</p>
            <p>• Your banking credentials are never stored on our servers</p>
            <p>• All connections are encrypted and require your explicit consent</p>
            <p>• You can revoke access anytime through your bank's netbanking portal</p>
            <p>• Supports 2-year transaction history import for comprehensive analysis</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}