
import React from 'react';

const InstructionStep: React.FC<{ number: number, title: string, description: string }> = ({ number, title, description }) => (
    <div className="flex items-start">
        <div className="flex-shrink-0 flex items-center justify-center h-10 w-10 rounded-full bg-sky-500 text-white font-bold text-lg">
            {number}
        </div>
        <div className="ml-4">
            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">{title}</h3>
            <p className="mt-1 text-slate-500 dark:text-slate-400">{description}</p>
        </div>
    </div>
);

export const Instructions: React.FC = () => {
    return (
        <div className="my-10 p-6 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
            <h2 className="text-2xl font-bold text-center mb-6 text-slate-900 dark:text-white">How It Works</h2>
            <div className="space-y-6">
                <InstructionStep
                    number={1}
                    title="Upload Your Statement(s)"
                    description="Click or drag-and-drop your bank statement file(s) (PDF or image) into the upload area."
                />
                <InstructionStep
                    number={2}
                    title="AI-Powered Extraction"
                    description="Gemini's advanced vision model reads the document, identifies all transactions, and categorizes them."
                />
                <InstructionStep
                    number={3}
                    title="Copy to Clipboard"
                    description="Review the extracted data and click 'Copy as CSV' to paste it directly into Google Sheets, Excel, or any other spreadsheet software."
                />
            </div>
        </div>
    );
};
