import { Button } from "@/components/ui/button";
import { logOut } from "@/actions/auth.actions";

export function LogoutButton({ className }: { className?: string }) {
  return (
    <form action={logOut}>
      <Button type="submit" variant="outline" className={className}>
        Log out
      </Button>
    </form>
  );
}
