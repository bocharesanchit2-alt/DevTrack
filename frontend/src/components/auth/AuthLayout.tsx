import type { ReactNode } from "react";

import {
  Layers,
  CheckCircle2,
  LayoutDashboard,
  ListChecks,
  ShieldCheck,
} from "lucide-react";

const CURRENT_YEAR = new Date().getFullYear();

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

const features = [
  {
    icon: ListChecks,
    title: "Organize your work",
    description:
      "Manage bugs, tasks and feature requests in one place.",
  },
  {
    icon: LayoutDashboard,
    title: "Track your progress",
    description:
      "Monitor priorities, deadlines and completion rates.",
  },
  {
    icon: ShieldCheck,
    title: "Secure by design",
    description:
      "Keep your workspace protected with secure authentication.",
  },
];

export default function AuthLayout({
  title,
  subtitle,
  children,
}: AuthLayoutProps) {
  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-2">
      {/* Brand and product information */}
      <aside
        className="
          relative hidden flex-col justify-between
          overflow-hidden border-r border-border
          bg-surface p-12 lg:flex xl:p-16
        "
      >
        <div className="flex items-center gap-3">
          <div
            className="
              flex h-11 w-11 items-center justify-center
              rounded-xl bg-primary text-white
            "
          >
            <Layers size={24} aria-hidden="true" />
          </div>

          <div>
            <p className="text-xl font-bold text-text-primary">
              DevTrack
            </p>

            <p className="text-xs text-text-secondary">
              Developer Workspace
            </p>
          </div>
        </div>

        <div className="my-16 max-w-lg">
          <div
            className="
              mb-6 inline-flex items-center gap-2
              rounded-full bg-accent px-4 py-2
              text-xs font-semibold text-primary
            "
          >
            <CheckCircle2 size={15} aria-hidden="true" />
            Built for developers
          </div>

          <h2
            className="
              text-4xl font-bold leading-tight
              tracking-tight text-text-primary
              xl:text-5xl
            "
          >
            Build better.
            <br />

            <span className="text-primary">
              Track smarter.
            </span>
          </h2>

          <p className="mt-5 leading-relaxed text-text-secondary">
            A focused workspace to manage development tasks,
            resolve issues and stay on top of your progress.
          </p>

          <div className="mt-10 space-y-6">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="flex items-start gap-4"
              >
                <div
                  className="
                    flex h-11 w-11 shrink-0
                    items-center justify-center
                    rounded-xl border border-border
                    bg-white text-primary
                  "
                >
                  <feature.icon
                    size={21}
                    aria-hidden="true"
                  />
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-text-primary">
                    {feature.title}
                  </h3>

                  <p className="mt-1 text-sm leading-relaxed text-text-secondary">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-text-secondary">
          © {CURRENT_YEAR} DevTrack.
          Built for productive development.
        </p>
      </aside>

      {/* Authentication form */}
      <section
        className="
          flex min-h-screen flex-col items-center
          justify-center px-6 py-12 sm:px-12
        "
      >
        <div className="w-full max-w-md">
          {/* Mobile branding */}
          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <div
              className="
                flex h-11 w-11 items-center justify-center
                rounded-xl bg-primary text-white
              "
            >
              <Layers size={24} aria-hidden="true" />
            </div>

            <span className="text-xl font-bold text-text-primary">
              DevTrack
            </span>
          </div>

          <header className="mb-8">
            <h1
              className="
                text-3xl font-bold tracking-tight
                text-text-primary
              "
            >
              {title}
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-text-secondary">
              {subtitle}
            </p>
          </header>

          {children}

          <div
            className="
              mt-10 flex items-center justify-center
              gap-2 text-xs text-text-secondary
            "
          >
            <ShieldCheck
              size={15}
              className="text-primary"
              aria-hidden="true"
            />

            Secure authentication
          </div>
        </div>
      </section>
    </main>
  );
}