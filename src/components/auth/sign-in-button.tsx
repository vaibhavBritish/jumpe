'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

export function SignInButton() {
  const router = useRouter();
  return (
    <Button onClick={() => router.push('/auth/signin')}>
      Sign In
    </Button>
  );
}
