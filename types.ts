
export interface BillItem {
  id: string;
  date: string;
  refNumber: string;
  amount: number;
}

export interface BillData {
  customerName: string;
  trnNumber: string;
  items: BillItem[];
}

export const FIXED_COMPANY_DETAILS = {
  name: "SAWA ADHESIVE INDUSTRIES LLC",
  location: "Al Jurf, Ajman - U.A.E.",
  poBox: "Po Box-16318",
  emirate: "Ajman"
};
