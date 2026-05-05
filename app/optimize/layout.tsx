import React from 'react';
import Header from '@/components/layout/Header';
import SideNav from '@/components/layout/SideNav';

export default function OptimizeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <div className="relative z-10 mx-auto flex w-full flex-1">
        <SideNav />
        <main className="flex w-full flex-1 justify-center pt-10 pb-20 md:ml-20">
          {children}
        </main>
      </div>
    </div>
  );
}
