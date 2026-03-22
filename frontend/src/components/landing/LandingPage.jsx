import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Logo3D } from "@/components/Logo3D";
import { Package, Star, CreditCard, User } from "lucide-react";

export function LandingPage({ onShowLogin, onShowRegister }) {
  const features = [
    {
      icon: Package,
      title: "Custom 3D Prints",
      desc: "Submit your design or describe your idea — vetted creators bring it to life.",
    },
    {
      icon: Star,
      title: "Vetted Creators",
      desc: "Every creator is reviewed and approved. Browse by specialty, materials, and ratings.",
    },
    {
      icon: CreditCard,
      title: "Secure Payments",
      desc: "Only pay after a creator reviews and accepts your request. Powered by Stripe.",
    },
    {
      icon: User,
      title: "Community Gallery",
      desc: "Explore completed prints from the community. Get inspired for your next project.",
    },
  ];

  return (
    <div className="min-h-screen" style={{ background: 'var(--navy-deep)' }}>
      {/* Hero */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 opacity-20"
          style={{
            background: 'radial-gradient(ellipse at 50% 30%, var(--orange-500) 0%, transparent 60%)',
          }}
        />
        <div className="max-w-5xl mx-auto px-6 pt-12 pb-16 relative z-10">
          <div className="flex flex-col items-center text-center space-y-6">
            <Logo3D size="large" />

            <p className="text-lg md:text-xl max-w-2xl" style={{ color: 'var(--steel-300)' }}>
              The marketplace connecting you with expert 3D printing creators.
              From idea to finished print — fast, secure, and transparent.
            </p>

            <div className="flex gap-3 pt-4">
              <Button
                size="lg"
                className="btn-primary text-base px-8 py-3"
                onClick={onShowRegister}
                data-testid="landing-get-started-btn"
              >
                Get Started Free
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="text-base px-8 py-3 border-steel-500 text-white hover:bg-white/10"
                onClick={onShowLogin}
                data-testid="landing-sign-in-btn"
              >
                Sign In
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* How it Works */}
      <div className="max-w-5xl mx-auto px-6 py-16">
        <h2 className="text-2xl font-bold text-center mb-2" style={{ color: 'var(--orange-400)' }}>
          How It Works
        </h2>
        <p className="text-center mb-10" style={{ color: 'var(--steel-400)' }}>
          From idea to physical object in 4 simple steps
        </p>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { step: "1", title: "Describe", text: "Submit your print request with dimensions and materials." },
            { step: "2", title: "Review", text: "A creator reviews your request and confirms feasibility." },
            { step: "3", title: "Pay", text: "Securely pay only after the creator accepts your job." },
            { step: "4", title: "Receive", text: "Track your print and receive it at your door." },
          ].map((item) => (
            <div key={item.step} className="text-center">
              <div
                className="w-12 h-12 rounded-full mx-auto mb-3 flex items-center justify-center text-xl font-bold"
                style={{
                  background: 'linear-gradient(135deg, var(--orange-500), var(--glow-500))',
                  color: 'white',
                }}
              >
                {item.step}
              </div>
              <h3 className="font-semibold text-white mb-1">{item.title}</h3>
              <p className="text-sm" style={{ color: 'var(--steel-400)' }}>{item.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <div className="max-w-5xl mx-auto px-6 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((f, i) => (
            <Card
              key={i}
              className="border-0"
              style={{
                background: 'linear-gradient(145deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)',
                borderLeft: '3px solid var(--orange-500)',
              }}
            >
              <CardContent className="p-5 flex items-start gap-4">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: 'var(--orange-500)', color: 'white' }}
                >
                  <f.icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1">{f.title}</h3>
                  <p className="text-sm" style={{ color: 'var(--steel-400)' }}>{f.desc}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="text-center pb-16 px-6">
        <Badge className="mb-4 text-sm px-3 py-1" style={{ background: 'var(--orange-500)', color: 'white' }}>
          Join the community
        </Badge>
        <h2 className="text-2xl font-bold text-white mb-3">
          Ready to bring your ideas to life?
        </h2>
        <p className="mb-6" style={{ color: 'var(--steel-400)' }}>
          Whether you're a customer with a vision or a creator with a printer — LayerForge is your platform.
        </p>
        <div className="flex gap-3 justify-center">
          <Button
            size="lg"
            className="btn-primary px-8"
            onClick={onShowRegister}
            data-testid="landing-cta-register-btn"
          >
            Create Account
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="px-8 border-steel-500 text-white hover:bg-white/10"
            onClick={onShowLogin}
            data-testid="landing-cta-login-btn"
          >
            Sign In
          </Button>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t py-6 text-center" style={{ borderColor: 'var(--steel-800)' }}>
        <p className="text-sm" style={{ color: 'var(--steel-500)' }}>
          LayerForge &mdash; 3D Printing Innovations
        </p>
      </div>
    </div>
  );
}
