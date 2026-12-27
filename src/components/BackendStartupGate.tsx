import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

type BackendStartupGateProps = {
  children: ReactNode;
};

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1"
).replace(/\/+$/, "");
const HEALTH_URL = `${API_BASE_URL.replace(/\/api\/v1$/i, "")}/health`;
const REQUEST_TIMEOUT_MS = 20_000;
const RETRY_DELAY_MS = 4_000;
const KEEP_ALIVE_INTERVAL_MS = 10 * 60 * 1_000;

export default function BackendStartupGate({ children }: BackendStartupGateProps) {
  const [ready, setReady] = useState(false);
  const [checking, setChecking] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [attempts, setAttempts] = useState(0);

  const startedAt = useRef(Date.now());
  const readyRef = useRef(false);
  const inFlight = useRef(false);
  const retryTimer = useRef<number | null>(null);

  const checkBackend = useCallback(async () => {
    if (inFlight.current) return;

    inFlight.current = true;
    setChecking(true);

    const controller = new AbortController();
    const timeout = window.setTimeout(
      () => controller.abort(),
      REQUEST_TIMEOUT_MS,
    );

    try {
      const response = await fetch(HEALTH_URL, {
        method: "GET",
        cache: "no-store",
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`Backend health check failed: ${response.status}`);
      }

      const result = (await response.json()) as {
        status?: string;
        database?: string;
      };

      if (result.status !== "ok" || result.database !== "ok") {
        throw new Error("Backend or database is not ready");
      }

      readyRef.current = true;
      setReady(true);
      setChecking(false);
      if (retryTimer.current !== null) {
        window.clearTimeout(retryTimer.current);
        retryTimer.current = null;
      }
    } catch {
      if (readyRef.current) {
        startedAt.current = Date.now();
      }
      readyRef.current = false;
      setReady(false);
      setChecking(false);
      setAttempts((current) => current + 1);

      if (retryTimer.current !== null) {
        window.clearTimeout(retryTimer.current);
      }
      retryTimer.current = window.setTimeout(() => {
        retryTimer.current = null;
        void checkBackend();
      }, RETRY_DELAY_MS);
    } finally {
      window.clearTimeout(timeout);
      inFlight.current = false;
    }
  }, []);

  useEffect(() => {
    void checkBackend();

    const keepAlive = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void checkBackend();
      }
    }, KEEP_ALIVE_INTERVAL_MS);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void checkBackend();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.clearInterval(keepAlive);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (retryTimer.current !== null) {
        window.clearTimeout(retryTimer.current);
      }
    };
  }, [checkBackend]);

  useEffect(() => {
    if (ready) return;

    const timer = window.setInterval(() => {
      setElapsedSeconds(
        Math.max(0, Math.floor((Date.now() - startedAt.current) / 1_000)),
      );
    }, 1_000);

    return () => window.clearInterval(timer);
  }, [ready]);

  if (ready) return <>{children}</>;

  const minutes = Math.floor(elapsedSeconds / 60);
  const seconds = elapsedSeconds % 60;
  const elapsedLabel = minutes > 0
    ? `${minutes} دقیقه و ${seconds} ثانیه`
    : `${seconds} ثانیه`;

  return (
    <main
      dir="rtl"
      className="flex min-h-screen items-center justify-center bg-[#fbfaf6] px-5 py-10 text-[#26352a]"
      aria-live="polite"
      aria-busy="true"
    >
      <section className="w-full max-w-md rounded-[2rem] border border-[#e8ede3] bg-white p-7 text-center shadow-[0_20px_70px_rgba(32,54,39,.08)] sm:p-9">
        <div className="mx-auto mb-6 grid h-16 w-16 place-items-center rounded-2xl bg-[#edf3e9]">
          <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-[#d6e3d0] border-t-[#52764f]" />
        </div>

        <p className="mb-2 text-xs font-bold tracking-wide text-[#78936e]">
          PETINO
        </p>
        <h1 className="text-xl font-black sm:text-2xl">
          در حال اتصال به پتينو
        </h1>
        <p className="mt-3 text-sm leading-7 text-slate-500">
          سرور ممکن است به دلیل عدم استفاده موقتاً متوقف شده باشد. در حال
          راه‌اندازی مجدد و بررسی اتصال دیتابیس هستیم.
        </p>

        <div className="mt-7 rounded-2xl bg-[#f7f8f4] p-4 text-right">
          <div className="flex items-center gap-3 text-sm font-semibold text-[#456348]">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#91aa82]" />
            مرحله ۱ از ۲: بیدار کردن سرور و بررسی دیتابیس
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span>زمان سپری‌شده</span>
            <span className="font-semibold tabular-nums">{elapsedLabel}</span>
          </div>
          {attempts > 0 && (
            <p className="mt-2 text-xs text-slate-500">
              اتصال هنوز برقرار نشده؛ تلاش مجدد به‌صورت خودکار انجام می‌شود.
            </p>
          )}
        </div>

        <p className="mt-5 text-xs leading-6 text-slate-400">
          پس از آماده شدن سرور، حساب کاربری و صفحه موردنظر شما به‌صورت خودکار
          بارگذاری می‌شوند.
        </p>

        <button
          type="button"
          onClick={() => void checkBackend()}
          disabled={checking}
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#315b40] px-6 text-sm font-bold text-white transition hover:bg-[#264b34] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {checking ? "در حال بررسی..." : "تلاش مجدد"}
        </button>
      </section>
    </main>
  );
}
