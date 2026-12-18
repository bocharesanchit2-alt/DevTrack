import {
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import type { KeyboardEvent } from "react";

import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ChevronDown,
  Check,
} from "lucide-react";

import type { Pagination } from "../../types/issue";

interface IssuePaginationProps {
  pagination: Pagination;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  disabled?: boolean;
}

interface PageSizeDropdownProps {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}

const PAGE_SIZE_OPTIONS = [10, 20, 30, 50];

type PageItem =
  | number
  | "start-ellipsis"
  | "end-ellipsis";

// Custom rows-per-page dropdown
function PageSizeDropdown({
  value,
  onChange,
  disabled = false,
}: PageSizeDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);

  const [openUpward, setOpenUpward] =
    useState(false);

  const [activeIndex, setActiveIndex] =
    useState(0);

  const containerRef =
    useRef<HTMLDivElement>(null);

  const triggerRef =
    useRef<HTMLButtonElement>(null);

  const optionRefs =
    useRef<(HTMLButtonElement | null)[]>([]);

  const dropdownId = useId();
  const labelId = useId();
  const valueId = useId();

  const isVisible = isOpen && !disabled;

  // Close when clicking outside
  useEffect(() => {
    if (!isVisible) return;

    function handleOutsideClick(
      event: PointerEvent
    ) {
      if (
        containerRef.current &&
        event.target instanceof Node &&
        !containerRef.current.contains(
          event.target
        )
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener(
      "pointerdown",
      handleOutsideClick
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick
      );
    };
  }, [isVisible]);

  // Focus the active option
  useEffect(() => {
    if (isVisible) {
      optionRefs.current[activeIndex]?.focus();
    }
  }, [isVisible, activeIndex]);

  // Calculate the available screen space
  function openDropdown(
    index = Math.max(
      0,
      PAGE_SIZE_OPTIONS.indexOf(value)
    )
  ) {
    if (disabled) return;

    const rect =
      triggerRef.current?.getBoundingClientRect();

    if (rect) {
      const viewportHeight =
        window.visualViewport?.height ??
        window.innerHeight;

      const spaceBelow =
        viewportHeight - rect.bottom;

      const spaceAbove = rect.top;

      const requiredHeight = 192;

      setOpenUpward(
        spaceBelow < requiredHeight &&
          spaceAbove > spaceBelow
      );
    }

    setActiveIndex(index);
    setIsOpen(true);
  }

  function closeDropdown(
    restoreFocus = false
  ) {
    setIsOpen(false);

    if (restoreFocus) {
      triggerRef.current?.focus();
    }
  }

  function selectOption(option: number) {
    if (disabled) return;

    closeDropdown(true);

    if (option !== value) {
      onChange(option);
    }
  }

  function handleTriggerKeyDown(
    event: KeyboardEvent<HTMLButtonElement>
  ) {
    if (disabled) return;

    if (
      event.key === "ArrowDown" ||
      event.key === "ArrowUp"
    ) {
      event.preventDefault();

      openDropdown();
    }

    if (event.key === "Escape") {
      closeDropdown(true);
    }
  }

  function handleOptionKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();

        setActiveIndex(
          (index + 1) %
            PAGE_SIZE_OPTIONS.length
        );

        break;

      case "ArrowUp":
        event.preventDefault();

        setActiveIndex(
          (
            index -
            1 +
            PAGE_SIZE_OPTIONS.length
          ) % PAGE_SIZE_OPTIONS.length
        );

        break;

      case "Home":
        event.preventDefault();
        setActiveIndex(0);
        break;

      case "End":
        event.preventDefault();

        setActiveIndex(
          PAGE_SIZE_OPTIONS.length - 1
        );

        break;

      case "Escape":
        event.preventDefault();
        closeDropdown(true);
        break;

      case "Tab":
        // Return focus to the trigger so normal
        // Tab navigation can continue.
        closeDropdown(true);
        break;

      default:
        break;
    }
  }

  return (
    <div
      className="flex flex-wrap items-center gap-2"
    >
      <span
        id={labelId}
        className="
          text-xs font-medium
          text-text-secondary
        "
      >
        Rows per page
      </span>

      <div
        ref={containerRef}
        className="relative"
        onBlur={(event) => {
          if (
            !event.currentTarget.contains(
              event.relatedTarget
            )
          ) {
            setIsOpen(false);
          }
        }}
      >
        {/* Dropdown trigger */}
        <button
          ref={triggerRef}
          type="button"
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={isVisible}
          aria-controls={
            isVisible ? dropdownId : undefined
          }
          aria-labelledby={`${labelId} ${valueId}`}
          onClick={() => {
            if (isVisible) {
              closeDropdown(true);
            } else {
              openDropdown();
            }
          }}
          onKeyDown={handleTriggerKeyDown}
          className={`
            inline-flex h-10 min-w-20
            items-center justify-between
            gap-3 rounded-lg border
            bg-white px-3
            text-sm font-medium
            text-text-primary
            outline-none
            transition-colors

            hover:border-primary
            focus-visible:border-primary
            focus-visible:ring-2
            focus-visible:ring-primary/15

            disabled:cursor-not-allowed
            disabled:opacity-50

            ${
              isVisible
                ? "border-primary ring-2 ring-primary/15"
                : "border-border"
            }
          `}
        >
          <span id={valueId}>
            {value}
          </span>

          <ChevronDown
            size={16}
            aria-hidden="true"
            className={`
              shrink-0 text-text-secondary
              transition-transform
              ${
                isVisible
                  ? "rotate-180"
                  : ""
              }
            `}
          />
        </button>

        {/* Custom dropdown menu */}
        {isVisible && (
          <div
            id={dropdownId}
            role="listbox"
            aria-labelledby={labelId}
            className={`
              absolute left-0 z-50
              w-24 rounded-xl
              border border-border
              bg-white p-1.5
              shadow-lg

              ${
                openUpward
                  ? "bottom-full mb-2"
                  : "top-full mt-2"
              }
            `}
          >
            {PAGE_SIZE_OPTIONS.map(
              (option, index) => {
                const isSelected =
                  option === value;

                return (
                  <button
                    key={option}
                    ref={(element) => {
                      optionRefs.current[index] =
                        element;
                    }}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    tabIndex={
                      activeIndex === index
                        ? 0
                        : -1
                    }
                    onClick={() =>
                      selectOption(option)
                    }
                    onKeyDown={(event) =>
                      handleOptionKeyDown(
                        event,
                        index
                      )
                    }
                    className={`
                      flex h-10 w-full
                      items-center
                      justify-between
                      gap-2 rounded-lg px-3
                      text-sm font-medium
                      outline-none
                      transition-colors

                      hover:bg-accent
                      hover:text-primary
                      focus-visible:bg-accent
                      focus-visible:text-primary
                      focus-visible:ring-1
                      focus-visible:ring-primary

                      ${
                        isSelected
                          ? "bg-accent text-primary"
                          : "text-text-primary"
                      }
                    `}
                  >
                    <span>{option}</span>

                    {isSelected && (
                      <Check
                        size={15}
                        className="shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              }
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// Generate numbered pagination items
function getPageNumbers(
  currentPage: number,
  totalPages: number
): PageItem[] {
  if (totalPages <= 7) {
    return Array.from(
      { length: totalPages },
      (_, index) => index + 1
    );
  }

  if (currentPage <= 3) {
    return [
      1,
      2,
      3,
      4,
      "end-ellipsis",
      totalPages,
    ];
  }

  if (currentPage >= totalPages - 2) {
    return [
      1,
      "start-ellipsis",
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }

  return [
    1,
    "start-ellipsis",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "end-ellipsis",
    totalPages,
  ];
}

export default function IssuePagination({
  pagination,
  onPageChange,
  onLimitChange,
  disabled = false,
}: IssuePaginationProps) {
  const { page, limit, total, pages } =
    pagination;

  const totalPages = Math.max(1, pages);

  const currentPage = Math.min(
    Math.max(1, page),
    totalPages
  );

  const firstRecord =
    total === 0
      ? 0
      : (currentPage - 1) * limit + 1;

  const lastRecord = Math.min(
    currentPage * limit,
    total
  );

  const pageNumbers = getPageNumbers(
    currentPage,
    totalPages
  );

  const isFirstPage = currentPage === 1;

  const isLastPage =
    currentPage === totalPages;

  const navigationButtonClass = `
    h-10 w-10 shrink-0
    items-center justify-center
    rounded-lg border border-border
    bg-white text-text-secondary
    transition-colors

    hover:border-primary
    hover:bg-accent
    hover:text-primary

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-primary/20

    disabled:cursor-not-allowed
    disabled:opacity-40
    disabled:hover:border-border
    disabled:hover:bg-white
    disabled:hover:text-text-secondary
  `;

  function handlePageChange(
    nextPage: number
  ) {
    if (
      disabled ||
      !Number.isInteger(nextPage) ||
      nextPage < 1 ||
      nextPage > totalPages ||
      nextPage === currentPage
    ) {
      return;
    }

    onPageChange(nextPage);
  }

  function handleLimitChange(
    nextLimit: number
  ) {
    if (
      disabled ||
      nextLimit === limit ||
      !PAGE_SIZE_OPTIONS.includes(nextLimit)
    ) {
      return;
    }

    onLimitChange(nextLimit);
  }

  return (
    <nav
      aria-label="Issue pagination"
      aria-busy={disabled}
      className="
        min-w-0 rounded-xl
        border border-border
        bg-white p-4 shadow-sm
        sm:p-5
      "
    >
      <div
        className="
          flex flex-col gap-4
          xl:flex-row
          xl:items-center
          xl:justify-between
        "
      >
        {/* Record information */}
        <div className="min-w-0">
          <p
            aria-live="polite"
            className="
              text-sm text-text-secondary
              tabular-nums
            "
          >
            Showing{" "}

            <span className="font-semibold text-text-primary">
              {firstRecord.toLocaleString()}
            </span>

            {" – "}

            <span className="font-semibold text-text-primary">
              {lastRecord.toLocaleString()}
            </span>

            {" of "}

            <span className="font-semibold text-text-primary">
              {total.toLocaleString()}
            </span>

            {" "}

            {total === 1 ? "issue" : "issues"}
          </p>

          <p
            className="
              mt-1 text-xs
              text-text-secondary
              tabular-nums
            "
          >
            Page {currentPage} of {totalPages}
          </p>
        </div>

        {/* Pagination controls */}
        <div
          className="
            flex flex-col gap-4
            sm:flex-row sm:flex-wrap
            sm:items-center
          "
        >
          {/* Custom rows-per-page dropdown */}
          <PageSizeDropdown
            key={`${limit}-${disabled}`}
            value={limit}
            onChange={handleLimitChange}
            disabled={disabled}
          />

          {/* Page navigation */}
          <div
            className="
              flex min-w-0 flex-wrap
              items-center gap-1.5
            "
          >
            {/* First page - desktop only */}
            <button
              type="button"
              title="First page"
              aria-label="Go to first page"
              disabled={
                disabled || isFirstPage
              }
              onClick={() =>
                handlePageChange(1)
              }
              className={`
                ${navigationButtonClass}
                hidden sm:inline-flex
              `}
            >
              <ChevronsLeft
                size={17}
                aria-hidden="true"
              />
            </button>

            {/* Previous page */}
            <button
              type="button"
              title="Previous page"
              aria-label="Go to previous page"
              disabled={
                disabled || isFirstPage
              }
              onClick={() =>
                handlePageChange(
                  currentPage - 1
                )
              }
              className={`
                ${navigationButtonClass}
                inline-flex
              `}
            >
              <ChevronLeft
                size={18}
                aria-hidden="true"
              />
            </button>

            {/* Numbered pages - desktop */}
            <div
              className="
                hidden flex-wrap
                items-center gap-1.5
                sm:flex
              "
            >
              {pageNumbers.map((item) => {
                if (typeof item !== "number") {
                  return (
                    <span
                      key={item}
                      aria-hidden="true"
                      className="
                        inline-flex h-10 w-6
                        items-center
                        justify-center
                        text-sm
                        text-text-secondary
                      "
                    >
                      …
                    </span>
                  );
                }

                const isActive =
                  item === currentPage;

                return (
                  <button
                    key={item}
                    type="button"
                    aria-label={`Go to page ${item}`}
                    aria-current={
                      isActive
                        ? "page"
                        : undefined
                    }
                    disabled={
                      disabled || isActive
                    }
                    onClick={() =>
                      handlePageChange(item)
                    }
                    className={`
                      inline-flex h-10 min-w-10
                      shrink-0 items-center
                      justify-center
                      rounded-lg border px-2
                      text-sm font-medium
                      tabular-nums
                      transition-colors

                      focus-visible:outline-none
                      focus-visible:ring-2
                      focus-visible:ring-primary/20

                      ${
                        isActive
                          ? `
                            border-primary
                            bg-primary
                            text-white
                          `
                          : `
                            border-border
                            bg-white
                            text-text-secondary
                            hover:border-primary
                            hover:bg-accent
                            hover:text-primary
                          `
                      }

                      disabled:cursor-default

                      ${
                        disabled && !isActive
                          ? "opacity-40"
                          : ""
                      }
                    `}
                  >
                    {item}
                  </button>
                );
              })}
            </div>

            {/* Compact mobile page indicator */}
            <span
              className="
                inline-flex h-10
                items-center
                rounded-lg border
                border-border
                bg-surface px-4
                text-xs font-medium
                text-text-primary
                tabular-nums
                sm:hidden
              "
            >
              {currentPage} / {totalPages}
            </span>

            {/* Next page */}
            <button
              type="button"
              title="Next page"
              aria-label="Go to next page"
              disabled={
                disabled || isLastPage
              }
              onClick={() =>
                handlePageChange(
                  currentPage + 1
                )
              }
              className={`
                ${navigationButtonClass}
                inline-flex
              `}
            >
              <ChevronRight
                size={18}
                aria-hidden="true"
              />
            </button>

            {/* Last page - desktop only */}
            <button
              type="button"
              title="Last page"
              aria-label="Go to last page"
              disabled={
                disabled || isLastPage
              }
              onClick={() =>
                handlePageChange(totalPages)
              }
              className={`
                ${navigationButtonClass}
                hidden sm:inline-flex
              `}
            >
              <ChevronsRight
                size={17}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}