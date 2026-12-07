import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Privacy Policy — ApexSync PMIS",
  description:
    "Privacy Policy for ApexSync Performance–Medical Intelligence System (PMIS), including WHOOP and other athlete data integrations.",
}

const LAST_UPDATED = "December 7, 2026"

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-3xl px-6 py-12">
        <div className="mb-8">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            ApexSync PMIS
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">Privacy Policy</h1>
          <p className="mt-2 text-sm text-muted-foreground">Last updated: {LAST_UPDATED}</p>
        </div>

        <div className="space-y-8 text-sm leading-relaxed text-muted-foreground">
          <section className="space-y-3">
            <h2 className="text-base font-semibold text-foreground">1. Who we are</h2>
            <p>
              ApexSync PMIS (&quot;ApexSync&quot;, &quot;we&quot;, &quot;us&quot;) is a decision-support
              platform for elite sports organizations. It helps performance and medical staff review
              athlete readiness signals and document return-to-play (RTP) decisions. ApexSync does not
              provide clinical diagnosis, medical clearance, or treatment advice.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-semibold text-foreground">2. Scope</h2>
            <p>This Privacy Policy explains how we handle information when organizations use ApexSync, including when athletes connect third-party accounts such as WHOOP.</p>
            <p>
              This page is provided for product/pilot use (including developer integrations). Legal
              terms may be updated as the product moves to production and as customer contracts
              require.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-semibold text-foreground">3. Information we collect</h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <span className="text-foreground">Staff account data:</span> name, email, role, and
                authentication credentials for invite-only organization users.
              </li>
              <li>
                <span className="text-foreground">Athlete operational data:</span> roster identifiers,
                readiness/status fields, decision logs, alerts, and rationale captured by staff.
              </li>
              <li>
                <span className="text-foreground">Wearable / biometric data (e.g. WHOOP):</span> with
                athlete authorization via OAuth, metrics such as recovery, strain, sleep performance,
                HRV, heart rate, and related sync metadata needed for decision-support displays.
              </li>
              <li>
                <span className="text-foreground">Training / load data (e.g. Catapult):</span> when
                connected by the organization, session and load metrics linked to athletes.
              </li>
              <li>
                <span className="text-foreground">Usage / technical logs:</span> audit events (login,
                invites, alert actions, decisions), approximate device/browser metadata, and
                application diagnostics.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-semibold text-foreground">4. How we use information</h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>Provide the ApexSync dashboard, alerts, decision briefs, and decision log</li>
              <li>Authenticate users and enforce role-based access controls</li>
              <li>Send transactional emails (invites, alert/escalation notifications)</li>
              <li>Operate ownership/escalation workflows configured by the organization</li>
              <li>Maintain an append-only audit trail for accountability</li>
              <li>Improve reliability, security, and product quality during pilot/production use</li>
            </ul>
            <p>
              We do <span className="text-foreground">not</span> sell personal data. We do not use
              WHOOP or athlete biometric data for advertising.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-semibold text-foreground">5. WHOOP and other integrations</h2>
            <p>
              When an athlete or organization connects WHOOP, ApexSync requests only the permissions
              needed to retrieve readiness-related metrics. Connection uses WHOOP&apos;s OAuth flow;
              we store tokens/identifiers required to sync data for that organization&apos;s use of
              ApexSync.
            </p>
            <p>
              Athletes (or the organization, as applicable) can disconnect integrations. After
              disconnect, we stop new syncs and handle retained data according to the
              organization&apos;s retention settings and applicable agreements.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-semibold text-foreground">6. Sharing</h2>
            <p>We share data only as needed to operate the service, for example:</p>
            <ul className="list-disc space-y-2 pl-5">
              <li>Within the customer organization to authorized staff based on assigned roles</li>
              <li>With infrastructure/processors (e.g. hosting, email delivery, cloud AI providers) under contract</li>
              <li>When required by law or to protect the security of users and the service</li>
            </ul>
            <p>
              Customer organizations remain responsible for their internal access policies and for
              obtaining any athlete/staff consents required for their use of ApexSync.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-semibold text-foreground">7. Security</h2>
            <p>
              We use industry-standard safeguards such as encrypted transport (HTTPS), authenticated
              API access, password hashing, and role-based permissions. No method of transmission or
              storage is 100% secure; organizations should also protect account credentials and
              device access.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-semibold text-foreground">8. Retention</h2>
            <p>
              We retain information for as long as needed to provide ApexSync to the customer
              organization, meet audit/compliance needs, and satisfy legal obligations. Organizations
              may request deletion or export subject to contract and applicable law.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-semibold text-foreground">9. Your choices</h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>Staff users can update notification preferences in Settings (where enabled)</li>
              <li>Athletes may revoke WHOOP authorization through WHOOP and/or by requesting disconnect via their organization</li>
              <li>Organization admins control invites, roles, and integration credentials</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-semibold text-foreground">10. Children</h2>
            <p>
              ApexSync is intended for professional/organizational sports workflows and is not directed
              at children under 16. We do not knowingly collect data directly from children for
              consumer use of this product.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-semibold text-foreground">11. International transfers</h2>
            <p>
              Data may be processed in regions where we or our processors operate (including cloud
              regions selected for a customer deployment, such as Microsoft Azure). Appropriate
              safeguards are applied as required by applicable law and customer agreements.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-semibold text-foreground">12. Changes</h2>
            <p>
              We may update this Privacy Policy from time to time. The &quot;Last updated&quot; date
              at the top will change when we do. Continued use of ApexSync after an update means the
              revised policy applies to that use, except where a customer contract says otherwise.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-semibold text-foreground">13. Contact</h2>
            <p>
              Privacy questions or requests:{" "}
              <a
                className="text-primary underline underline-offset-2"
                href="mailto:privacy@apexsync.app"
              >
                privacy@apexsync.app
              </a>
              {" "}(or your ApexSync project contact during pilot).
            </p>
          </section>
        </div>

        <div className="mt-12 border-t border-border pt-6 text-xs text-muted-foreground">
          <Link href="/login" className="text-primary hover:underline">
            Back to sign in
          </Link>
        </div>
      </div>
    </div>
  )
}
