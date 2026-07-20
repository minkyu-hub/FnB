export const EXPENSE_CATEGORIES = [
  "식자재",
  "임대료/관리비",
  "공과금",
  "소모품",
  "마케팅",
  "수수료",
  "유지보수",
  "기타",
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];
