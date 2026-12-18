import { Layers, Loader2 } from "lucide-react";

interface LoadingScreenProps {
  message?: string;
}

export default function LoadingScreen({
  message = "Loading your workspace...",
}: LoadingScreenProps) {
  return (
    <main
      className="
        flex min-h-screen items-center
        justify-center bg-surface px-6
      "
      aria-busy="true"
    >
      <div
        className="flex flex-col items-center text-center"
        role="status"
        aria-live="polite"
      >
        <div
          className="
            mb-5 flex h-16 w-16 items-center
            justify-center rounded-2xl
            bg-primary text-white shadow-sm
          "
        >
          <Layers size={32} aria-hidden="true" />
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-text-primary">
          DevTrack
        </h1>

        <p className="mt-2 text-sm text-text-secondary">
          Developer Issue & Task Management
        </p>

        <Loader2
          size={28}
          className="mt-8 animate-spin text-primary"
          aria-hidden="true"
        />

        <p className="mt-4 text-sm text-text-secondary">
          {message}
        </p>
      </div>
    </main>
  );
}