import {
  useCallback,
  useEffect,
  useState,
} from "react";

import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import Header from "./Header";

const DESKTOP_BREAKPOINT = "(min-width: 1024px)";

export default function AppLayout() {
  const [isSidebarOpen, setIsSidebarOpen] =
    useState(false);

  const closeSidebar = useCallback(() => {
    setIsSidebarOpen(false);
  }, []);

  const toggleSidebar = useCallback(() => {
    setIsSidebarOpen((previous) => !previous);
  }, []);

  // Reset mobile navigation on desktop
  useEffect(() => {
    const desktopMedia = window.matchMedia(
      DESKTOP_BREAKPOINT
    );

    function handleViewportChange(
      event: MediaQueryListEvent
    ) {
      if (event.matches) {
        closeSidebar();
      }
    }

    desktopMedia.addEventListener(
      "change",
      handleViewportChange
    );

    return () => {
      desktopMedia.removeEventListener(
        "change",
        handleViewportChange
      );
    };
  }, [closeSidebar]);

  // Mobile sidebar accessibility
  useEffect(() => {
    if (
      !isSidebarOpen ||
      window.matchMedia(DESKTOP_BREAKPOINT).matches
    ) {
      return;
    }

    const sidebar = document.getElementById(
      "workspace-sidebar"
    );

    const menuButton = document.getElementById(
      "workspace-menu-button"
    );

    const mainContent = document.getElementById(
      "main-content"
    );

    if (!sidebar) return;

    const previousOverflow =
      document.body.style.overflow;

    const previousHtmlOverflow =
      document.documentElement.style.overflow;

    // Prevent background scrolling
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow =
      "hidden";

    function getFocusableElements() {
      return Array.from(
        sidebar!.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter(
        (element) =>
          element.getClientRects().length > 0 &&
          window.getComputedStyle(element)
            .visibility !== "hidden" &&
          element.tabIndex >= 0
      );
    }

    // Move focus into mobile navigation
    const closeButton = document.getElementById(
      "workspace-sidebar-close"
    );

    if (closeButton) {
      closeButton.focus({ preventScroll: true });
    } else {
      sidebar.focus({ preventScroll: true });
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeSidebar();
        return;
      }

      if (event.key !== "Tab") return;

      const focusableElements =
        getFocusableElements();

      if (focusableElements.length === 0) {
        event.preventDefault();
        sidebar?.focus();
        return;
      }

      const firstElement = focusableElements[0];

      const lastElement =
        focusableElements[
          focusableElements.length - 1
        ];

      const activeElement = document.activeElement;

      // Prevent focus from leaving the sidebar
      if (
        !sidebar?.contains(activeElement) ||
        activeElement === sidebar
      ) {
        event.preventDefault();

        if (event.shiftKey) {
          lastElement.focus();
        } else {
          firstElement.focus();
        }

        return;
      }

      if (
        event.shiftKey &&
        activeElement === firstElement
      ) {
        event.preventDefault();
        lastElement.focus();
      } else if (
        !event.shiftKey &&
        activeElement === lastElement
      ) {
        event.preventDefault();
        firstElement.focus();
      }
    }

    function handleFocusIn(event: FocusEvent) {
      if (
        event.target instanceof Node &&
        !sidebar?.contains(event.target)
      ) {
        const firstElement =
          getFocusableElements()[0];

        if (firstElement) {
          firstElement.focus();
        } else {
          sidebar?.focus();
        }
      }
    }

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    document.addEventListener(
      "focusin",
      handleFocusIn
    );

    return () => {
      // Restore scrolling
      document.body.style.overflow =
        previousOverflow;

      document.documentElement.style.overflow =
        previousHtmlOverflow;

      document.removeEventListener(
        "keydown",
        handleKeyDown
      );

      document.removeEventListener(
        "focusin",
        handleFocusIn
      );

      // Restore keyboard focus after closing
      if (
        menuButton?.isConnected &&
        menuButton.getClientRects().length > 0
      ) {
        menuButton.focus({
          preventScroll: true,
        });
      } else if (mainContent?.isConnected) {
        mainContent.focus({
          preventScroll: true,
        });
      }
    };
  }, [isSidebarOpen, closeSidebar]);

  return (
    <div className="min-h-dvh min-w-0 bg-surface">
      {/* Workspace navigation */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={closeSidebar}
      />

      {/* Disable background interaction when
          mobile navigation is open */}
      <div
        inert={isSidebarOpen}
        className="
          flex min-h-dvh min-w-0
          flex-col lg:pl-64
        "
      >
        {/* Keyboard accessibility */}
        <a
          href="#main-content"
          className="
            sr-only
            focus:not-sr-only
            focus:fixed
            focus:left-4
            focus:top-4
            focus:z-100
            focus:rounded-lg
            focus:bg-primary
            focus:px-4
            focus:py-3
            focus:text-sm
            focus:font-semibold
            focus:text-white
            focus:shadow-lg
          "
        >
          Skip to main content
        </a>

        {/* Workspace header */}
        <Header
          isSidebarOpen={isSidebarOpen}
          onMenuClick={toggleSidebar}
        />

        {/* Dynamic page content */}
        <main
          id="main-content"
          tabIndex={-1}
          className="
            mx-auto w-full min-w-0
            max-w-[1600px] flex-1
            px-4 py-5
            sm:px-6 sm:py-6
            lg:px-8 lg:py-8
          "
        >
          <Outlet />
        </main>

        {/* Workspace footer */}
        <footer
          className="
            shrink-0 border-t border-border
            px-4 py-5 text-center
            text-xs leading-relaxed
            text-text-secondary
            sm:px-6 lg:px-8
          "
        >
          DevTrack — Build better. Track smarter.
        </footer>
      </div>
    </div>
  );
}