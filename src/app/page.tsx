
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import imageData from '@/lib/placeholder-images.json';

function LoadingScreen() {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
}

export default function LandingPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.replace('/dashboard');
    }
  }, [user, loading, router]);

  if (loading || user) {
    return <LoadingScreen />;
  }
  
  return (
    <div className="relative flex flex-col min-h-screen w-full">
        <Image
          src={imageData.agritech}
          alt="Smart farm background"
          fill
          className="object-cover -z-10 brightness-50"
          data-ai-hint="agriculture automation"
        />

        <div className="flex flex-col flex-grow items-center justify-center text-center p-6 text-white">
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-4 drop-shadow-lg">
                Farm Sentinel
            </h1>
            <p className="max-w-2xl text-lg md:text-xl text-neutral-200 mb-10 drop-shadow-md">
                AI-powered insights for modern agriculture. Monitor your crops, detect pests, and protect your harvest with intelligent automation.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
                 <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-6 px-8 rounded-xl text-lg">
                    <Link href="/signin">Get Started</Link>
                </Button>
                 <Button asChild variant="outline" size="lg" className="bg-transparent border-2 border-white text-white hover:bg-white/10 font-bold py-6 px-8 rounded-xl text-lg">
                    <Link href="/signup">Create Account</Link>
                </Button>
            </div>
        </div>
        <footer className="w-full text-center p-4 text-white/50 text-sm">
            © 2024 Farm Sentinel. All Rights Reserved.
        </footer>
    </div>
  );
}
