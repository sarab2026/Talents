"use client";

import { AlertCircle, RefreshCw } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const isSupabaseError =
    error.message?.includes("Supabase is not configured") ||
    error.message?.includes("supabaseUrl");

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="max-w-md w-full bg-card rounded-2xl border border-border p-8 text-center space-y-4">
        <div className="flex justify-center">
          <div className="w-14 h-14 rounded-2xl bg-purple-light flex items-center justify-center">
            <AlertCircle className="w-7 h-7 text-purple" />
          </div>
        </div>

        {isSupabaseError ? (
          <>
            <h2 className="text-xl font-semibold">Connect Supabase</h2>
            <p className="text-sm text-muted leading-relaxed">
              Your dashboard needs a Supabase project to store data. Follow
              these steps to get started:
            </p>
            <ol className="text-left text-sm text-muted-foreground space-y-3 mt-4">
              <li className="flex gap-3">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-purple text-white text-xs font-bold flex-shrink-0">
                  1
                </span>
                <span>
                  Go to{" "}
                  <a
                    href="https://supabase.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-purple font-medium hover:underline"
                  >
                    supabase.com
                  </a>{" "}
                  and create a free project
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-purple text-white text-xs font-bold flex-shrink-0">
                  2
                </span>
                <span>
                  Run the SQL from{" "}
                  <code className="text-xs bg-background px-1.5 py-0.5 rounded">
                    supabase/migrations/001_initial.sql
                  </code>{" "}
                  in the Supabase SQL Editor
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-purple text-white text-xs font-bold flex-shrink-0">
                  3
                </span>
                <span>
                  Copy your project URL and anon key from Settings &rarr; API,
                  and paste them into{" "}
                  <code className="text-xs bg-background px-1.5 py-0.5 rounded">
                    .env.local
                  </code>
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-purple text-white text-xs font-bold flex-shrink-0">
                  4
                </span>
                <span>Restart the dev server and refresh</span>
              </li>
            </ol>
          </>
        ) : (
          <>
            <h2 className="text-xl font-semibold">Something went wrong</h2>
            <p className="text-sm text-muted">{error.message}</p>
          </>
        )}

        <button
          onClick={reset}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl
            bg-purple text-white text-sm font-medium transition-all hover:opacity-90"
        >
          <RefreshCw className="w-4 h-4" />
          Try Again
        </button>
      </div>
    </div>
  );
}
