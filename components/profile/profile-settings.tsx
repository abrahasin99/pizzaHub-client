"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Loader2Icon } from "lucide-react"

import { ApiError, profileApi } from "@/lib/api"
import { ROLE_META } from "@/lib/constants"
import { useAuthUser } from "@/lib/session"
import { getInitials } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

/**
 * Profile settings form shared by /customer/profile, /vendor/profile and
 * /admin/profile. Rendered inside DashboardShell, which guarantees a
 * signed-in user with the matching role.
 */
export function ProfileSettings() {
  const router = useRouter()
  const { user, refetch } = useAuthUser()

  const [name, setName] = useState("")
  const [businessName, setBusinessName] = useState("")
  const [image, setImage] = useState("")
  const [saving, setSaving] = useState(false)

  // Prefill once the session user resolves.
  useEffect(() => {
    if (!user) return
    setName(user.name ?? "")
    setBusinessName(user.businessName ?? "")
    setImage(user.image ?? "")
    // Only on user identity change, not on every refetch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (name.trim().length < 2) {
      toast.error("Please enter your full name.")
      return
    }

    setSaving(true)
    try {
      await profileApi.update({
        name: name.trim(),
        businessName: businessName.trim(),
        image: image.trim(),
      })
      toast.success("Profile updated")
      await refetch()
      router.refresh()
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Couldn't update your profile. Please try again."
      )
    } finally {
      setSaving(false)
    }
  }

  if (!user) return null

  return (
    <div className="max-w-2xl space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <Avatar size="lg">
              {image.trim() && <AvatarImage src={image.trim()} alt={user.name} />}
              <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
            </Avatar>
            <div>
              <CardTitle>{user.name}</CardTitle>
              <CardDescription>
                {user.email} · {ROLE_META[user.role]?.label ?? user.role}
                {user.role === "vendor" && <> · {user.subscriptionPlan} plan</>}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="profile-name">Full name</Label>
              <Input
                id="profile-name"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="profile-business">Business name</Label>
              <Input
                id="profile-business"
                placeholder="Your restaurant name"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="profile-image">Profile image URL</Label>
              <Input
                id="profile-image"
                type="url"
                placeholder="https://…"
                value={image}
                onChange={(e) => setImage(e.target.value)}
              />
            </div>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2Icon className="size-4 animate-spin" />}
              Save changes
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
