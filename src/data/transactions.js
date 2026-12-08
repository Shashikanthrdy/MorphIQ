import { getReferenceDate, getRelativeDateParts } from '../utils/dateUtils';

function buildSampleTransactions(referenceDate = getReferenceDate()) {
  return [
    {
      id: 'TXN-94825',
      customer: 'Vertex Logistics',
      contact: 'ap@vertexlogistics.in',
      ...getRelativeDateParts(0, '10:45', referenceDate),
      amount: 96400,
      paymentMethod: 'Credit Card',
      gateway: 'HDFC CyberSource',
      status: 'Failed',
      failureReason: 'Issuer gateway timeout',
    },
    {
      id: 'TXN-94824',
      customer: 'NexaPay Retail',
      contact: 'accounts@nexapay.in',
      ...getRelativeDateParts(0, '09:52', referenceDate),
      amount: 74900,
      paymentMethod: 'Debit Card',
      gateway: 'ICICI PaySeal',
      status: 'Failed',
      failureReason: '3DS authentication declined',
    },
    {
      id: 'TXN-94823',
      customer: 'FinCore Enterprise',
      contact: 'billing@fincore.in',
      ...getRelativeDateParts(0, '09:18', referenceDate),
      amount: 284500,
      paymentMethod: 'NEFT',
      gateway: 'RBI NEFT Direct',
      status: 'Successful',
    },
    {
      id: 'TXN-94822',
      customer: 'MetroQuick Supply',
      contact: 'vendor@metroquick.in',
      ...getRelativeDateParts(0, '08:40', referenceDate),
      amount: 188200,
      paymentMethod: 'UPI',
      gateway: 'NPCI UPI Switch',
      status: 'Pending',
    },
    {
      id: 'TXN-94821',
      customer: 'CloudB2B Systems',
      contact: 'finance@cloudb2b.in',
      ...getRelativeDateParts(0, '08:05', referenceDate),
      amount: 142000,
      paymentMethod: 'UPI',
      gateway: 'NPCI UPI Switch',
      status: 'Successful',
    },
    {
      id: 'TXN-94820',
      customer: 'Groww Investments',
      contact: 'ops@groww.in',
      ...getRelativeDateParts(1, '19:04', referenceDate),
      amount: 112000,
      paymentMethod: 'Credit Card',
      gateway: 'HDFC CyberSource',
      status: 'Failed',
      failureReason: 'Insufficient card limit',
    },
    {
      id: 'TXN-94819',
      customer: 'CRED Commerce',
      contact: 'settlements@cred.club',
      ...getRelativeDateParts(1, '16:30', referenceDate),
      amount: 315000,
      paymentMethod: 'Net Banking',
      gateway: 'Axis Corporate',
      status: 'Successful',
    },
    {
      id: 'TXN-94818',
      customer: 'Lenskart Solutions',
      contact: 'finance@lenskart.in',
      ...getRelativeDateParts(1, '14:12', referenceDate),
      amount: 63500,
      paymentMethod: 'UPI',
      gateway: 'NPCI UPI Switch',
      status: 'Pending',
    },
    {
      id: 'TXN-94817',
      customer: 'Zerodha Broking',
      contact: 'treasury@zerodha.com',
      ...getRelativeDateParts(2, '17:05', referenceDate),
      amount: 420000,
      paymentMethod: 'NEFT',
      gateway: 'RBI NEFT Direct',
      status: 'Successful',
    },
    {
      id: 'TXN-94816',
      customer: 'Nykaa Retail',
      contact: 'payments@nykaa.com',
      ...getRelativeDateParts(2, '15:40', referenceDate),
      amount: 129600,
      paymentMethod: 'Credit Card',
      gateway: 'HDFC CyberSource',
      status: 'Successful',
    },
    {
      id: 'TXN-94815',
      customer: 'Freshworks India',
      contact: 'in-billing@freshworks.com',
      ...getRelativeDateParts(3, '11:19', referenceDate),
      amount: 256000,
      paymentMethod: 'Net Banking',
      gateway: 'Axis Corporate',
      status: 'Successful',
    },
    {
      id: 'TXN-94814',
      customer: 'Postman Labs India',
      contact: 'billing@postman.com',
      ...getRelativeDateParts(4, '16:33', referenceDate),
      amount: 403500,
      paymentMethod: 'NEFT',
      gateway: 'RBI NEFT Direct',
      status: 'Successful',
    },
  ];
}

export const TRANSACTIONS_DATA = buildSampleTransactions();

