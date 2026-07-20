export type Store = {
  id: number;
  name: string;
};

export type SalesEntry = {
  id: number;
  storeId: number;
  date: string;
  cashSales: number;
  cardSales: number;
  memo: string | null;
  store: Store;
};

export type ExpenseEntry = {
  id: number;
  storeId: number;
  date: string;
  vendor: string;
  category: string;
  amount: number;
  memo: string | null;
  store: Store;
};

export type LaborEntry = {
  id: number;
  storeId: number;
  date: string;
  amount: number;
  memo: string | null;
  store: Store;
};
