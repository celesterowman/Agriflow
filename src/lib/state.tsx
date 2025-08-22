"use client";

import type React from "react";
import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useMemo,
} from "react";
import type { AppState, AppAction, Product, Transaction } from "./types";
import { SEED_PRODUCTS } from "./seed";
import { saveToStorage, loadFromStorage } from "./storage";

const initialState: AppState = {
  products: SEED_PRODUCTS,
  transactions: [],
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "ADD_PRODUCT":
      return {
        ...state,
        products: [...state.products, action.payload],
      };
    case "UPDATE_PRODUCT":
      return {
        ...state,
        products: state.products.map((p) =>
          p.id === action.payload.id ? action.payload : p
        ),
      };
    case "DELETE_PRODUCT":
      return {
        ...state,
        products: state.products.filter((p) => p.id !== action.payload),
        transactions: state.transactions.filter(
          (t) => t.productId !== action.payload
        ),
      };
    case "ADD_TRANSACTION":
      return {
        ...state,
        transactions: [...state.transactions, action.payload],
      };
    case "DELETE_TRANSACTION":
      return {
        ...state,
        transactions: state.transactions.filter((t) => t.id !== action.payload),
      };
    case "RESET_ALL":
      return initialState;
    case "LOAD_STATE":
      return action.payload;
    default:
      return state;
  }
}

interface AgriflowContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  actions: {
    addProduct: (product: Product) => void;
    updateProduct: (product: Product) => void;
    deleteProduct: (productId: string) => void;
    addTransaction: (tx: Transaction) => void;
    deleteTransaction: (txId: string) => void;
    resetAll: () => void;
  };
  selectors: {
    getProductById: (id: string) => Product | undefined;
    getTransactionsByProduct: (id: string) => Transaction[];
    computeCurrentStock: (productId: string) => number;
    isCritical: (productId: string) => boolean;
    computeSummary: () => {
      totalSKU: number;
      criticalCount: number;
      totalStockAll: number;
      recentTransactions: Transaction[];
      lastTransactionDate: string | null;
    };
  };
}

const AgriflowContext = createContext<AgriflowContextType | undefined>(
  undefined
);

export function AgriflowProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Load from localStorage on mount
  useEffect(() => {
    const stored = loadFromStorage();
    if (stored) {
      // Merge with seed data to ensure we have all seed products
      const mergedProducts = [...SEED_PRODUCTS];
      stored.products.forEach((storedProduct) => {
        const existingIndex = mergedProducts.findIndex(
          (p) => p.id === storedProduct.id
        );
        if (existingIndex >= 0) {
          mergedProducts[existingIndex] = storedProduct;
        } else {
          mergedProducts.push(storedProduct);
        }
      });

      dispatch({
        type: "LOAD_STATE",
        payload: {
          products: mergedProducts,
          transactions: stored.transactions || [],
        },
      });
    }
  }, []);

  // Save to localStorage on state change
  useEffect(() => {
    saveToStorage(state);
  }, [state]);

  const actions = useMemo(
    () => ({
      addProduct: (product: Product) =>
        dispatch({ type: "ADD_PRODUCT", payload: product }),
      updateProduct: (product: Product) =>
        dispatch({ type: "UPDATE_PRODUCT", payload: product }),
      deleteProduct: (productId: string) =>
        dispatch({ type: "DELETE_PRODUCT", payload: productId }),
      addTransaction: (tx: Transaction) =>
        dispatch({ type: "ADD_TRANSACTION", payload: tx }),
      deleteTransaction: (txId: string) =>
        dispatch({ type: "DELETE_TRANSACTION", payload: txId }),
      resetAll: () => dispatch({ type: "RESET_ALL" }),
    }),
    []
  );

  const selectors = useMemo(
    () => ({
      getProductById: (id: string) => state.products.find((p) => p.id === id),

      getTransactionsByProduct: (id: string) =>
        state.transactions.filter((t) => t.productId === id),

      computeCurrentStock: (productId: string) => {
        const product = state.products.find((p) => p.id === productId);
        if (!product) return 0;

        const transactions = state.transactions.filter(
          (t) => t.productId === productId
        );
        const inQty = transactions
          .filter((t) => t.type === "IN")
          .reduce((sum, t) => sum + t.qty, 0);
        const outQty = transactions
          .filter((t) => t.type === "OUT")
          .reduce((sum, t) => sum + t.qty, 0);
        const damagedQty = transactions
          .filter((t) => t.type === "DAMAGED")
          .reduce((sum, t) => sum + t.qty, 0);

        return product.initialStock + inQty - outQty - damagedQty;
      },

      isCritical: (productId: string) => {
        const product = state.products.find((p) => p.id === productId);
        if (!product) return false;

        const currentStock = selectors.computeCurrentStock(productId);
        return currentStock < product.min;
      },

      computeSummary: () => {
        const totalSKU = state.products.length;
        const criticalCount = state.products.filter((p) =>
          selectors.isCritical(p.id)
        ).length;
        const totalStockAll = state.products.reduce(
          (sum, p) => sum + selectors.computeCurrentStock(p.id),
          0
        );
        const recentTransactions = [...state.transactions]
          .sort(
            (a, b) =>
              new Date(b.occurredAt).getTime() -
              new Date(a.occurredAt).getTime()
          )
          .slice(0, 5);

        const lastTransactionDate =
          state.transactions.length > 0
            ? recentTransactions[0]?.occurredAt || null
            : null;

        return {
          totalSKU,
          criticalCount,
          totalStockAll,
          recentTransactions,
          lastTransactionDate,
        };
      },
    }),
    [state]
  );

  return (
    <AgriflowContext.Provider value={{ state, dispatch, actions, selectors }}>
      {children}
    </AgriflowContext.Provider>
  );
}

export function useAgriflow() {
  const context = useContext(AgriflowContext);
  if (context === undefined) {
    throw new Error("useAgriflow must be used within an AgriflowProvider");
  }
  return context;
}