export const TRANSACTION_SUMMARY_BY_TIMEFRAME = {
  '7d': {
    totalRevenue: 642800,
    revenueGrowth: 9.4,
    totalTransactions: 4612,
    transactionsGrowth: 6.1,
    successfulTransactions: 4468,
    successfulGrowth: 7.8,
    failedTransactions: 108,
    failedGrowth: -4.1,
    pendingTransactions: 36,
    avgTransactionValue: 1394,
    successRate: 96.9,
    sparklines: {
      revenue: [78, 84, 81, 92, 96, 102, 109],
      total: [590, 620, 610, 670, 690, 712, 720],
      success: [570, 601, 592, 650, 671, 691, 693],
      failed: [18, 17, 16, 15, 14, 15, 13],
    },
  },
  '30d': {
    totalRevenue: 2485600,
    revenueGrowth: 12.8,
    totalTransactions: 18643,
    transactionsGrowth: 8.4,
    successfulTransactions: 17892,
    successfulGrowth: 10.2,
    failedTransactions: 537,
    failedGrowth: -3.2,
    pendingTransactions: 214,
    avgTransactionValue: 1349,
    successRate: 96.0,
    sparklines: {
      revenue: [182, 196, 191, 214, 228, 241, 265],
      total: [2310, 2440, 2390, 2580, 2710, 2890, 3109],
      success: [2230, 2360, 2315, 2510, 2635, 2810, 3032],
      failed: [86, 82, 84, 79, 73, 68, 65],
    },
  },
  '90d': {
    totalRevenue: 7142900,
    revenueGrowth: 16.2,
    totalTransactions: 53840,
    transactionsGrowth: 11.7,
    successfulTransactions: 52110,
    successfulGrowth: 12.9,
    failedTransactions: 1412,
    failedGrowth: -5.6,
    pendingTransactions: 318,
    avgTransactionValue: 1327,
    successRate: 96.8,
    sparklines: {
      revenue: [590, 635, 680, 710, 765, 810, 890],
      total: [6800, 7120, 7350, 7600, 7980, 8340, 8650],
      success: [6560, 6890, 7110, 7360, 7730, 8090, 8370],
      failed: [240, 228, 215, 205, 192, 180, 152],
    },
  },
  '12m': {
    totalRevenue: 28460000,
    revenueGrowth: 24.5,
    totalTransactions: 214920,
    transactionsGrowth: 19.3,
    successfulTransactions: 208410,
    successfulGrowth: 21.1,
    failedTransactions: 5120,
    failedGrowth: -8.4,
    pendingTransactions: 1390,
    avgTransactionValue: 1324,
    successRate: 97.0,
    sparklines: {
      revenue: [1850, 2040, 2190, 2380, 2510, 2740, 2980],
      total: [14200, 15600, 16900, 18100, 19400, 20800, 22400],
      success: [13700, 15090, 16380, 17560, 18840, 20210, 21780],
      failed: [520, 495, 470, 445, 410, 385, 360],
    },
  },
};

/**
 * Derive exact sample-ledger distribution when a specific day/period filter is active,
 * or aggregate summary distribution for rolling timeframes.
 */
export function getTransactionDistribution(timeframe = '30d', periodFilter = null) {
  if (periodFilter === 'today' || periodFilter === 'yesterday') {
    const matching = TRANSACTIONS_DATA.filter((t) => matchesTransactionPeriod(t, periodFilter));
    const successful = matching.filter((t) => t.status === 'Successful').length;
    const failed = matching.filter((t) => t.status === 'Failed').length;
    const pending = matching.filter((t) => t.status === 'Pending').length;
    const total = matching.length;
    const safeDiv = Math.max(total, 1);

    return {
      total,
      isSampleScoped: true,
      items: [
        {
          name: 'Successful',
          value: successful,
          percentage: ((successful / safeDiv) * 100).toFixed(1),
          color: '#23805A',
        },
        {
          name: 'Failed',
          value: failed,
          percentage: ((failed / safeDiv) * 100).toFixed(1),
          color: '#C2413B',
        },
        {
          name: 'Pending',
          value: pending,
          percentage: ((pending / safeDiv) * 100).toFixed(1),
          color: '#B7791F',
        },
      ],
    };
  }

  const summary =
    TRANSACTION_SUMMARY_BY_TIMEFRAME[timeframe] || TRANSACTION_SUMMARY_BY_TIMEFRAME['30d'];
  const total =
    summary.successfulTransactions + summary.failedTransactions + summary.pendingTransactions;

  return {
    total,
    isSampleScoped: false,
    items: [
      {
        name: 'Successful',
        value: summary.successfulTransactions,
        percentage: ((summary.successfulTransactions / total) * 100).toFixed(1),
        color: '#23805A',
      },
      {
        name: 'Failed',
        value: summary.failedTransactions,
        percentage: ((summary.failedTransactions / total) * 100).toFixed(1),
        color: '#C2413B',
      },
      {
        name: 'Pending',
        value: summary.pendingTransactions,
        percentage: ((summary.pendingTransactions / total) * 100).toFixed(1),
        color: '#B7791F',
      },
    ],
  };
}

/**
 * Match sample transaction rows to an intent period.
 */
export function matchesTransactionPeriod(transaction, period, referenceDate = getReferenceDate()) {
  if (!period) return true;

  const transactionDate = transaction?.isoDate?.slice(0, 10);
  if (!transactionDate) return false;

  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  const dayKey = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  const transactionDay = new Date(`${transactionDate}T00:00:00`);

  if (period === 'today') return transactionDate === dayKey(today);
  if (period === 'yesterday') {
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    return transactionDate === dayKey(yesterday);
  }
  if (period === 'this_month') {
    return (
      transactionDay.getFullYear() === today.getFullYear() &&
      transactionDay.getMonth() === today.getMonth()
    );
  }
  if (period === 'last_month') {
    const start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    return (
      transactionDay >= start &&
      transactionDay < new Date(today.getFullYear(), today.getMonth(), 1)
    );
  }

  const dayCount =
    period === 'this_week' ? 7 : period === 'last_30_days' ? 30 : period === 'last_90_days' ? 90 : null;
  if (dayCount) {
    const start = new Date(today);
    start.setDate(start.getDate() - dayCount + 1);
    if (period === 'this_week') {
      const daysSinceMonday = (today.getDay() + 6) % 7;
      start.setDate(today.getDate() - daysSinceMonday);
    }
    return transactionDay >= start && transactionDay < new Date(today.getTime() + 86400000);
  }

  return true;
}
