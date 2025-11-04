
import React from 'react';

const DocumentScanIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 md:w-10 md:h-10 text-sky-500">
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
  </svg>
);


export const Header: React.FC = () => {
  return (
    <header className="text-center">
        <div className="flex items-center justify-center gap-4">
            <DocumentScanIcon />
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white">
                Bank Statement OCR Tool
            </h1>
        </div>
      <p className="mt-2 text-md md:text-lg text-slate-600 dark:text-slate-400">
        Instantly extract and categorize transactions from any bank statement.
      </p>
    </header>
  );
};
