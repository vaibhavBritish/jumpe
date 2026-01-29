'use client';

import { signOut } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';

export function SignOutButton() {
  return (
    <Button variant="ghost" size="icon" onClick={() => signOut()}>
      <LogOut className="h-4 w-4" />
      <span className="sr-only">Sign Out</span>
    </Button>
  );
}
