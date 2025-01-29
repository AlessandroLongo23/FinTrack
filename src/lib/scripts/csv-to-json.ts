import { readFileSync, writeFileSync } from 'fs';
import { parse } from 'csv-parse/sync';

interface Transaction {
  account: string;
  amount: number;
  currency: string;
  title: string;
  note: string | null;
  date: string;
  income: boolean;
  type: string | null;
  'category name': string;
  'subcategory name': string | null;
  color: string;
  icon: string;
  emoji: string | null;
  budget: string | null;
  objective: string | null;
}

// Read the CSV file
const csvContent = readFileSync('static/cashew-2025-01-28-10-50-45-049.csv', 'utf-8');

// Parse CSV to array of objects
const transactions = parse(csvContent, {
  columns: true, // Use first row as column names
  skip_empty_lines: true,
  cast: (value, context) => {
    // Convert specific columns to their proper types
    if (context.column === 'amount') {
      return parseFloat(value);
    }
    if (context.column === 'income') {
      return value.toLowerCase() === 'true';
    }
    if (value === '') {
      return null;
    }
    return value;
  }
}) as Transaction[];

// Write to JSON file
writeFileSync(
  'static/transactions.json',
  JSON.stringify(transactions, null, 2),
  'utf-8'
);

console.log(`Successfully converted ${transactions.length} transactions to JSON`); 