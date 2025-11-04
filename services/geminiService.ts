
import { GoogleGenAI, Type } from "@google/genai";
import { Transaction } from "../types";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const transactionSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            date: {
                type: Type.STRING,
                description: "The transaction date in DD-MM-YYYY format."
            },
            description: {
                type: Type.STRING,
                description: "The full, untruncated description of the transaction."
            },
            amount: {
                type: Type.NUMBER,
                description: "The transaction amount. Negative for debits/expenses, positive for credits/deposits."
            },
            category: {
                type: Type.STRING,
                description: "A suitable category like 'Groceries', 'Dining', 'Salary', 'Bills', etc."
            },
            notes: {
                type: Type.STRING,
                description: "Should be an empty string."
            }
        },
        required: ["date", "description", "amount", "category", "notes"],
    }
};

export async function extractTransactionsFromImages(base64Images: string[]): Promise<Transaction[]> {
    const model = "gemini-2.5-flash";

    const prompt = `
        You are an expert financial assistant specialized in optical character recognition (OCR) for bank statements. Your task is to extract all transactional data from the provided image(s) of a bank statement.

        Follow these rules strictly:
        1.  Identify and list every individual transaction.
        2.  Ignore all non-transactional information such as headers, footers, bank logos, summary boxes, totals, and promotional text.
        3.  For each transaction, provide the following details:
            - date: The date of the transaction in DD-MM-YYYY format.
            - description: The full, untruncated description of the transaction.
            - amount: The transaction amount. Use a negative number for debits/expenses/withdrawals and a positive number for credits/deposits.
            - category: Automatically determine a suitable category for the transaction (e.g., "Groceries", "Dining", "Transport", "Salary", "Bills", "Shopping", "Entertainment", "Income", "Transfer", "Other").
            - notes: Leave this field as an empty string for now.
        4.  The provided images may be pages from a single multi-page document. Process all pages together to create a single, consolidated list of transactions.
        5.  Return the data as a JSON object that adheres to the provided schema. Do not include any introductory text, explanations, or markdown formatting. The entire response must be only the JSON object.
    `;
    
    const imageParts = base64Images.map(img => ({
        inlineData: {
            mimeType: 'image/jpeg',
            data: img
        }
    }));
    
    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: {
                parts: [
                    { text: prompt },
                    ...imageParts
                ]
            },
            config: {
                responseMimeType: "application/json",
                responseSchema: transactionSchema
            }
        });
        
        const jsonText = response.text.trim();
        const parsedData = JSON.parse(jsonText);

        if (!Array.isArray(parsedData)) {
            throw new Error("API did not return a valid array of transactions.");
        }

        return parsedData as Transaction[];

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Failed to extract transactions. The AI model could not process the document.");
    }
}
