export const CATEGORIES = [
  'Food & Dining',
  'Groceries',
  'Transport',
  'Fuel',
  'Bills & Utilities',
  'Airtime & Data',
  'Rent',
  'Shopping',
  'Health',
  'Entertainment',
  'Education',
  'Transfers',
  'Savings',
  'Fees & Charges',
  'Salary',
  'Other',
];

export const CURRENCIES = [
  { code: 'NGN', symbol: '₦', name: 'Naira' },
  { code: 'USD', symbol: '$', name: 'Dollar' },
  { code: 'GBP', symbol: '£', name: 'Pound' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GHS', symbol: 'GH₵', name: 'Cedi' },
  { code: 'KES', symbol: 'KSh', name: 'Shilling' },
];

const KEYWORDS = [
  ['Salary', /salary|payroll|wages/i],
  ['Fees & Charges', /fee|charge|vat|stamp duty|commission|sms alert/i],
  ['Airtime & Data', /airtime|data bundle|mtn|glo |airtel|9mobile|vtu/i],
  ['Bills & Utilities', /electric|nepa|ikedc|ekedc|dstv|gotv|startimes|water|utility|bill|netflix|spotify/i],
  ['Transport', /uber|bolt|taxi|bus|ride|fare|brt|transport/i],
  ['Fuel', /fuel|petrol|filling station|total energies|oando|conoil/i],
  ['Groceries', /supermarket|shoprite|market|provisions|food stuffs|grocer|spar |justrite/i],
  ['Food & Dining', /restaurant|chicken|kfc|food|cafe|pizza|bukka|chowdeck|eatery|dominos|domino/i],
  ['Health', /pharmacy|hospital|clinic|medic|drug/i],
  ['Rent', /rent/i],
  ['Education', /school|tuition|course|udemy|exam/i],
  ['Shopping', /jumia|konga|amazon|store|mall|fashion|shop/i],
  ['Entertainment', /cinema|movie|game|bet9ja|sportybet|club|bar |lounge/i],
  ['Savings', /piggyvest|cowrywise|savings|invest/i],
  ['Transfers', /transfer|trf|nip|ussd|pos/i],
];

const MONTHS = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
  jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
};

const DATE_PATTERNS = [
  [/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/, (match) => [match[1], match[2], match[3]]],
  [/^(\d{1,2})[-/. ](\d{1,2})[-/. ](\d{2,4})(?!\d)/, (match) => [fixYear(match[3]), match[2], match[1]]],
  [/^(\d{1,2})[-/. ]?([A-Za-z]{3})[a-z]*[-/., ]*(\d{2,4})(?!\d)/, (match) => {
    const month = MONTHS[match[2].toLowerCase()];
    return month ? [fixYear(match[3]), month, match[1]] : null;
  }],
];

const AMOUNT_PATTERN = /(?<![\d.,])(\d{1,3}(?:,\d{3})+\.\d{2}|\d+\.\d{2})(?![\d])\s?(CR|DR|Cr|Dr)?/g;
const CREDIT_PATTERN = /\b(credit|cr|deposit|salary|reversal|refund|received|inward|from)\b/i;

function fixYear(year) {
  const parsed = Number(year);
  return parsed < 100 ? 2000 + parsed : parsed;
}

function pad(value) {
  return String(value).padStart(2, '0');
}

export function todayString() {
  const today = new Date();
  return `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
}

export function guessCategory(description) {
  for (const [category, pattern] of KEYWORDS) {
    if (pattern.test(description)) return category;
  }
  return 'Other';
}

export function formatMoney(value, currency) {
  return `${currency}${Number(value).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function shortMoney(value, currency) {
  const amount = Math.abs(value);
  const short = amount >= 1e6
    ? `${(amount / 1e6).toFixed(1)}M`
    : amount >= 1e3
      ? `${(amount / 1e3).toFixed(amount >= 1e4 ? 0 : 1)}k`
      : String(Math.round(amount));
  return `${value < 0 ? '-' : ''}${currency}${short}`;
}

function parseDate(value) {
  for (const [pattern, normalize] of DATE_PATTERNS) {
    const match = value.match(pattern);
    if (!match) continue;
    const parts = normalize(match);
    if (!parts) continue;
    const [year, month, day] = parts.map(Number);
    const date = new Date(year, month - 1, day);
    if (
      month >= 1 && month <= 12 && day >= 1 && day <= 31 &&
      date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
    ) {
      return { iso: `${year}-${pad(month)}-${pad(day)}`, length: match[0].length };
    }
  }
  return null;
}

function parseStatementLines(lines) {
  const rows = [];
  let previousBalance = null;

  for (const line of lines) {
    const date = parseDate(line.trim());
    if (!date) {
      if (
        rows.length && line.trim().length < 60 &&
        !/balance|page|opening|closing|total/i.test(line) &&
        !line.match(AMOUNT_PATTERN)
      ) {
        rows[rows.length - 1].description += ` ${line.trim()}`;
      }
      continue;
    }

    const rest = line.trim().slice(date.length).trim();
    const matches = [...rest.matchAll(AMOUNT_PATTERN)];
    if (!matches.length) continue;
    const values = matches.map((match) => ({
      amount: Number.parseFloat(match[1].replace(/,/g, '')),
      tag: (match[2] || '').toUpperCase(),
      index: match.index,
    }));
    let amount;
    let isIncome;
    let description = rest.slice(0, values[0].index);
    const secondDate = parseDate(description.trim());
    if (secondDate) description = description.trim().slice(secondDate.length);

    if (values.length >= 2) {
      const balance = values[values.length - 1].amount;
      amount = values[values.length - 2].amount;
      if (previousBalance !== null) {
        const difference = balance - previousBalance;
        if (Math.abs(Math.abs(difference) - amount) < 0.02) isIncome = difference > 0;
      }
      previousBalance = balance;
      if (isIncome === undefined) {
        const tag = values[values.length - 2].tag;
        isIncome = tag === 'CR' ? true : tag === 'DR' ? false : CREDIT_PATTERN.test(description);
      }
    } else {
      amount = values[0].amount;
      isIncome = values[0].tag === 'CR' ? true
        : values[0].tag === 'DR' ? false
          : CREDIT_PATTERN.test(description);
    }

    description = description.replace(/\s+/g, ' ').replace(/^[-–:\s]+/, '').trim() || 'Transaction';
    if (amount > 0) rows.push({ date: date.iso, description, amount, type: isIncome ? 'inc' : 'exp' });
  }

  return rows.map((row) => ({
    ...row,
    category: guessCategory(row.description),
    keep: true,
  }));
}

async function readPdf(file) {
  const [pdfjsLib, workerModule] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ]);
  pdfjsLib.GlobalWorkerOptions.workerSrc = workerModule.default;
  const document = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
  const lines = [];
  for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
    const page = await document.getPage(pageNumber);
    const content = await page.getTextContent();
    const lineMap = new Map();
    for (const item of content.items) {
      if (!('str' in item) || !item.str.trim()) continue;
      const y = Math.round(item.transform[5] / 3);
      let key = [...lineMap.keys()].find((candidate) => Math.abs(candidate - y) <= 1);
      if (key === undefined) {
        key = y;
        lineMap.set(key, []);
      }
      lineMap.get(key).push({ x: item.transform[4], text: item.str });
    }
    for (const [, parts] of [...lineMap.entries()].sort((a, b) => b[0] - a[0])) {
      lines.push(parts.sort((a, b) => a.x - b.x).map((part) => part.text).join(' '));
    }
  }
  return lines;
}

