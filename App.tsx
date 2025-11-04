
import React, { useState, useCallback } from 'react';
import { Transaction } from './types';
import { extractTransactionsFromImages } from './services/geminiService';
import FileUpload from './components/FileUpload';
import TransactionTable from './components/TransactionTable';
import { Instructions } from './components/Instructions';
import { Header } from './components/Header';
import { LoadingSpinner } from './components/LoadingSpinner';

// pdfjs typing is not available, so we use `any`
declare const pdfjsLib: any;

const App: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [fileNames, setFileNames] = useState<string[] | null>(null);

  const processFiles = useCallback(async (files: FileList) => {
    setIsLoading(true);
    setError(null);
    setTransactions([]);
    setFileNames(Array.from(files).map(f => f.name));

    try {
      const allImagePartsPromises = Array.from(files).map(async (file) => {
        if (file.type.startsWith('image/')) {
          const base64Image = await fileToBase64(file);
          return [base64Image];
        } else if (file.type === 'application/pdf') {
          return await pdfToImages(file);
        } else {
          throw new Error(`Unsupported file type: ${file.name}. Please upload only PDF or image files.`);
        }
      });
      
      const nestedImageParts = await Promise.all(allImagePartsPromises);
      const imageParts = nestedImageParts.flat();

      if (imageParts.length === 0) {
        throw new Error('Could not extract any images from the provided files.');
      }

      const extractedData = await extractTransactionsFromImages(imageParts);
      setTransactions(extractedData);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, []);
  
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        // remove data:image/...;base64, prefix
        resolve(result.split(',')[1]);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const pdfToImages = async (file: File): Promise<string[]> => {
    // Set workerSrc for pdf.js
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;

    const fileBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: fileBuffer }).promise;
    const numPages = pdf.numPages;
    const imagePromises: Promise<string>[] = [];

    for (let i = 1; i <= numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 2.0 });
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        if (!context) {
          throw new Error('Could not get canvas context');
        }

        await page.render({ canvasContext: context, viewport: viewport }).promise;
        
        imagePromises.push(new Promise((resolve) => {
            const dataUrl = canvas.toDataURL('image/jpeg');
            resolve(dataUrl.split(',')[1]);
        }));
    }

    return Promise.all(imagePromises);
  };
  
  const resetState = () => {
    setTransactions([]);
    setError(null);
    setIsLoading(false);
    setFileNames(null);
  };


  return (
    <div className="min-h-screen font-sans text-slate-800 dark:text-slate-200">
      <div className="container mx-auto p-4 md:p-8">
        <Header />
        <main className="mt-8">
          {!fileNames && <Instructions />}
          
          <div className="max-w-3xl mx-auto">
            {!isLoading && !transactions.length && !error && (
              <FileUpload onFileSelect={processFiles} />
            )}

            {isLoading && (
              <div className="text-center p-8 bg-white dark:bg-slate-800 rounded-lg shadow-md">
                <LoadingSpinner />
                <p className="mt-4 text-lg font-medium">Analyzing your statement(s)...</p>
                <p className="text-slate-500 dark:text-slate-400">This may take a moment, especially for multi-page documents.</p>
              </div>
            )}

            {error && (
              <div className="text-center p-8 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-500/30 rounded-lg shadow-md">
                <p className="text-lg font-bold text-red-700 dark:text-red-400">An Error Occurred</p>
                <p className="mt-2 text-red-600 dark:text-red-400">{error}</p>
                <button
                  onClick={resetState}
                  className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50 transition"
                >
                  Try Again
                </button>
              </div>
            )}

            {transactions.length > 0 && !isLoading && (
              <TransactionTable
                transactions={transactions}
                fileNames={fileNames || ['statement']}
                onReset={resetState}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
