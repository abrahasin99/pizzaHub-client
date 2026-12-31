"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { SearchIcon, SlidersHorizontalIcon, XIcon } from "lucide-react"

import { ApiError, menuApi } from "@/lib/api"
import { CATEGORIES } from "@/lib/constants"
import type { MenuItem, MenuSort } from "@/lib/types"
import { MenuItemCard } from "@/components/menu/menu-item-card"
import { MenuGridSkeleton } from "@/components/menu/menu-skeleton"
import { EmptyState, ErrorState } from "@/components/shared/states"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const SORT_OPTIONS: { value: MenuSort; label: string }[] = [
  { value: "default", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
]

interface FetchResult {
  key: string
  items: MenuItem[]
  error: string | null
}

export function MenuBrowser() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const q = searchParams.get("q") ?? ""
  const category = searchParams.get("category") ?? ""
  const location = searchParams.get("location") ?? ""
  const sortParam = searchParams.get("sort") ?? "default"
  const sort: MenuSort =
    sortParam === "price_asc" || sortParam === "price_desc" ? sortParam : "default"

  // Local search text, debounced into the `q` URL param
  const [searchInput, setSearchInput] = useState(q)
  const [prevQ, setPrevQ] = useState(q)
  if (q !== prevQ) {
    // Adjust state during render when the URL changes (back/forward, links)
    setPrevQ(q)
    setSearchInput(q)
  }

  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<FetchResult | null>(null)
  const [locations, setLocations] = useState<string[] | null>(null)
  const timerRef = useRef<number | null>(null)

  const queryKey = `${q}|${category}|${location}|${sort}|${attempt}`
  // Derived loading state: a result only counts once it matches the current query
  const isLoading = !result || result.key !== queryKey

  useEffect(() => {
    let cancelled = false

    menuApi
      .list({
        search: q || undefined,
        category: category || undefined,
        location: location || undefined,
        sort,
        limit: 60,
      })
      .then((res) => {
        if (!cancelled) {
          setResult({ key: queryKey, items: res.items ?? [], error: null })
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setResult({
            key: queryKey,
            items: [],
            error:
              err instanceof ApiError ? err.message : "We couldn't load the menu.",
          })
        }
      })

    return () => {
      cancelled = true
    }
  }, [queryKey, q, category, location, sort])

  useEffect(() => {
    let cancelled = false
    menuApi
      .locations()
      .then((res) => {
        if (!cancelled) setLocations(res.locations ?? [])
      })
      .catch(() => {
        if (!cancelled) setLocations([])
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
    },
    []
  )

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value) params.set(key, value)
    else params.delete(key)
    const qs = params.toString()
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }

  function handleSearchChange(event: React.ChangeEvent<HTMLInputElement>) {
    const value = event.target.value
    setSearchInput(value)
    if (timerRef.current) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => {
      // Read the live URL so a concurrent filter change isn't overwritten
      const params = new URLSearchParams(window.location.search)
      if (value) params.set("q", value)
      else params.delete("q")
      const qs = params.toString()
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
    }, 300)
  }

  function clearFilters() {
    setSearchInput("")
    router.replace(pathname, { scroll: false })
  }

  const hasFilters = Boolean(q || category || location)

  return (
    <div className="flex flex-col gap-6">
      {/* Filter toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <SearchIcon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            value={searchInput}
            onChange={handleSearchChange}
            placeholder="Search pizzas by name…"
            aria-label="Search menu items by name"
            className="pl-9"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:w-auto lg:shrink-0">
          <Select
            value={category || "all"}
            onValueChange={(value) =>
              updateParam("category", value && value !== "all" ? value : "")
            }
          >
            <SelectTrigger aria-label="Filter by category" className="w-full lg:w-48">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {CATEGORIES.map((c) => (
                <SelectItem key={c.slug} value={c.slug}>
                  {c.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={location || "all"}
            onValueChange={(value) =>
              updateParam("location", value && value !== "all" ? value : "")
            }
          >
            <SelectTrigger aria-label="Filter by location" className="w-full lg:w-44">
              <SelectValue placeholder="Location" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All locations</SelectItem>
              {(locations ?? []).map((loc) => (
                <SelectItem key={loc} value={loc}>
                  {loc}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={sort}
            onValueChange={(value) =>
              updateParam("sort", value && value !== "default" ? value : "")
            }
          >
            <SelectTrigger aria-label="Sort menu items" className="w-full lg:w-48">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Result summary */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {isLoading ? (
            "Searching the menu…"
          ) : result?.error ? (
            "Couldn't load results"
          ) : (
            <>
              <span className="font-semibold text-foreground">
                {result?.items.length ?? 0}
              </span>{" "}
              {(result?.items.length ?? 0) === 1 ? "item" : "items"} found
            </>
          )}
        </p>
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            <XIcon />
            Clear filters
          </Button>
        )}
      </div>

      {/* Results */}
      {isLoading ? (
        <MenuGridSkeleton count={6} />
      ) : result?.error ? (
        <ErrorState
          title="The menu is unavailable"
          message={result.error}
          onRetry={() => setAttempt((a) => a + 1)}
        />
      ) : result && result.items.length === 0 ? (
        <EmptyState
          icon={SlidersHorizontalIcon}
          title="No pizzas match your filters"
          message="Try a different search term, category, or location."
          action={
            hasFilters ? (
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {result?.items.map((item) => (
            <MenuItemCard key={item._id} item={item} />
          ))}
        </div>
      )}
    </div>
  )
}
