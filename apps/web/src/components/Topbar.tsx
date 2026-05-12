import { Bell, Search, LogOut, User as UserIcon, Settings } from "lucide-react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import logoUrl from "@/assets/logo.png";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Topbar() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profileName, setProfileName] = useState<string>("");

  useEffect(() => {
    if (!user) return;
    supabase
      .from("profiles")
      .select("full_name")
      .eq("id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (data?.full_name) setProfileName(data.full_name);
      });
  }, [user]);

  const displayName =
    profileName ||
    (user?.user_metadata?.full_name as string | undefined) ||
    user?.email?.split("@")[0] ||
    "Account";
  const initial = displayName.charAt(0).toUpperCase();

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();
    if (error) return toast.error(error.message);
    toast.success("Signed out");
    navigate({ to: "/auth" });
  }

  return (
    <header className="sticky top-0 z-10 flex items-center gap-3 px-4 md:px-8 py-4 glass border-b border-white/5">
      <Link to="/" className="md:hidden flex items-center gap-2">
        <img src={logoUrl} alt="NezentPay logo" className="h-8 w-8 object-contain" />
        <span className="text-sm font-semibold">NezentPay</span>
      </Link>

      <div className="hidden md:flex items-center gap-2 flex-1 max-w-md rounded-xl bg-white/5 border border-white/5 px-3 py-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input
          placeholder="Search transactions, recipients…"
          className="bg-transparent text-sm flex-1 outline-none placeholder:text-muted-foreground"
        />
        <kbd className="text-[10px] text-muted-foreground border border-white/10 rounded px-1.5 py-0.5">⌘K</kbd>
      </div>

      <div className="ml-auto flex items-center gap-3">
        <button className="relative h-9 w-9 grid place-items-center rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
          <Bell className="h-4 w-4" />
          <span className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-primary animate-glow-pulse" />
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 rounded-xl bg-white/5 border border-white/5 pr-3 pl-1 py-1 hover:bg-white/10 transition-colors">
              <div className="h-7 w-7 rounded-lg gradient-hero grid place-items-center text-xs font-bold text-primary-foreground">
                {initial}
              </div>
              <div className="hidden sm:block leading-tight text-left">
                <div className="text-xs font-medium">{displayName}</div>
                <div className="text-[10px] text-muted-foreground">Premium</div>
              </div>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 glass border-white/10">
            <DropdownMenuLabel className="flex flex-col">
              <span className="text-sm">{displayName}</span>
              <span className="text-[11px] font-normal text-muted-foreground truncate">{user?.email}</span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="cursor-pointer">
              <UserIcon className="h-4 w-4 mr-2" /> Profile
            </DropdownMenuItem>
            <DropdownMenuItem className="cursor-pointer" onClick={() => navigate({ to: "/security" })}>
              <Settings className="h-4 w-4 mr-2" /> Security
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="cursor-pointer text-destructive focus:text-destructive" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" /> Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
