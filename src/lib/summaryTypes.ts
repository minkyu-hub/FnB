export type StoreSummary = {
  storeId: number;
  storeName: string;
  cashSales: number;
  cardSales: number;
  totalSales: number;
  totalExpense: number;
  totalLabor: number;
  profit: number;
  marginPct: number;
};

export type DailyPoint = {
  date: string;
  totalSales: number;
  totalExpense: number;
  totalLabor: number;
  profit: number;
};

export type CategoryPoint = {
  category: string;
  amount: number;
};

export type SummaryResponse = {
  range: { from: string; to: string };
  stores: { id: number; name: string }[];
  byStore: StoreSummary[];
  dailyTrend: DailyPoint[];
  expenseByCategory: CategoryPoint[];
};
