"use client"

import { useCallback, useEffect, useState } from "react"
import { ReceiptIcon } from "lucide-react"

import { adminApi, ApiError } from "@/lib/api"
import type { Transaction } from "@/lib/types"
import { formatDateTime } from "@/lib/utils"
import { EmptyState, ErrorState } from "@/components/shared/states"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

/** Admin view of payment transactions (e.g. Premium upgrades) with purchasing vendor. */
export function AdminTransactions() {
  const [transactions, setTransactions] = useState<Transaction[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const load = useCallback(async () => {
    setError(null)
    setTransactions(null)
    try {
      const res = await adminApi.transactions()
      setTransactions(res.items)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "We couldn't load transactions.")
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load, reloadKey])

  const vendorLabel = (tx: Transaction) =>
    tx.vendor?.businessName || tx.vendor?.name || tx.vendorId

  return (
    <div className="mt-12 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold tracking-tight">Payment transactions</h2>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">
            Stripe payments recorded by the server — who paid, for which plan, and how much.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setReloadKey((k) => k + 1)}>
          Refresh
        </Button>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={() => setReloadKey((k) => k + 1)} />
      ) : transactions === null ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : transactions.length === 0 ? (
        <EmptyState
          icon={ReceiptIcon}
          title="No transactions yet"
          message="Completed Stripe payments (such as Premium upgrades) will appear here."
        />
      ) : (
        <ul className="space-y-3">
          {transactions.map((tx) => (
            <li
              key={tx._id}
              className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-4"
            >
              <div className="min-w-0 flex-1">
                <p className="font-heading font-semibold">
                  {vendorLabel(tx)}{" "}
                  <span className="font-normal text-muted-foreground">· {tx.plan}</span>
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {formatDateTime(tx.createdAt)} · Stripe session {tx.stripeSessionId.slice(0, 18)}…
                </p>
              </div>
              <p className="font-heading text-lg font-bold text-primary">
                {tx.amount.toFixed(2)} {tx.currency.toUpperCase()}
              </p>
              <span className="text-sm text-muted-foreground capitalize">{tx.status}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
