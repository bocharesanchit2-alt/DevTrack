import { useRef, useState } from "react";

import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  Layers,
  LayoutDashboard,
  ListChecks,
  Bug,
  ClipboardList,
  Sparkles,
  LogOut,
  X,
  AlertCircle,
  Loader2,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";
import { getApiError } from "../../api/client";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const workspaceLinks = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "All Issues",
    href: "/issues",
    icon: ListChecks,
  },
];

const issueTypeLinks = [
  {
    label: "Bugs",
    href: "/issues?type=bug",
    icon: Bug,
  },
  {
    label: "Tasks",
    href: "/issues?type=task",
    icon: ClipboardList,
  },
  {
    label: "Features",
    href: "/issues?type=feature",
    icon: Sparkles,
  },
];

export default function Sidebar({
  isOpen,
  onClose,
}: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const { user, logout } = useAuth();

  const [isLoggingOut, setIsLoggingOut] =
    useState(false);

  const [error, setError] = useState("");

  const logoutLock = useRef(false);

  const initials =
    user?.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase() || "DT";

  function isActive(href: string): boolean {
    const [pathname, query] = href.split("?");

    if (location.pathname !== pathname) {
      return false;
    }

    const currentParams = new URLSearchParams(
      location.search
    );

    if (query) {
      const targetParams = new URLSearchParams(
        query
      );

      return (
        currentParams.get("type") ===
        targetParams.get("type")
      );
    }

    if (pathname === "/issues") {
      return !currentParams.has("type");
    }

    return true;
  }

  async function handleLogout() {
    if (logoutLock.current) return;

    logoutLock.current = true;

    setIsLoggingOut(true);
    setError("");

    try {
      await logout();

      onClose();

      navigate("/login", {
        replace: true,
      });
    } catch (error) {
      setError(getApiError(error));
    } finally {
      logoutLock.current = false;
      setIsLoggingOut(false);
    }
  }

  function renderLinks(
    links: typeof workspaceLinks
  ) {
    return links.map((item) => {
      const active = isActive(item.href);
      const Icon = item.icon;

      return (
        <Link
          key={item.href}
          to={item.href}
          onClick={onClose}
          aria-current={
            active ? "page" : undefined
          }
          className={`
            group flex min-h-11 min-w-0
            items-center gap-3 rounded-lg
            px-3 py-3 text-sm font-medium
            transition-colors
            ${
              active
                ? "bg-accent text-primary"
                : "text-text-secondary hover:bg-surface hover:text-text-primary"
            }
          `}
        >
          <Icon
            size={19}
            className="shrink-0"
            aria-hidden="true"
          />

          <span className="min-w-0 flex-1">
            {item.label}
          </span>

          {active && (
            <span
              className="
                h-5 w-1 shrink-0
                rounded-full bg-primary
              "
              aria-hidden="true"
            />
          )}
        </Link>
      );
    });
  }

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          aria-hidden="true"
          onClick={onClose}
          className="
            fixed inset-0 z-40
            touch-none bg-black/40
            lg:hidden
          "
        />
      )}

      {/* Workspace sidebar */}
      <aside
        id="workspace-sidebar"
        role={isOpen ? "dialog" : undefined}
        aria-modal={isOpen ? true : undefined}
        aria-label="Workspace navigation"
        tabIndex={isOpen ? -1 : undefined}
        className={`
          fixed inset-y-0 left-0 z-50
          flex h-dvh w-64 max-w-full
          flex-col overflow-hidden
          border-r border-border bg-white
          transition-transform duration-300
          motion-reduce:transition-none
          lg:visible lg:translate-x-0
          ${
            isOpen
              ? "visible translate-x-0 shadow-xl lg:shadow-none"
              : "invisible -translate-x-full"
          }
        `}
      >
        {/* Brand */}
        <div
          className="
            flex min-h-20 shrink-0
            items-center justify-between
            gap-2 border-b border-border
            px-4
          "
        >
          <Link
            to="/dashboard"
            onClick={onClose}
            className="
              flex min-w-0 items-center gap-3
            "
          >
            <div
              className="
                flex h-10 w-10 shrink-0
                items-center justify-center
                rounded-xl bg-primary
                text-white
              "
            >
              <Layers
                size={23}
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0">
              <p
                className="
                  text-xl font-bold
                  tracking-tight
                  text-text-primary
                "
              >
                Dev
                <span className="text-primary">
                  Track
                </span>
              </p>

              <p
                className="
                  text-[10px]
                  text-text-secondary
                "
              >
                Developer Workspace
              </p>
            </div>
          </Link>

          {/* Mobile close button */}
          <button
            id="workspace-sidebar-close"
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="
              inline-flex h-11 w-11 shrink-0
              items-center justify-center
              rounded-lg text-text-secondary
              transition-colors
              hover:bg-surface
              hover:text-primary
              lg:hidden
            "
          >
            <X
              size={21}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Scrollable navigation and profile */}
        <div
          className="
            flex min-h-0 flex-1 flex-col
            overflow-y-auto
            overscroll-y-contain
          "
        >
          {/* Navigation */}
          <nav
            aria-label="Workspace pages"
            className="
              flex-1 space-y-8
              px-4 py-6
            "
          >
            <div>
              <p
                className="
                  mb-3 px-3 text-[11px]
                  font-semibold tracking-wider
                  text-text-secondary
                "
              >
                WORKSPACE
              </p>

              <div className="space-y-1">
                {renderLinks(workspaceLinks)}
              </div>
            </div>

            <div>
              <p
                className="
                  mb-3 px-3 text-[11px]
                  font-semibold tracking-wider
                  text-text-secondary
                "
              >
                ISSUE TYPES
              </p>

              <div className="space-y-1">
                {renderLinks(issueTypeLinks)}
              </div>
            </div>
          </nav>

          {/* User profile */}
          <div
            className="
              shrink-0 border-t
              border-border p-4
            "
          >
            <div
              className="
                flex items-center gap-3
                px-2 py-3
              "
            >
              <div
                className="
                  flex h-10 w-10 shrink-0
                  items-center justify-center
                  rounded-full bg-accent
                  text-sm font-bold text-primary
                "
                aria-hidden="true"
              >
                {initials}
              </div>

              <div className="min-w-0 flex-1">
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
                  title={user?.email}
                  className="
                    truncate text-xs
                    text-text-secondary
                  "
                >
                  {user?.email}
                </p>
              </div>
            </div>

            {/* Logout error */}
            {error && (
              <div
                role="alert"
                className="
                  my-2 flex items-start gap-2
                  rounded-lg bg-red-50 p-3
                  text-xs text-danger
                "
              >
                <AlertCircle
                  size={16}
                  className="shrink-0"
                  aria-hidden="true"
                />

                <span className="min-w-0 wrap-anywhere">
                  {error}
                </span>
              </div>
            )}

            {/* Logout button */}
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              aria-busy={isLoggingOut}
              className="
                mt-2 flex min-h-11 w-full
                items-center gap-3
                rounded-lg px-3 py-3
                text-sm font-medium
                text-text-secondary
                transition-colors
                hover:bg-red-50
                hover:text-danger
                disabled:cursor-not-allowed
                disabled:opacity-60
              "
            >
              {isLoggingOut ? (
                <Loader2
                  size={19}
                  className="shrink-0 animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <LogOut
                  size={19}
                  className="shrink-0"
                  aria-hidden="true"
                />
              )}

              {isLoggingOut
                ? "Signing out..."
                : "Sign out"}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}