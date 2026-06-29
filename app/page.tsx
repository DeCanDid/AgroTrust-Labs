import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Leaf, Shield, TrendingUp, Users, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Leaf className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">AgroTrust Labs</span>
          </div>
          <div className="flex gap-4">
            <Link href="/auth/login">
              <Button variant="outline">Sign In</Button>
            </Link>
            <Link href="/auth/signup">
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h1 className="text-5xl md:text-6xl font-bold text-foreground leading-tight">
              Trust-Based Agricultural Trading
            </h1>
            <p className="text-xl text-muted-foreground">
              AgroTrust Labs connects farmers and buyers with secure, escrow-backed transactions. Trade with confidence using our verified credit system.
            </p>
            <div className="flex gap-4">
              <Link href="/auth/signup">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                  Start Trading
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="#features">
                <Button size="lg" variant="outline">
                  Learn More
                </Button>
              </Link>
            </div>
          </div>

          <div className="bg-gradient-to-br from-primary/20 to-accent/20 rounded-2xl p-8 h-96 flex items-center justify-center">
            <div className="text-center">
              <Leaf className="w-32 h-32 text-primary mx-auto opacity-50" />
              <p className="text-muted-foreground mt-4">Secure Agricultural Marketplace</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="bg-secondary/20 py-20">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-4xl font-bold text-foreground mb-12 text-center">Why Choose AgroTrust Labs?</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Shield,
                title: 'Escrow Protection',
                description: 'All payments held securely until goods are delivered and verified',
              },
              {
                icon: TrendingUp,
                title: 'Credit Scoring',
                description: 'Transparent credit system based on transaction history and reliability',
              },
              {
                icon: Users,
                title: 'Verified Traders',
                description: 'All farmers and buyers go through verification to ensure legitimacy',
              },
              {
                icon: CheckCircle2,
                title: 'Dispute Resolution',
                description: 'Fair and transparent dispute handling by our admin team',
              },
            ].map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card key={index} className="p-6 border-0 shadow-sm hover:shadow-md transition-shadow">
                  <div className="text-primary bg-primary/10 p-3 rounded-lg w-fit mb-4">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <h2 className="text-4xl font-bold text-foreground mb-12 text-center">How It Works</h2>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { step: 1, title: 'Create Account', description: 'Sign up as a farmer or buyer' },
            { step: 2, title: 'List or Browse', description: 'List products or browse available goods' },
            { step: 3, title: 'Make Transaction', description: 'Payment held in escrow during delivery' },
            { step: 4, title: 'Confirm Delivery', description: 'Release payment upon confirmation' },
          ].map((item) => (
            <div key={item.step} className="text-center">
              <div className="w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold text-lg mx-auto mb-4">
                {item.step}
              </div>
              <h3 className="font-semibold text-foreground mb-2">{item.title}</h3>
              <p className="text-sm text-muted-foreground">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary/10 py-20">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-6">
          <h2 className="text-4xl font-bold text-foreground">Ready to Get Started?</h2>
          <p className="text-lg text-muted-foreground">
            Join thousands of farmers and buyers trading securely on AgroTrust Labs
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/auth/signup">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                Create Account
              </Button>
            </Link>
            <Link href="/auth/login">
              <Button size="lg" variant="outline">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12">
        <div className="max-w-7xl mx-auto px-6 text-center text-muted-foreground text-sm">
          <p>&copy; 2024 AgroTrust Labs. All rights reserved.</p>
          <p className="mt-2">Building trust in agricultural trading.</p>
        </div>
      </footer>
    </div>
  );
}
