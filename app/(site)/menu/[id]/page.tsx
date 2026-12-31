import { notFound } from "next/navigation"

import { isObjectId } from "@/lib/utils"
import { MenuItemDetail } from "@/components/menu/menu-item-detail"

export default async function MenuItemPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  // Reject malformed ids before any request leaves the browser
  if (!isObjectId(id)) {
    notFound()
  }

  return <MenuItemDetail id={id} />
}
