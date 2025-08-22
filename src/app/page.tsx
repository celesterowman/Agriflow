// /src/app/page.tsx
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useAgriflow } from "@/lib/state";
import type { Product, Transaction } from "@/lib/types";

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
// Jika ProductForm ada, aktifkan import berikut:
import { ProductForm } from "@/components/forms/ProductForm";

export default function DashboardPage() {
  const { state, actions, selectors } = useAgriflow();

  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);

  const summary = selectors.computeSummary();

  const criticalProducts = useMemo(() => {
    return state.products
      .filter((p) => selectors.isCritical(p.id))
      .sort(
        (a, b) =>
          selectors.computeCurrentStock(a.id) -
          selectors.computeCurrentStock(b.id)
      );
  }, [state.products, selectors]);

  const categorySummary = useMemo(() => {
    const map = new Map<
      string,
      { stockSum: number; skuCount: number; criticalCount: number }
    >();

    for (const p of state.products) {
      const cat = p.category?.trim() || "Lainnya";
      const cur = selectors.computeCurrentStock(p.id);
      const prev = map.get(cat) || {
        stockSum: 0,
        skuCount: 0,
        criticalCount: 0,
      };
      map.set(cat, {
        stockSum: prev.stockSum + cur,
        skuCount: prev.skuCount + 1,
        criticalCount: prev.criticalCount + (cur < p.min ? 1 : 0),
      });
    }
    const arr = Array.from(map.entries()).map(([category, v]) => ({
      category,
      ...v,
    }));
    const maxStock = Math.max(1, ...arr.map((i) => i.stockSum));
    return {
      rows: arr.sort((a, b) => b.stockSum - a.stockSum),
      maxStock,
    };
  }, [state.products, selectors]);

  const handleSubmitTransaction = (tx: Transaction) => {
    actions.addTransaction(tx);
    setIsTxModalOpen(false);
  };

  const handleSubmitProduct = (product: Product) => {
    actions.addProduct(product);
    setIsProductModalOpen(false);
  };

  const formatDateTime = (iso?: string | null) =>
    iso
      ? new Date(iso).toLocaleString("id-ID", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "-";

  const getStatusBadgeForProduct = (p: Product) => {
    const cur = selectors.computeCurrentStock(p.id);
    if (cur < p.min) return <Badge variant="danger">Kritis</Badge>;
    if (cur === p.min) return <Badge variant="warning">Di Ambang</Badge>;
    return <Badge variant="success">Aman</Badge>;
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-600">
            Ringkasan analitik stok & transaksi untuk{" "}
            <span className="font-semibold text-slate-800">AgriFlow</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsTxModalOpen(true)}
            className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-brand rounded-lg hover:bg-brand/90 focus:outline-none focus:ring-2 focus:ring-brand"
          >
            <PlusIcon className="w-4 h-4 mr-2" />
            Catat Transaksi
          </button>
          <button
            onClick={() => setIsProductModalOpen(true)}
            className="inline-flex items-center px-4 py-2 text-sm font-medium border rounded-lg hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-brand"
          >
            <BoxIcon className="w-4 h-4 mr-2" />
            Tambah Produk
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          title="Total SKU"
          value={summary.totalSKU.toLocaleString("id-ID")}
          icon={<BoxIcon className="w-5 h-5" />}
        />
        <KpiCard
          title="SKU Kritis"
          value={summary.criticalCount.toLocaleString("id-ID")}
          chip={
            summary.criticalCount > 0 ? (
              <Badge variant="danger">{summary.criticalCount} Kritis</Badge>
            ) : (
              <Badge variant="success">Aman</Badge>
            )
          }
          icon={<AlertIcon className="w-5 h-5" />}
        />
        <KpiCard
          title="Total Stok"
          subtitle="(berbasis unit asli per produk)"
          value={summary.totalStockAll.toLocaleString("id-ID")}
          icon={<LayersIcon className="w-5 h-5" />}
        />
        <KpiCard
          title="Transaksi Terakhir"
          value={formatDateTime(summary.lastTransactionDate)}
          icon={<ClockIcon className="w-5 h-5" />}
        />
      </div>

      {/* Grid: Kritis & Transaksi Terbaru */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Stok Kritis */}
        <Card className="xl:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">
                Stok Kritis
                {criticalProducts.length > 0 && (
                  <span className="ml-2 text-sm font-normal text-slate-500">
                    ({criticalProducts.length} SKU)
                  </span>
                )}
              </h2>
              <Link
                href="/products"
                className="text-sm text-slate-500 hover:text-slate-700"
              >
                Kelola Produk →
              </Link>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {criticalProducts.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon="✅"
                  title="Tidak ada stok kritis"
                  description="Semua produk berada di atas ambang minimum"
                  action={
                    <button
                      onClick={() => setIsTxModalOpen(true)}
                      className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-brand rounded-lg hover:bg-brand/90"
                    >
                      Catat Transaksi
                    </button>
                  }
                />
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Produk</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead>Stok</TableHead>
                    <TableHead>Min</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {criticalProducts.map((p) => {
                    const cur = selectors.computeCurrentStock(p.id);
                    return (
                      <TableRow key={p.id}>
                        <TableCell className="font-medium">{p.name}</TableCell>
                        <TableCell className="text-slate-500">
                          {p.sku}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <span className="font-semibold">{cur}</span>
                            <span className="text-slate-500 text-xs">
                              {p.unit}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>{p.min}</TableCell>
                        <TableCell>{getStatusBadgeForProduct(p)}</TableCell>
                        <TableCell className="text-right">
                          <button
                            onClick={() => setIsTxModalOpen(true)}
                            className="text-sm text-brand hover:underline"
                          >
                            Catat Transaksi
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

        {/* Transaksi Terbaru */}
        <Card className="xl:col-span-1">
          <CardHeader>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">
                Transaksi Terbaru
              </h2>
              <Link
                href="/transactions"
                className="text-sm text-slate-500 hover:text-slate-700"
              >
                Lihat semua →
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {summary.recentTransactions.length === 0 ? (
              <EmptyState
                icon="📝"
                title="Belum ada transaksi"
                description="Catat transaksi pertama untuk mulai melacak pergerakan stok"
                action={
                  <button
                    onClick={() => setIsTxModalOpen(true)}
                    className="inline-flex items-center px-3 py-2 text-sm font-medium text-white bg-brand rounded-lg hover:bg-brand/90"
                  >
                    Catat Transaksi
                  </button>
                }
              />
            ) : (
              <ul className="divide-y">
                {summary.recentTransactions.map((tx) => {
                  const product = selectors.getProductById(tx.productId);
                  const badge =
                    tx.type === "IN"
                      ? { variant: "success" as const, label: "Masuk" }
                      : tx.type === "OUT"
                      ? { variant: "warning" as const, label: "Keluar" }
                      : { variant: "danger" as const, label: "Rusak" };

                  return (
                    <li
                      key={tx.id}
                      className="py-3 flex items-start justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{product?.name}</span>
                          <Badge variant={badge.variant}>{badge.label}</Badge>
                        </div>
                        <div className="text-xs text-slate-500 mt-1">
                          {formatDateTime(tx.occurredAt)} · {tx.qty}{" "}
                          {product?.unit}
                        </div>
                        {tx.note && (
                          <div className="text-sm text-slate-600 mt-0.5">
                            {tx.note}
                          </div>
                        )}
                      </div>
                      <span className="text-xs text-slate-500">
                        {product?.sku}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Ringkasan Kategori */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-slate-900">
            Ringkasan Kategori
          </h2>
        </CardHeader>
        <CardContent>
          {categorySummary.rows.length === 0 ? (
            <EmptyState
              icon="📦"
              title="Belum ada data"
              description="Tambahkan produk untuk melihat ringkasan per kategori"
            />
          ) : (
            <div className="space-y-4">
              {categorySummary.rows.map((row) => {
                const pct = Math.round(
                  (row.stockSum / categorySummary.maxStock) * 100
                );
                return (
                  <div
                    key={row.category}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                  >
                    <div className="min-w-48">
                      <div className="font-medium">{row.category}</div>
                      <div className="text-xs text-slate-500">
                        {row.skuCount} SKU · {row.criticalCount} kritis
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full bg-brand"
                          style={{ width: `${pct}%` }}
                          aria-label={`Stok ${row.stockSum}`}
                        />
                      </div>
                    </div>
                    <div className="text-right sm:w-32">
                      <span className="font-semibold">{row.stockSum}</span>
                      <span className="text-xs text-slate-500">
                        {" "}
                        total unit
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modals */}
      <Modal
        isOpen={isTxModalOpen}
        onClose={() => setIsTxModalOpen(false)}
        title="Catat Transaksi"
        className="max-w-lg"
      >
        <TransactionForm
          onSubmit={handleSubmitTransaction}
          onCancel={() => setIsTxModalOpen(false)}
        />
      </Modal>

      {/* Aktifkan modal ini jika ProductForm tersedia */}
      <Modal
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        title="Tambah Produk"
        className="max-w-lg"
      >
        <ProductForm
          onSubmit={handleSubmitProduct}
          onCancel={() => setIsProductModalOpen(false)}
        />
      </Modal>
    </div>
  );
}

/* ----------------------- Subcomponents & Icons ----------------------- */

function KpiCard({
  title,
  value,
  subtitle,
  chip,
  icon,
}: {
  title: string;
  value: string;
  subtitle?: string;
  chip?: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-sm text-slate-500">{title}</div>
            <div className="mt-1 text-2xl font-semibold text-slate-900">
              {value}
            </div>
            {subtitle && (
              <div className="text-xs text-slate-500 mt-1">{subtitle}</div>
            )}
          </div>
          <div className="p-2 rounded-lg bg-brand/10 text-brand">{icon}</div>
        </div>
        {chip && <div className="mt-3">{chip}</div>}
      </CardContent>
    </Card>
  );
}

/* Simple inline icons (no external libs) */
function PlusIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <path
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 5v14M5 12h14"
      />
    </svg>
  );
}
function BoxIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <path
        strokeWidth={2}
        d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"
      />
      <path strokeWidth={2} d="M3.3 7.3 12 12l8.7-4.7M12 22V12" />
    </svg>
  );
}

function AlertIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <path
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 9v4m0 4h.01"
      />
      <path
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m10.29 3.86-9 15.59A2 2 0 0 0 3 22h18a2 2 0 0 0 1.71-2.55l-9-15.59a2 2 0 0 0-3.42 0Z"
      />
    </svg>
  );
}
function LayersIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <path
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m12 2 9 5-9 5-9-5 9-5Zm0 10 9 5-9 5-9-5 9-5Z"
      />
    </svg>
  );
}
function ClockIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <circle cx="12" cy="12" r="9" strokeWidth={2} />
      <path
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 7v5l3 3"
      />
    </svg>
  );
}
