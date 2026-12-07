import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldAlert, ArrowLeft, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { BrandLogo } from '@/components/shared/brand-logo';

export const metadata: Metadata = {
  title: 'Unauthorized Access | USolve',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="flex h-16 w-full items-center justify-between border-b border-border/80 px-4 sm:px-8">
        <BrandLogo variant="public" />
      </header>

      <main className="flex flex-1 items-center justify-center p-4">
        <Card className="max-w-md w-full border-border/80 shadow-elevated text-center">
          <CardHeader>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive mb-2">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <CardTitle className="text-xl">403 — Unauthorized Access</CardTitle>
            <CardDescription>
              You do not have the required role or security permissions to access this requested resource.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground leading-relaxed">
              If you believe this is in error, verify that you are logged into the correct USolve account or contact your system administrator.
            </p>
          </CardContent>
          <CardFooter className="flex flex-col sm:flex-row gap-2 justify-center">
            <Button asChild variant="outline" size="sm" className="w-full sm:w-auto gap-2">
              <Link href="/">
                <Home className="h-4 w-4" />
                Public Site
              </Link>
            </Button>
            <Button asChild size="sm" className="w-full sm:w-auto gap-2">
              <Link href="/login">
                <ArrowLeft className="h-4 w-4" />
                Sign In with Different Account
              </Link>
            </Button>
          </CardFooter>
        </Card>
      </main>
    </div>
  );
}
