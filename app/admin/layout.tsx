import type { Metadata } from 'next';
import React from 'react';
import './admin-theme.css';

export const metadata: Metadata = {
  title: {
    default: 'Admin | Mohit Lakhara Portfolio',
    template: '%s | Admin',
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
