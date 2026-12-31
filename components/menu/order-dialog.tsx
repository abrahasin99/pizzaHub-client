"use client"

import { useState } from "react"
import { toast } from "sonner"

import { ApiError, orderApi } from "@/lib/api"
import { categoryLabel } from "@/lib/constants"
import { formatPrice, todayIsoDate } from "@/lib/utils"
import type { MenuItem } from "@/lib/types"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

interface OrderDialogProps {
  item: MenuItem
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function OrderDialog({ item, open, onOpenChange }: OrderDialogProps) {
  const [deliveryDate, setDeliveryDate] = useState("")
  const [deliveryAddress, setDeliveryAddress] = useState("")
  const [message, setMessage] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const minDate = todayIsoDate()

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!deliveryDate) {
      toast.error("Choose a delivery date.")
      return
    }
    if (deliveryDate < minDate) {
      toast.error("Delivery date can't be in the past.")
      return
    }
    if (deliveryAddress.trim().length < 10) {
      toast.error("Enter a full delivery address (at least 10 characters).")
      return
    }

    setSubmitting(true)
    try {
      await orderApi.create({
        itemId: item._id,
        deliveryDate,
        deliveryAddress: deliveryAddress.trim(),
        message: message.trim() || undefined,
      })
      toast.success("Order placed", {
        description: `${item.itemName} — the vendor will review it shortly.`,
      })
      setDeliveryDate("")
      setDeliveryAddress("")
      setMessage("")
      onOpenChange(false)
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "We couldn't place your order."
      )
    } finally {
      setSubmitting(false)
    }
  }

  const vendorName = item.vendor?.businessName || item.vendor?.name || "the vendor"

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Order {item.itemName}</DialogTitle>
          <DialogDescription>
            {categoryLabel(item.category)} · {formatPrice(item.price)} · from{" "}
            {vendorName}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="delivery-date">Delivery date</Label>
            <Input
              id="delivery-date"
              type="date"
              min={minDate}
              required
              value={deliveryDate}
              onChange={(e) => setDeliveryDate(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="delivery-address">Delivery address</Label>
            <Textarea
              id="delivery-address"
              placeholder="House, street, area, city…"
              required
              rows={2}
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="order-message">Special instructions (optional)</Label>
            <Textarea
              id="order-message"
              placeholder="Extra cheese, no onions, ring the bell twice…"
              rows={2}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          <DialogFooter className="gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Placing order…" : "Place order"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
