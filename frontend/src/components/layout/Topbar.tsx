import { Link, useNavigate } from "react-router-dom";
import { LogOut, Menu, Moon, Sun, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useThemeStore } from "@/stores/themeStore";
import { useAuthStore } from "@/stores/authStore";
import { logoutRequest } from "@/api/auth";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

interface TopbarProps {
  className?: string;
  onMenu?: () => void;
}

export function Topbar({ className, onMenu }: TopbarProps) {
  const { theme, toggle } = useThemeStore();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const refreshToken = useAuthStore((s) => s.refreshToken);
  const logout = useAuthStore((s) => s.logout);

  const initials = user?.name
    ?.split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  async function handleSignOut() {
    try {
      if (refreshToken) await logoutRequest(refreshToken);
    } catch {
      // Even if the server call fails, clear local state
    }
    logout();
    toast.success("Signed out");
    navigate("/login", { replace: true });
  }

  return (
    <header
      className={cn("flex h-14 items-center justify-between px-4 sm:px-6", className)}
    >
      <div className="flex items-center gap-1">
      {onMenu && (
        <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu" aria-controls="app-nav" onClick={onMenu}>
          <Menu className="h-5 w-5" />
        </Button>
      )}
      <Link to="/dashboard" className="flex items-center gap-2">
        <span className="grid h-7 w-7 place-items-center rounded-md bg-primary text-primary-foreground text-sm font-semibold">
          I
        </span>
        <span className="font-semibold tracking-tight">Inkwell</span>
      </Link>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Toggle theme"
          onClick={toggle}
          title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>

        {user && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Account menu" className="rounded-full">
                <Avatar>
                  <AvatarFallback>{initials ?? <User className="h-4 w-4" />}</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-[200px]">
              <DropdownMenuLabel>
                <div className="flex flex-col">
                  <span className="text-sm font-medium">{user.name}</span>
                  <span className="text-xs text-muted-foreground truncate">{user.email}</span>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={handleSignOut} className="text-destructive focus:text-destructive">
                <LogOut className="h-4 w-4 mr-2" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </header>
  );
}
