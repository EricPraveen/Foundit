import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

export const AuthenticatedLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen supports-[height:100dvh]:h-dvh overflow-hidden bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors">
      {/* Skip to main content link for keyboard accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-[var(--bg-dark)] focus:px-4 focus:py-2 focus:text-[#FFFCF7] focus:shadow-md focus:outline-none focus:ring-2 focus:ring-[var(--accent-orange)]"
      >
        Skip to main content
      </a>

      {/* Editorial Sidebar Navigation */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Workspace */}
      <div className="flex flex-1 flex-col min-w-0 h-full overflow-hidden">
        <Header onToggleSidebar={() => setSidebarOpen(true)} />
        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 overflow-y-auto overflow-x-hidden focus:outline-none custom-scrollbar"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
};