function parseCsvRows(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (character === '"' && quoted && text[index + 1] === '"') {
      cell += '"';
      index += 1;
    } else if (character === '"') {
      quoted = !quoted;
    } else if (character === ',' && !quoted) {
      row.push(cell.trim());
      cell = '';
    } else if ((character === '\n' || character === '\r') && !quoted) {
      if (character === '\r' && text[index + 1] === '\n') index += 1;
      row.push(cell.trim());
      if (row.some((value) => value)) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += character;
    }
  }
  row.push(cell.trim());
  if (row.some((value) => value)) rows.push(row);
  return rows;
}

function readCsv(text) {
  const rows = parseCsvRows(text);
  if (rows.length < 2) return [];
  const headers = rows[0].map((value) => value.toLowerCase());
  const find = (pattern) => headers.findIndex((header) => pattern.test(header));
  const dateIndex = find(/date/);
  const descriptionIndex = find(/desc|narr|detail|memo|payee/);
  const amountIndex = find(/^amount$/);
  const debitIndex = find(/debit|withdraw|money out|paid out/);
  const creditIndex = find(/credit|deposit|money in|paid in/);
  const typeIndex = find(/^type$/);
  if (dateIndex < 0) return [];

  const number = (value) => Number.parseFloat(String(value || '').replace(/[^0-9.\-]/g, '')) || 0;
  const result = [];
  for (const row of rows.slice(1)) {
    const date = parseDate((row[dateIndex] || '').trim());
    if (!date) continue;
    let amount;
    let isIncome;
    if (debitIndex >= 0 || creditIndex >= 0) {
      const debit = number(row[debitIndex]);
      const credit = number(row[creditIndex]);
      if (credit > 0) {
        amount = credit;
        isIncome = true;
      } else if (debit > 0) {
        amount = debit;
        isIncome = false;
      } else continue;
    } else {
      const value = number(row[amountIndex]);
      if (!value) continue;
      amount = Math.abs(value);
      isIncome = value > 0;
      if (typeIndex >= 0 && /exp|debit|out/i.test(row[typeIndex] || '')) isIncome = false;
      if (typeIndex >= 0 && /inc|credit|in$/i.test(row[typeIndex] || '')) isIncome = true;
    }
    const description = (row[descriptionIndex] || 'Transaction').trim();
    result.push({
      date: date.iso,
      description,
      amount,
      type: isIncome ? 'inc' : 'exp',
      category: guessCategory(description),
      keep: true,
    });
  }
  return result;
}

export async function readStatement(file) {
  if (/\.csv$/i.test(file.name) || file.type === 'text/csv') {
    return readCsv(await file.text());
  }
  if (/\.pdf$/i.test(file.name) || file.type === 'application/pdf') {
    return parseStatementLines(await readPdf(file));
  }
  throw new Error(`Unsupported file: ${file.name}`);
}

export function exportTransactions(transactions, ledgerCurrency) {
  const rows = [
    ['Date', 'Description', 'Type', 'Category', 'Amount', 'Ledger currency', 'Original amount', 'Original currency', 'Conversion rate'],
    ...transactions
      .slice()
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((transaction) => [
        transaction.date,
        transaction.description,
        transaction.type === 'inc' ? 'Income' : 'Expense',
        transaction.category,
        transaction.amount,
        ledgerCurrency,
        transaction.originalAmount ?? '',
        transaction.sourceCurrency ?? '',
        transaction.exchangeRate ?? '',
      ]),
  ];
  return rows
    .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','))
    .join('\n');
}
