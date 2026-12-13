'use client';

import React, { useState } from 'react';
import { PortalSidebar } from '@/components/navigation/portal-sidebar';
import { Topbar } from '@/components/navigation/topbar';
import { AuthGuard } from '@/components/shared/auth-guard';
import { PortalInstallPrompt } from '@/components/pwa/portal-install-prompt';

export function PortalShell({ children }: { children: React.ReactNode }) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <AuthGuard requiredRole="growth_associate">
      <div className="flex min-h-screen bg-background">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block">
          <PortalSidebar isCollapsed={isCollapsed} />
        </div>

        {/* Mobile Drawer Overlay */}
        {mobileOpen && (
          <div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden animate-in fade-in-50"
            onClick={() => setMobileOpen(false)}
          >
            <div
              className="w-64 h-full bg-card shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <PortalSidebar onCloseMobile={() => setMobileOpen(false)} />
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex flex-1 flex-col min-w-0">
          <Topbar
            onToggleSidebar={() => {
              if (window.innerWidth < 1024) {
                setMobileOpen(true);
              } else {
                setIsCollapsed(!isCollapsed);
              }
            }}
          />
          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
            {children}
          </main>
        </div>
      </div>
      <PortalInstallPrompt />
    </AuthGuard>
  );
}
