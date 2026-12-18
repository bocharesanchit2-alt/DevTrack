import {
  Menu,
  ChevronRight,
  UserCircle,
} from "lucide-react";

import { useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

interface HeaderProps {
  onMenuClick: () => void;
  isSidebarOpen: boolean;
}

export default function Header({
  onMenuClick,
  isSidebarOpen,
}: HeaderProps) {
  const location = useLocation();
  const { user } = useAuth();

  const issueType = new URLSearchParams(
    location.search
  ).get("type");

  function getPageTitle(): string {
    if (location.pathname === "/dashboard") {
      return "Dashboard";
    }

    if (location.pathname === "/issues") {
      switch (issueType) {
        case "bug":
          return "Bugs";

        case "task":
          return "Tasks";

        case "feature":
          return "Features";

        default:
          return "All Issues";
      }
    }

    return "Workspace";
  }

  return (
    <header
      className="
        sticky top-0 z-30 flex h-20
        shrink-0 items-center
        justify-between gap-3
        border-b border-border bg-white
        px-4 sm:gap-4 sm:px-6 lg:px-8
      "
    >
      {/* Navigation and breadcrumb */}
      <div
        className="
          flex min-w-0 flex-1
          items-center gap-3
        "
      >
        {/* Mobile navigation trigger */}
        <button
          id="workspace-menu-button"
          type="button"
          onClick={onMenuClick}
          aria-label={
            isSidebarOpen
              ? "Close navigation menu"
              : "Open navigation menu"
          }
          aria-expanded={isSidebarOpen}
          aria-controls="workspace-sidebar"
          aria-haspopup="dialog"
          className="
            inline-flex h-11 w-11 shrink-0
            items-center justify-center
            rounded-lg border border-border
            text-text-secondary
            transition-colors
            hover:bg-surface
            hover:text-primary
            lg:hidden
          "
        >
          <Menu
            size={22}
            aria-hidden="true"
          />
        </button>

        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="
            flex min-w-0 items-center
            gap-2 text-sm
          "
        >
          <span
            className="
              hidden shrink-0
              text-text-secondary sm:inline
            "
          >
            Workspace
          </span>

          <ChevronRight
            size={15}
            className="
              hidden shrink-0
              text-text-secondary sm:block
            "
            aria-hidden="true"
          />

          <span
            aria-current="page"
            title={getPageTitle()}
            className="
              truncate font-semibold
              text-text-primary
            "
          >
            {getPageTitle()}
          </span>
        </nav>
      </div>

      {/* User profile */}
      <div
        className="
          flex shrink-0 items-center
          gap-2 sm:gap-3
        "
      >
        <div
          className="
            hidden max-w-48
            text-right sm:block
          "
        >
          <p
            title={user?.name}
            className="
              truncate text-sm
              font-semibold
              text-text-primary
            "
          >
            {user?.name || "Developer"}
          </p>

          <p
            className="
              text-xs text-text-secondary
            "
          >
            Developer Workspace
          </p>
        </div>

        <div
          role="img"
          aria-label={`Signed in as ${
            user?.name || "Developer"
          }`}
          className="
            flex h-10 w-10 shrink-0
            items-center justify-center
            rounded-full bg-accent
            text-primary
          "
        >
          <UserCircle
            size={25}
            aria-hidden="true"
          />
        </div>
      </div>
    </header>
  );
}