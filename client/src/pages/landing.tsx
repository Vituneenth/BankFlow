import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { University, TrendingUp, Shield, Smartphone, Bell, PieChart } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-text-primary">
      {/* Header */}
      <header className="border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <University className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold">MultiBank Insight</h1>
          </div>
          <Button 
            onClick={() => window.location.href = '/api/login'}
            className="bg-primary hover:bg-primary/90"
          >
            Sign In
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center">
          <h2 className="text-5xl font-bold mb-6">
            Manage All Your <span className="text-primary">Bank Accounts</span> in One Place
          </h2>
          <p className="text-xl text-text-secondary mb-8 max-w-3xl mx-auto">
            Track spending across multiple banks, get intelligent insights, and never miss a bill payment. 
            Designed specifically for Indian banking and financial management.
          </p>
          <Button 
            onClick={() => window.location.href = '/api/login'}
            size="lg"
            className="bg-primary hover:bg-primary/90 px-8 py-4 text-lg"
          >
            Get Started for Free
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-surface">
        <div className="container mx-auto">
          <h3 className="text-3xl font-bold text-center mb-12">Why Choose MultiBank Insight?</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="bg-background border-border">
              <CardHeader>
                <University className="h-12 w-12 text-primary mb-4" />
                <CardTitle>Multi-Bank Support</CardTitle>
                <CardDescription className="text-text-secondary">
                  Connect and manage accounts from HDFC, ICICI, SBI, Axis Bank, and more Indian banks.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-background border-border">
              <CardHeader>
                <TrendingUp className="h-12 w-12 text-success mb-4" />
                <CardTitle>Smart Insights</CardTitle>
                <CardDescription className="text-text-secondary">
                  Get personalized spending analysis, predictions, and savings recommendations.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-background border-border">
              <CardHeader>
                <Shield className="h-12 w-12 text-warning mb-4" />
                <CardTitle>Bank-Grade Security</CardTitle>
                <CardDescription className="text-text-secondary">
                  Read-only access ensures your money stays safe. We never store sensitive banking credentials.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-background border-border">
              <CardHeader>
                <Bell className="h-12 w-12 text-error mb-4" />
                <CardTitle>Smart Alerts</CardTitle>
                <CardDescription className="text-text-secondary">
                  Get notified for large transactions, spending limits, and upcoming bill payments.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-background border-border">
              <CardHeader>
                <PieChart className="h-12 w-12 text-primary mb-4" />
                <CardTitle>Spending Categories</CardTitle>
                <CardDescription className="text-text-secondary">
                  Automatic categorization of expenses for better understanding of your spending patterns.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-background border-border">
              <CardHeader>
                <Smartphone className="h-12 w-12 text-success mb-4" />
                <CardTitle>Mobile Optimized</CardTitle>
                <CardDescription className="text-text-secondary">
                  Perfect experience on desktop, tablet, and mobile devices with dark mode support.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <h3 className="text-3xl font-bold text-center mb-12">How It Works</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary">1</span>
              </div>
              <h4 className="text-xl font-semibold mb-2">Connect Your Banks</h4>
              <p className="text-text-secondary">
                Securely link your bank accounts using industry-standard banking APIs.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary">2</span>
              </div>
              <h4 className="text-xl font-semibold mb-2">Set Your Preferences</h4>
              <p className="text-text-secondary">
                Configure spending limits, alerts, and categorize your transactions.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary">3</span>
              </div>
              <h4 className="text-xl font-semibold mb-2">Get Insights</h4>
              <p className="text-text-secondary">
                Receive intelligent insights and stay on top of your financial health.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-primary">
        <div className="container mx-auto text-center">
          <h3 className="text-3xl font-bold text-white mb-6">
            Ready to Take Control of Your Finances?
          </h3>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of Indians who are already managing their money smarter.
          </p>
          <Button 
            onClick={() => window.location.href = '/api/login'}
            size="lg"
            variant="secondary"
            className="px-8 py-4 text-lg"
          >
            Start Managing Your Money Today
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-border">
        <div className="container mx-auto text-center text-text-secondary">
          <p>&copy; 2024 MultiBank Insight. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
