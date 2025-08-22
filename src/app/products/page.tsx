"use client";

import { useState } from "react";
import { useAgriflow } from "@/lib/state";
import type { Product } from "@/lib/types";
import { Card, CardContent, CardHeader } from "@/components/Card";
import { Badge } from "@/components/Badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/Table";
import { Modal } from "@/components/Modal";
import { ProductForm } from "@/components/forms/ProductForm";
import { EmptyState } from "@/components/EmptyState";

export default function ProductsPage() {
  const { state, actions, selectors } = useAgriflow();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | undefined>();

  const handleAddProduct = () => {
    setEditingProduct(undefined);
    setIsModalOpen(true);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleSubmitProduct = (product: Product) => {
    if (editingProduct) {
      actions.updateProduct(product);
    } else {
      actions.addProduct(product);
    }
    setIsModalOpen(false);
    setEditingProduct(undefined);
  };

  const handleDeleteProduct = (productId: string) => {
    if (
      confirm(
        "Apakah Anda yakin ingin menghapus produk ini? Semua transaksi terkait juga akan dihapus."
      )
    ) {
      actions.deleteProduct(productId);
    }
  };

  const getStockStatus = (productId: string) => {
    const product = selectors.getProductById(productId);
    const currentStock = selectors.computeCurrentStock(productId);

    if (!product) return { label: "Unknown", variant: "default" as const };

    if (currentStock < product.min) {
      return { label: "Kritis", variant: "danger" as const };
    } else if (currentStock === product.min) {
      return { label: "Di Ambang", variant: "warning" as const };
    } else {
      return { label: "Aman", variant: "success" as const };
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Produk</h1>
          <p className="text-slate-600">Kelola master data produk dan stok</p>
        </div>
        <button
          onClick={handleAddProduct}
          className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-brand rounded-lg hover:bg-brand/90 focus:outline-none focus:ring-2 focus:ring-brand"
        >
          <svg
            className="w-4 h-4 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
          Tambah Produk
        </button>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-slate-900">
            Daftar Produk
          </h2>
        </CardHeader>
        <CardContent className="p-0">
          {state.products.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="Belum Ada Produk"
                description="Tambahkan produk pertama untuk mulai mengelola stok"
                action={
                  <button
                    onClick={handleAddProduct}
                    className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-brand rounded-lg hover:bg-brand/90"
                  >
                    Tambah Produk Pertama
                  </button>
                }
              />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead>Satuan</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead>Stok Saat Ini</TableHead>
                  <TableHead>Min</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {state.products.map((product) => {
                  const currentStock = selectors.computeCurrentStock(
                    product.id
                  );
                  const status = getStockStatus(product.id);

                  return (
                    <TableRow key={product.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium text-slate-900">
                            {product.name}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-slate-600">{product.sku}</span>
                      </TableCell>
                      <TableCell>
                        <span className="text-slate-600">{product.unit}</span>
                      </TableCell>
                      <TableCell>
                        <span className="text-slate-600">
                          {product.category || "-"}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          <span className="font-medium">{currentStock}</span>
                          <span className="text-slate-500">{product.unit}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-slate-600">
                          {product.min} {product.unit}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge variant={status.variant}>{status.label}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleEditProduct(product)}
                            className="text-brand hover:text-brand/80 text-sm font-medium"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(product.id)}
                            className="text-danger hover:text-danger/80 text-sm font-medium"
                          >
                            Hapus
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingProduct(undefined);
        }}
        title={editingProduct ? "Edit Produk" : "Tambah Produk"}
        className="max-w-lg"
      >
        <ProductForm
          product={editingProduct}
          onSubmit={handleSubmitProduct}
          onCancel={() => {
            setIsModalOpen(false);
            setEditingProduct(undefined);
          }}
        />
      </Modal>
    </div>
  );
}
