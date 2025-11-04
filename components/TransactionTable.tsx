import React, { useState, useEffect } from 'react';
import { Transaction } from '../types';

interface TransactionTableProps {
  transactions: Transaction[];
  fileNames: string[];
  onReset: () => void;
}

const CopyIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 mr-2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a2.25 2.25 0 0 1-2.25 2.25H9a2.25 2.25 0 0 1-2.25-2.25v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 0 1 1.927-.184" />
    </svg>
);
  
const CheckIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 mr-2 text-green-500">
        <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
    </svg>
);

const ResetIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 mr-2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 11.667 0l3.181-3.183m-4.991-2.696v4.992h-4.992m0 0h-4.992m4.992 0-3.181-3.183a8.25 8.25 0 0 1 11.667 0l3.181 3.183" />
    </svg>
);

const ArrowUpCircleIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 text-green-500">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 11.25l-3-3m0 0l-3 3m3-3v7.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const ArrowDownCircleIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 text-red-500">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75l3 3m0 0l3-3m-3 3v-7.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const DocumentTextIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 text-slate-500 dark:text-slate-400">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082a.75.75 0 00-.75.75v12.572a.75.75 0 00.75.75h9.497a.75.75 0 00.75-.75l.001-12.572a.75.75 0 00-.75-.75c-.249-.032-.5-.059-.75-.082m-4.5 0a2.25 2.25 0 00-2.25 2.25v15a2.25 2.25 0 002.25 2.25h9a2.25 2.25 0 002.25-2.25v-15a2.25 2.25 0 00-2.25-2.25m-4.5 0h4.5" />
    </svg>
);

interface SummaryCardProps {
    icon: React.ReactNode;
    label: string;
    value: string;
}

const SummaryCard: React.FC<SummaryCardProps> = ({ icon, label, value }) => (
    <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl flex items-center border border-slate-200 dark:border-slate-700">
        <div className="flex-shrink-0">{icon}</div>
        <div className="ml-4">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
            <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{value}</p>
        </div>
    </div>
);


const TransactionTable: React.FC<TransactionTableProps> = ({ transactions, fileNames, onReset }) => {
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (isCopied) {
      const timer = setTimeout(() => setIsCopied(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [isCopied]);

  const handleCopyToClipboard = () => {
    // Generate a tab-separated value (TSV) string.
    // Spreadsheets like Google Sheets handle pasting TSV data very well,
    // automatically splitting it into columns. This provides a much
    // better user experience than traditional comma-separated CSV for this use case.
    const headers = ['Date', 'Description', 'Amount', 'Category', 'Notes'].join('\t');
    
    const sanitize = (value: string | number | null | undefined): string => {
        if (value === null || value === undefined) {
            return '';
        }
        // Replace tabs and newlines with a space to prevent breaking the TSV structure.
        return value.toString().replace(/[\t\n\r]/g, ' ');
    }

    const rows = transactions.map(t =>
      [
        sanitize(t.date),
        sanitize(t.description),
        t.amount.toString(), // amount is a number, no need to sanitize for tabs/newlines
        sanitize(t.category),
        sanitize(t.notes)
      ].join('\t')
    );
    const tsvData = [headers, ...rows].join('\n');

    navigator.clipboard.writeText(tsvData).then(() => {
      setIsCopied(true);
    }).catch(err => {
      console.error('Failed to copy text: ', err);
      alert('Failed to copy to clipboard.');
    });
  };

  const totalTransactions = transactions.length;
  const totalIncome = transactions
    .filter(t => t.amount > 0)
    .reduce((sum, t) => sum + t.amount, 0);
  const totalSpending = transactions
    .filter(t => t.amount < 0)
    .reduce((sum, t) => sum + t.amount, 0);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  const fileDisplay = fileNames.length > 1 ? `${fileNames.length} files` : (fileNames[0] || 'statement');

  return (
    <div className="bg-white dark:bg-slate-800 p-4 sm:p-6 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
            <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Transaction Summary</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Analysis of <span className="font-medium">{fileDisplay}</span>.</p>
            </div>
            <div className="flex gap-2 mt-4 sm:mt-0">
                <button
                    onClick={onReset}
                    className="flex items-center justify-center px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-700 rounded-md hover:bg-slate-200 dark:hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 dark:focus:ring-offset-slate-800 transition"
                >
                    <ResetIcon />
                    New File
                </button>
                <button
                    onClick={handleCopyToClipboard}
                    className="flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-sky-600 rounded-md hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 dark:focus:ring-offset-slate-800 transition"
                >
                    {isCopied ? <CheckIcon /> : <CopyIcon />}
                    {isCopied ? 'Copied!' : 'Copy as CSV'}
                </button>
            </div>
        </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SummaryCard 
          icon={<DocumentTextIcon />}
          label="Total Transactions"
          value={totalTransactions.toString()}
        />
        <SummaryCard 
          icon={<ArrowUpCircleIcon />}
          label="Total Income"
          value={formatCurrency(totalIncome)}
        />
        <SummaryCard 
          icon={<ArrowDownCircleIcon />}
          label="Total Spending"
          value={formatCurrency(totalSpending)}
        />
      </div>

      <div className="mt-8">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
            Detailed Transactions
        </h3>
        <div className="overflow-auto rounded-lg border border-slate-200 dark:border-slate-700 max-h-96">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                <thead className="bg-slate-50 dark:bg-slate-900/50 sticky top-0">
                    <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Date</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Description</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Category</th>
                        <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Amount</th>
                    </tr>
                </thead>
                <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-200 dark:divide-slate-700">
                    {transactions.map((t, index) => (
                        <tr key={index} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{t.date}</td>
                            <td className="px-6 py-4 whitespace-normal text-sm font-medium text-slate-900 dark:text-slate-200">{t.description}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-200">
                                    {t.category}
                                </span>
                            </td>
                            <td className={`px-6 py-4 whitespace-nowrap text-sm text-right font-semibold ${t.amount > 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-500'}`}>
                                {formatCurrency(t.amount)}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};

export default TransactionTable;
