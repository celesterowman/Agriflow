"use client";

import type React from "react";

import { useState } from "react";
import type { Product, Unit } from "@/lib/types";

interface ProductFormProps {
  product?: Product;
  onSubmit: (product: Product) => void;
  onCancel: () => void;
}

const units: Unit[] = ["kg", "ikat", "pcs"];

export function ProductForm({ product, onSubmit, onCancel }: ProductFormProps) {
  const [formData, setFormData] = useState({
    name: product?.name || "",
    sku: product?.sku || "",
    unit: product?.unit || ("kg" as Unit),
    category: product?.category || "",
    min: product?.min || 0,
    initialStock: product?.initialStock || 0,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = "Nama produk wajib diisi";
    }

    if (!formData.sku.trim()) {
      newErrors.sku = "SKU wajib diisi";
    }

    if (formData.min < 0) {
      newErrors.min = "Stok minimum tidak boleh negatif";
    }

    if (formData.initialStock < 0) {
      newErrors.initialStock = "Stok awal tidak boleh negatif";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    const productData: Product = {
      id: product?.id || `p-${Date.now()}`,
      name: formData.name.trim(),
      sku: formData.sku.trim(),
      unit: formData.unit,
      category: formData.category.trim() || undefined,
      min: formData.min,
      initialStock: formData.initialStock,
    };

    onSubmit(productData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="name"
          className="block text-sm font-medium text-slate-700 mb-1"
        >
          Nama Produk *
        </label>
        <input
          type="text"
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand ${
            errors.name ? "border-danger" : "border-slate-300"
          }`}
          placeholder="Masukkan nama produk"
        />
        {errors.name && (
          <p className="text-danger text-xs mt-1">{errors.name}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="sku"
          className="block text-sm font-medium text-slate-700 mb-1"
        >
          SKU *
        </label>
        <input
          type="text"
          id="sku"
          value={formData.sku}
          onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand ${
            errors.sku ? "border-danger" : "border-slate-300"
          }`}
          placeholder="Masukkan SKU"
        />
        {errors.sku && <p className="text-danger text-xs mt-1">{errors.sku}</p>}
      </div>

      <div>
        <label
          htmlFor="unit"
          className="block text-sm font-medium text-slate-700 mb-1"
        >
          Satuan
        </label>
        <select
          id="unit"
          value={formData.unit}
          onChange={(e) =>
            setFormData({ ...formData, unit: e.target.value as Unit })
          }
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand"
        >
          {units.map((unit) => (
            <option key={unit} value={unit}>
              {unit}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="category"
          className="block text-sm font-medium text-slate-700 mb-1"
        >
          Kategori
        </label>
        <input
          type="text"
          id="category"
          value={formData.category}
          onChange={(e) =>
            setFormData({ ...formData, category: e.target.value })
          }
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand"
          placeholder="Masukkan kategori (opsional)"
        />
      </div>

      <div>
        <label
          htmlFor="min"
          className="block text-sm font-medium text-slate-700 mb-1"
        >
          Stok Minimum *
        </label>
        <input
          type="number"
          id="min"
          min="0"
          value={formData.min}
          onKeyDown={(e) => {
            if (e.key === "e") {
              e.preventDefault();
            }
          }}
          onChange={(e) =>
            setFormData({
              ...formData,
              min: Number(e.target.value),
            })
          }
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand ${
            errors.min ? "border-danger" : "border-slate-300"
          }`}
        />
        {errors.min && <p className="text-danger text-xs mt-1">{errors.min}</p>}
      </div>

      <div>
        <label
          htmlFor="initialStock"
          className="block text-sm font-medium text-slate-700 mb-1"
        >
          Stok Awal *
        </label>
        <input
          type="number"
          id="initialStock"
          min="0"
          value={formData.initialStock}
          onKeyDown={(e) => {
            if (e.key === "e") {
              e.preventDefault();
            }
          }}
          onChange={(e) =>
            setFormData({
              ...formData,
              initialStock: Number(e.target.value),
            })
          }
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand ${
            errors.initialStock ? "border-danger" : "border-slate-300"
          }`}
        />
        {errors.initialStock && (
          <p className="text-danger text-xs mt-1">{errors.initialStock}</p>
        )}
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
          {product ? "Update" : "Tambah"} Produk
        </button>
      </div>
    </form>
  );
}
