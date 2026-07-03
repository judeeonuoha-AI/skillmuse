import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 md:grid-cols-4">
        <div>
          <p className="text-lg font-semibold tracking-tight">
            Skill<span className="text-primary">Muse</span>
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Learn directly from experienced creative teachers.
          </p>
        </div>

        <div>
          <p className="mb-3 text-sm font-medium">Platform</p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link href="/teachers" className="hover:text-foreground">Find a teacher</Link></li>
            <li><Link href="/signup?role=teacher" className="hover:text-foreground">Become a teacher</Link></li>
            <li><Link href="/#pricing" className="hover:text-foreground">Pricing</Link></li>
          </ul>
        </div>

        <div>
          <p className="mb-3 text-sm font-medium">Account</p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link href="/login" className="hover:text-foreground">Log in</Link></li>
            <li><Link href="/signup" className="hover:text-foreground">Sign up</Link></li>
            <li><Link href="/forgot-password" className="hover:text-foreground">Forgot password</Link></li>
          </ul>
        </div>

        <div>
          <p className="mb-3 text-sm font-medium">Support</p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link href="/#faq" className="hover:text-foreground">FAQ</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        &copy; {new Date().getFullYear()} SkillMuse. All rights reserved.
      </div>
    </footer>
  );
}
