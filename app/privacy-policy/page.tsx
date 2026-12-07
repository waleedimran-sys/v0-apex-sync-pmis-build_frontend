import { redirect } from "next/navigation"

/** Alias URL for providers that expect `/privacy-policy`. */
export default function PrivacyPolicyAliasPage() {
  redirect("/privacy")
}
