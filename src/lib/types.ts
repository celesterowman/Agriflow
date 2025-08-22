export type Unit = "kg" | "ikat" | "pcs";

export type Product = {
  id: string;
  name: string;
  sku: string;
  unit: Unit;
  category?: string;
  min: number;
  initialStock: number;
};

export type TxType = "IN" | "OUT" | "DAMAGED";

export type Transaction = {
  id: string;
  productId: string;
  type: TxType;
  qty: number;
  note?: string;
  occurredAt: string; // ISO string
};

export type AppState = {
  products: Product[];
  transactions: Transaction[];
};

export type AppAction =
  | { type: "ADD_PRODUCT"; payload: Product }
  | { type: "UPDATE_PRODUCT"; payload: Product }
  | { type: "DELETE_PRODUCT"; payload: string }
  | { type: "ADD_TRANSACTION"; payload: Transaction }
  | { type: "DELETE_TRANSACTION"; payload: string }
  | { type: "RESET_ALL" }
  | { type: "LOAD_STATE"; payload: AppState };
