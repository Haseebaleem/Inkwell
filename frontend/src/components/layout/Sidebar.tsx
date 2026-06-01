import { NavLink } from "react-router-dom";
import {
  Archive,
  BarChart3,
  FileText,
  Pin,
  Settings,
  Star,
  Tag,
  Trash2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

interface NavSection {
  heading: string;
  items: NavItem[];
}

const sections: NavSection[] = [
  {
    heading: "Workspace",
    items: [
      { to: "/dashboard", label: "All Notes", icon: FileText },
      { to: "/pinned", label: "Pinned", icon: Pin },
      { to: "/starred", label: "Starred", icon: Star },
      { to: "/archive", label: "Archive", icon: Archive },
      { to: "/trash", label: "Trash", icon: Trash2 },
    ],
  },
  {
    heading: "Overview",
    items: [
      { to: "/insights", label: "Insights", icon: BarChart3 },
      { to: "/tags", label: "Tags", icon: Tag },
    ],
  },
  {
    heading: "Account",
    items: [{ to: "/settings", label: "Settings", icon: Settings }],
  },
];

export function Sidebar() {
  return (
    <nav className="py-4 px-3 flex flex-col gap-6">
      {sections.map((section) => (
        <div key={section.heading} className="flex flex-col gap-1">
          <h3 className="px-3 mb-1 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
            {section.heading}
          </h3>
          {section.items.map((item) => (
            <SidebarLink key={item.to} {...item} />
          ))}
        </div>
      ))}
    </nav>
  );
}

function SidebarLink({ to, label, icon: Icon }: NavItem) {
  return (
    <NavLink
      to={to}
      end={to === "/dashboard"}
      className={({ isActive }) =>
        cn(
          "group relative flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors",
          isActive
            ? "bg-muted text-foreground"
            : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <span className="absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-full bg-primary" />
          )}
          <Icon
            className={cn(
              "h-4 w-4 shrink-0 transition-colors",
              isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground",
            )}
          />
          <span>{label}</span>
        </>
      )}
    </NavLink>
  );
}
