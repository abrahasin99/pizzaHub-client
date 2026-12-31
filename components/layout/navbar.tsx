"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useState } from "react"
import {
  LayoutDashboardIcon,
  LogOutIcon,
  MenuIcon,
  PizzaIcon,
  UserRoundIcon,
} from "lucide-react"
import { toast } from "sonner"

import { clearJwtCache } from "@/lib/api"
import { signOut } from "@/lib/auth-client"
import { homeForRole } from "@/lib/constants"
import { useAuthUser } from "@/lib/session"
import { getInitials } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import { ThemeToggle } from "./theme-toggle"

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
  { href: "/#how-it-works", label: "How it works" },
] as const

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label="PizzaHub home">
      <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
        <PizzaIcon className="size-5" />
      </span>
      <span className="font-heading text-xl font-extrabold tracking-tight">
        Pizza<span className="text-primary">Hub</span>
      </span>
    </Link>
  )
}

function isActiveLink(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/"
  if (href.startsWith("/#")) return false
  return pathname === href || pathname.startsWith(`${href}/`)
}

interface AuthActionsProps {
  onNavigate?: () => void
  orientation?: "horizontal" | "vertical"
}

function AuthActions({ onNavigate, orientation = "horizontal" }: AuthActionsProps) {
  const { user, isLoading } = useAuthUser()
  const router = useRouter()
  const vertical = orientation === "vertical"

  async function handleSignOut() {
    const { error } = await signOut()
    clearJwtCache()
    if (error) {
      toast.error(error.message ?? "Sign out failed. Please try again.")
      return
    }
    toast.success("Signed out")
    onNavigate?.()
    router.push("/")
    router.refresh()
  }

  if (isLoading) {
    return (
      <div className={cn("flex items-center gap-2", vertical && "flex-col items-stretch")}>
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-8 w-20" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className={cn("flex items-center gap-2", vertical && "flex-col items-stretch")}>
        <Link
          href="/sign-in"
          onClick={onNavigate}
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          Sign in
        </Link>
        <Link
          href="/sign-up"
          onClick={onNavigate}
          className={buttonVariants({ size: "sm" })}
        >
          Sign up
        </Link>
      </div>
    )
  }

  const dashboardHref = homeForRole(user.role)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-2 rounded-lg px-2 py-1.5 outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50">
        <Avatar className="size-8">
          <AvatarImage src={user.image ?? undefined} alt={user.name} />
          <AvatarFallback className="bg-secondary text-xs font-semibold text-secondary-foreground">
            {getInitials(user.name)}
          </AvatarFallback>
        </Avatar>
        <span className="hidden max-w-28 truncate text-sm font-medium lg:inline">
          {user.name}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-56">
        <DropdownMenuLabel className="font-normal">
          <span className="block truncate text-sm font-semibold text-foreground">
            {user.name}
          </span>
          <span className="block truncate text-xs text-muted-foreground">{user.email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => {
            onNavigate?.()
            router.push(dashboardHref)
          }}
        >
          <LayoutDashboardIcon />
          Dashboard
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => {
            onNavigate?.()
            router.push(`${dashboardHref}/profile`)
          }}
        >
          <UserRoundIcon />
          Profile settings
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={handleSignOut}>
          <LogOutIcon />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function Navbar() {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/85 backdrop-blur-md">
      <div className="site-container flex h-16 items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                isActiveLink(pathname, link.href) && "text-primary hover:text-primary"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          <div className="hidden md:block">
            <AuthActions />
          </div>

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              className="flex size-8 items-center justify-center rounded-lg text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50 md:hidden"
              aria-label="Open navigation menu"
            >
              <MenuIcon className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader>
                <SheetTitle className="sr-only">Navigation</SheetTitle>
                <Logo />
              </SheetHeader>
              <nav className="flex flex-col gap-1 px-4" aria-label="Mobile">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                      isActiveLink(pathname, link.href) &&
                        "bg-muted text-primary"
                    )}
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
              <div className="mt-auto border-t border-border p-4">
                <AuthActions
                  orientation="vertical"
                  onNavigate={() => setMobileOpen(false)}
                />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
