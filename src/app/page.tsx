import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { Map, MapPin } from 'lucide-react';
import { SignInButton } from '@/components/auth/sign-in-button';
import { Button } from '@/components/ui/button';

export default async function Home() {
  const session = await auth();

  if (session) {
    redirect('/dashboard');
  }

  return (
    <div className="flex flex-col min-h-screen">
      <header className="px-4 lg:px-6 h-16 flex items-center bg-card border-b">
        <Map className="h-6 w-6 text-primary" />
        <span className="ml-2 font-semibold text-lg">Local Rank Navigator</span>
        <nav className="ml-auto flex gap-4 sm:gap-6">
          <SignInButton />
        </nav>
      </header>
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48 bg-background">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-12 xl:grid-cols-[1fr_600px]">
              <div className="flex flex-col justify-center space-y-4">
                <div className="space-y-2">
                  <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none font-headline">
                    Visualize Your Local Search Dominance
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl">
                    Local Rank Navigator provides automated Google Maps rank tracking with beautiful heatmap visualizations. See exactly where you stand and how to climb to the top.
                  </p>
                </div>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <SignInButton />
                </div>
              </div>
              <div className="relative flex items-center justify-center">
                 <div className="absolute w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-blob"></div>
                 <div className="absolute w-72 h-72 bg-accent/10 rounded-full blur-3xl animate-blob animation-delay-2000 top-20 right-10"></div>
                 <MapPin className="w-64 h-64 text-primary/30" />
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t bg-card">
        <p className="text-xs text-muted-foreground">&copy; 2024 Local Rank Navigator. All rights reserved.</p>
      </footer>
    </div>
  );
}
