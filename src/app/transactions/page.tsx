"use client";

import { useState, useMemo } from "react";
import { useAgriflow } from "@/lib/state";
import type { Transaction } from "@/lib/types";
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
import { TransactionForm } from "@/components/forms/TransactionForm";
import { EmptyState } from "@/components/EmptyState";

export default function TransactionsPage() {
  const { state, actions, selectors } = useAgriflow();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filterProductId, setFilterProductId] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const handleAddTransaction = () => {
    setIsModalOpen(true);
  };

  const handleSubmitTransaction = (transaction: Transaction) => {
    actions.addTransaction(transaction);
    setIsModalOpen(false);
  };

  const handleDeleteTransaction = (transactionId: string) => {
    if (confirm("Apakah Anda yakin ingin menghapus transaksi ini?")) {
      actions.deleteTransaction(transactionId);
    }
  };

  const filteredTransactions = useMemo(() => {
    let filtered = [...state.transactions];

    // Filter by product
    if (filterProductId) {
      filtered = filtered.filter((tx) => tx.productId === filterProductId);
    }

    // Search by product name or SKU
    if (searchQuery) {
      filtered = filtered.filter((tx) => {
        const product = selectors.getProductById(tx.productId);
        if (!product) return false;

        const query = searchQuery.toLowerCase();
        return (
          product.name.toLowerCase().includes(query) ||
          product.sku.toLowerCase().includes(query)
        );
      });
    }

    // Sort by date (newest first)
    return filtered.sort(
      (a, b) =>
        new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime()
    );
  }, [state.transactions, filterProductId, searchQuery, selectors]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getTransactionBadgeVariant = (type: string) => {
    switch (type) {
      case "IN":
        return "success";
      case "OUT":
        return "warning";
      case "DAMAGED":
        return "danger";
      default:
        return "default";
    }
  };

  const getTransactionLabel = (type: string) => {
    switch (type) {
      case "IN":
        return "Masuk";
      case "OUT":
        return "Keluar";
      case "DAMAGED":
        return "Rusak";
      default:
        return type;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Transaksi</h1>
          <p className="text-slate-600">
            Kelola transaksi barang masuk, keluar, dan rusak
          </p>
        </div>
        <button
          onClick={handleAddTransaction}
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
          Catat Transaksi
        </button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label
                htmlFor="search"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Cari Produk
              </label>
              <input
                type="text"
                id="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari berdasarkan nama atau SKU..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand"
              />
            </div>
            <div className="flex-1">
              <label
                htmlFor="filter"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Filter Produk
              </label>
              <select
                id="filter"
                value={filterProductId}
                onChange={(e) => setFilterProductId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand"
              >
                <option value="">Semua Produk</option>
                {state.products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name} ({product.sku})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
              Daftar Transaksi
              {filteredTransactions.length !== state.transactions.length && (
                <span className="text-sm font-normal text-slate-500 ml-2">
                  ({filteredTransactions.length} dari{" "}
                  {state.transactions.length})
                </span>
              )}
            </h2>
            {(filterProductId || searchQuery) && (
              <button
                onClick={() => {
                  setFilterProductId("");
                  setSearchQuery("");
                }}
                className="text-sm text-slate-500 hover:text-slate-700"
              >
                Reset Filter
              </button>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {filteredTransactions.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon="📝"
                title={
                  state.transactions.length === 0
                    ? "Belum Ada Transaksi"
                    : "Tidak Ada Hasil"
                }
                description={
                  state.transactions.length === 0
                    ? "Catat transaksi pertama untuk mulai melacak pergerakan stok"
                    : "Coba ubah filter atau kata kunci pencarian"
                }
                action={
                  state.transactions.length === 0 ? (
                    <button
                      onClick={handleAddTransaction}
                      className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-brand rounded-lg hover:bg-brand/90"
                    >
                      Catat Transaksi Pertama
                    </button>
                  ) : undefined
                }
              />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Waktu</TableHead>
                  <TableHead>Produk</TableHead>
                  <TableHead>Tipe</TableHead>
                  <TableHead>Jumlah</TableHead>
                  <TableHead>Catatan</TableHead>
                  <TableHead>Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTransactions.map((transaction) => {
                  const product = selectors.getProductById(
                    transaction.productId
                  );

                  return (
                    <TableRow key={transaction.id}>
                      <TableCell>
                        <div className="text-sm">
                          <p className="font-medium">
                            {formatDate(transaction.occurredAt).split(" ")[0]}
                          </p>
                          <p className="text-slate-500">
                            {formatDate(transaction.occurredAt).split(" ")[1]}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium text-slate-900">
                            {product?.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {product?.sku}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={getTransactionBadgeVariant(transaction.type)}
                        >
                          {getTransactionLabel(transaction.type)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          <span className="font-medium">{transaction.qty}</span>
                          <span className="text-slate-500">
                            {product?.unit}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-slate-600 text-sm">
                          {transaction.note || "-"}
                        </span>
                      </TableCell>
                      <TableCell>
                        <button
                          onClick={() =>
                            handleDeleteTransaction(transaction.id)
                          }
                          className="text-danger hover:text-danger/80 text-sm font-medium"
                        >
                          Hapus
                        </button>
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
        onClose={() => setIsModalOpen(false)}
        title="Catat Transaksi"
        className="max-w-lg"
      >
        <TransactionForm
          onSubmit={handleSubmitTransaction}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>
    </div>
  );
}
