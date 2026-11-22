import React from 'react';
import { PortalShell } from '@/components/layout/portal-shell';

export default function PortalRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PortalShell>{children}</PortalShell>;
}
