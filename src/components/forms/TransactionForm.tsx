"use client";

import type React from "react";

import { useState } from "react";
import type { Transaction, TxType } from "@/lib/types";
import { useAgriflow } from "@/lib/state";

interface TransactionFormProps {
  onSubmit: (transaction: Transaction) => void;
  onCancel: () => void;
}

export function TransactionForm({ onSubmit, onCancel }: TransactionFormProps) {
  const { state, selectors } = useAgriflow();

  const [formData, setFormData] = useState({
    productId: "",
    type: "IN" as TxType,
    qty: 0,
    note: "",
    occurredAt: new Date().toISOString().slice(0, 16), // YYYY-MM-DDTHH:mm
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showConfirmation, setShowConfirmation] = useState(false);

  const selectedProduct = selectors.getProductById(formData.productId);
  const currentStock = selectedProduct
    ? selectors.computeCurrentStock(formData.productId)
    : 0;

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.productId) {
      newErrors.productId = "Produk wajib dipilih";
    }

    if (formData.qty <= 0) {
      newErrors.qty = "Jumlah harus lebih dari 0";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    // Check if OUT/DAMAGED exceeds current stock
    if (
      (formData.type === "OUT" || formData.type === "DAMAGED") &&
      formData.qty > currentStock
    ) {
      setShowConfirmation(true);
      return;
    }

    submitTransaction();
  };

  const submitTransaction = () => {
    const transaction: Transaction = {
      id: `tx-${Date.now()}`,
      productId: formData.productId,
      type: formData.type,
      qty: formData.qty,
      note: formData.note.trim() || undefined,
      occurredAt: new Date(formData.occurredAt).toISOString(),
    };

    onSubmit(transaction);
  };

  const confirmSubmit = () => {
    setShowConfirmation(false);
    submitTransaction();
  };

  if (showConfirmation) {
    return (
      <div className="text-center space-y-4">
        <div className="text-warning text-4xl mb-4">⚠️</div>
        <h3 className="text-lg font-semibold text-slate-900">
          Konfirmasi Transaksi
        </h3>
        <p className="text-slate-600">
          Jumlah {formData.type === "OUT" ? "keluar" : "rusak"} ({formData.qty}{" "}
          {selectedProduct?.unit}) melebihi stok saat ini ({currentStock}{" "}
          {selectedProduct?.unit}).
        </p>
        <p className="text-sm text-slate-500">
          Stok akan menjadi negatif setelah transaksi ini. Apakah Anda yakin
          ingin melanjutkan?
        </p>
        <div className="flex justify-center space-x-3 pt-4">
          <button
            onClick={() => setShowConfirmation(false)}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
          >
            Batal
          </button>
          <button
            onClick={confirmSubmit}
            className="px-4 py-2 text-sm font-medium text-white bg-warning rounded-lg hover:bg-warning/90"
          >
            Ya, Lanjutkan
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="productId"
          className="block text-sm font-medium text-slate-700 mb-1"
        >
          Produk *
        </label>
        <select
          id="productId"
          value={formData.productId}
          onChange={(e) =>
            setFormData({ ...formData, productId: e.target.value })
          }
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand ${
            errors.productId ? "border-danger" : "border-slate-300"
          }`}
        >
          <option value="">Pilih produk</option>
          {state.products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.name} ({product.sku}) - Stok:{" "}
              {selectors.computeCurrentStock(product.id)} {product.unit}
            </option>
          ))}
        </select>
        {errors.productId && (
          <p className="text-danger text-xs mt-1">{errors.productId}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">
          Jenis Transaksi *
        </label>
        <div className="space-y-2">
          {[
            { value: "IN", label: "Barang Masuk", color: "success" },
            { value: "OUT", label: "Barang Keluar", color: "warning" },
            { value: "DAMAGED", label: "Barang Rusak", color: "danger" },
          ].map((option) => (
            <label key={option.value} className="flex items-center">
              <input
                type="radio"
                name="type"
                value={option.value}
                checked={formData.type === option.value}
                onChange={(e) =>
                  setFormData({ ...formData, type: e.target.value as TxType })
                }
                className="mr-3 text-brand focus:ring-brand"
              />
              <span className="text-sm text-slate-700">{option.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label
          htmlFor="qty"
          className="block text-sm font-medium text-slate-700 mb-1"
        >
          Jumlah * {selectedProduct && `(${selectedProduct.unit})`}
        </label>
        <input
          type="number"
          id="qty"
          min="1"
          value={formData.qty || ""}
          onKeyDown={(e) => {
            if (e.key === "e") {
              e.preventDefault();
            }
          }}
          onChange={(e) =>
            setFormData({
              ...formData,
              qty: Number(e.target.value),
            })
          }
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand ${
            errors.qty ? "border-danger" : "border-slate-300"
          }`}
          placeholder="Masukkan jumlah"
        />
        {errors.qty && <p className="text-danger text-xs mt-1">{errors.qty}</p>}
        {selectedProduct && (
          <p className="text-xs text-slate-500 mt-1">
            Stok saat ini: {currentStock} {selectedProduct.unit}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="note"
          className="block text-sm font-medium text-slate-700 mb-1"
        >
          Catatan
        </label>
        <textarea
          id="note"
          rows={3}
          value={formData.note}
          onChange={(e) => setFormData({ ...formData, note: e.target.value })}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand"
          placeholder="Catatan tambahan (opsional)"
        />
      </div>

      <div>
        <label
          htmlFor="occurredAt"
          className="block text-sm font-medium text-slate-700 mb-1"
        >
          Waktu Transaksi *
        </label>
        <input
          type="datetime-local"
          id="occurredAt"
          value={formData.occurredAt}
          onChange={(e) =>
            setFormData({ ...formData, occurredAt: e.target.value })
          }
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand"
        />
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-brand"
        >
          Batal
        </button>
        <button
          type="submit"
          className="px-4 py-2 text-sm font-medium text-white bg-brand rounded-lg hover:bg-brand/90 focus:outline-none focus:ring-2 focus:ring-brand"
        >
          Catat Transaksi
        </button>
      </div>
    </form>
  );
}
