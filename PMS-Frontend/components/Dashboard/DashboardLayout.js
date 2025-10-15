import React from 'react';

export default function DashboardLayout({ children, className = '' }) {
  return (
    <div className={`grid gap-6 lg:gap-8 ${className}`}>
      {children}
    </div>
  );
}

export function DashboardSection({ children, className = '' }) {
  return (
    <section className={`bg-white rounded-xl shadow-sm border border-gray-100 ${className}`}>
      {children}
    </section>
  );
}

export function DashboardGrid({ children, columns = '3', className = '' }) {
  const gridCols = {
    '2': 'grid-cols-1 md:grid-cols-2',
    '3': 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    '4': 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'
  };

  return (
    <div className={`grid gap-6 lg:gap-8 ${gridCols[columns]} ${className}`}>
      {children}
    </div>
  );
}

export function DashboardHeader({ title, subtitle }) {
  return (
    <div className="mb-6 lg:mb-8">
      <h1 className="text-2xl font-semibold text-gray-900">{title}</h1>
      {subtitle && <p className="mt-2 text-sm text-gray-600">{subtitle}</p>}
    </div>
  );
}