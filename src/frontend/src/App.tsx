import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import LoginPage from "@/pages/LoginPage";
import PrincipalDashboard from "@/pages/principal/PrincipalDashboard";
import StudentDashboard from "@/pages/student/StudentDashboard";
import TeacherDashboard from "@/pages/teacher/TeacherDashboard";
import {
  type CurrentUser,
  getCurrentUser,
  getOfflineQueueCount,
  getRetryMessage,
  getSyncStatus,
  initializeBackend,
  retryBackendConnection,
  subscribeOfflineQueue,
  subscribeRetryMessage,
  subscribeSyncStatus,
} from "@/store/data";
import { CheckCircle2, Loader2, RefreshCw, WifiOff } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

export default function App() {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncStatus, setSyncStatus] = useState(getSyncStatus);
  const [retryMessage, setRetryMessage] = useState(getRetryMessage);
  const [isRetrying, setIsRetrying] = useState(false);
  const [pendingQueueCount, setPendingQueueCount] =
    useState(getOfflineQueueCount);

  // Offline detection state
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [showSyncingBanner, setShowSyncingBanner] = useState(false);
  const [showSyncedBanner, setShowSyncedBanner] = useState(false);
  const backOnlineTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const heartbeatRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Subscribe to sync status, retry message, and offline queue count
  useEffect(() => {
    const unsub1 = subscribeSyncStatus(setSyncStatus);
    const unsub2 = subscribeRetryMessage(setRetryMessage);
    const unsub3 = subscribeOfflineQueue(setPendingQueueCount);
    return () => {
      unsub1();
      unsub2();
      unsub3();
    };
  }, []);

  useEffect(() => {
    // Initialize backend (load from canister) then restore session
    initializeBackend().finally(() => {
      const stored = getCurrentUser();
      setUser(stored);
      setLoading(false);
    });
  }, []);

  // Network online/offline detection
  useEffect(() => {
    const handleOffline = () => {
      setIsOffline(true);
      setShowSyncingBanner(false);
      setShowSyncedBanner(false);
      if (backOnlineTimerRef.current) {
        clearTimeout(backOnlineTimerRef.current);
        backOnlineTimerRef.current = null;
      }
    };

    const handleOnline = () => {
      setIsOffline(false);
      // Show syncing banner immediately when back online
      setShowSyncingBanner(true);
      setShowSyncedBanner(false);
      // Attempt reconnect to flush offline queue
      retryBackendConnection()
        .then(() => {
          setShowSyncingBanner(false);
          setShowSyncedBanner(true);
          // Hide "synced" flash after 3 seconds
          backOnlineTimerRef.current = setTimeout(() => {
            setShowSyncedBanner(false);
            backOnlineTimerRef.current = null;
          }, 3000);
        })
        .catch(() => {
          setShowSyncingBanner(false);
        });
    };

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);

    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
      if (backOnlineTimerRef.current) clearTimeout(backOnlineTimerRef.current);
    };
  }, []);

  // Background heartbeat: auto-retry every 15s when in error state
  useEffect(() => {
    if (syncStatus === "error" && !isOffline) {
      heartbeatRef.current = setInterval(async () => {
        try {
          await retryBackendConnection();
        } catch {
          // silent — status listener will update
        }
      }, 15000);
    } else {
      if (heartbeatRef.current) {
        clearInterval(heartbeatRef.current);
        heartbeatRef.current = null;
      }
    }
    return () => {
      if (heartbeatRef.current) {
        clearInterval(heartbeatRef.current);
        heartbeatRef.current = null;
      }
    };
  }, [syncStatus, isOffline]);

  // Reconnect instantly when tab becomes visible again (only if online)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (
        document.visibilityState === "visible" &&
        navigator.onLine &&
        syncStatus === "error"
      ) {
        retryBackendConnection().catch(() => {
          /* silent */
        });
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [syncStatus]);

  const handleManualRetry = useCallback(async () => {
    setIsRetrying(true);
    try {
      await retryBackendConnection();
    } finally {
      setIsRetrying(false);
    }
  }, []);

  const handleLogin = () => {
    const stored = getCurrentUser();
    setUser(stored);
  };

  const handleLogout = () => {
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center max-w-xs px-4">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center mx-auto mb-4">
            <img
              src="/assets/uploads/logo-rah-2-1.png"
              alt="EduR"
              className="w-6 h-6 object-contain"
            />
          </div>
          <p className="text-base font-bold text-foreground mb-2">EduR</p>
          <Loader2 className="w-5 h-5 animate-spin text-primary mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">
            {retryMessage || "Loading EduR..."}
          </p>
          {isOffline && (
            <p className="text-xs text-amber-600 mt-2">
              📶 Offline — loading from saved data
            </p>
          )}
        </div>
      </div>
    );
  }

  const renderDashboard = () => {
    if (!user) return <LoginPage onLogin={handleLogin} />;

    switch (user.role) {
      case "principal":
        return <PrincipalDashboard user={user} onLogout={handleLogout} />;
      case "teacher":
        return <TeacherDashboard user={user} onLogout={handleLogout} />;
      case "student":
        return <StudentDashboard user={user} onLogout={handleLogout} />;
      default:
        return <LoginPage onLogin={handleLogin} />;
    }
  };

  return (
    <>
      {renderDashboard()}

      {/* ── Offline banner — persistent amber while offline ── */}
      {isOffline && (
        <div
          className="fixed top-0 left-0 right-0 z-[60] flex items-center justify-center gap-2 bg-amber-500 text-white text-xs font-semibold px-4 py-2 shadow-md"
          data-ocid="app.offline_banner"
        >
          <WifiOff className="w-3.5 h-3.5 shrink-0" />
          <span>
            You are offline — all data is available and changes will sync when
            you reconnect
            {pendingQueueCount > 0 && (
              <span className="ml-1 bg-white/25 rounded-full px-2 py-0.5 text-[11px]">
                {pendingQueueCount}{" "}
                {pendingQueueCount === 1 ? "change" : "changes"} waiting to sync
              </span>
            )}
          </span>
        </div>
      )}

      {/* ── Back online — syncing banner ── */}
      {showSyncingBanner && !isOffline && (
        <div
          className="fixed top-0 left-0 right-0 z-[60] flex items-center justify-center gap-2 bg-green-600 text-white text-xs font-semibold px-4 py-2 shadow-md"
          data-ocid="app.syncing_banner"
        >
          <Loader2 className="w-3.5 h-3.5 shrink-0 animate-spin" />
          <span>Back online — syncing your changes...</span>
        </div>
      )}

      {/* ── Sync complete flash (3s) ── */}
      {showSyncedBanner && !isOffline && !showSyncingBanner && (
        <div
          className="fixed top-0 left-0 right-0 z-[60] flex items-center justify-center gap-2 bg-green-600 text-white text-xs font-semibold px-4 py-2 shadow-md"
          data-ocid="app.back_online_banner"
        >
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>All changes synced successfully</span>
        </div>
      )}

      {/* ── Global sync status indicator (bottom right pill) ── */}
      {syncStatus === "syncing" && !isOffline && (
        <div
          className="fixed bottom-4 right-4 z-50 flex items-center gap-2 bg-primary text-primary-foreground text-xs font-medium px-3 py-2 rounded-full shadow-lg"
          data-ocid="app.loading_state"
        >
          <Loader2 className="w-3 h-3 animate-spin" />
          Syncing data...
        </div>
      )}

      {/* ── Server connection error banner (bottom) — only shown when ONLINE but can't reach server ── */}
      {syncStatus === "error" && !isOffline && (
        <div
          className="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-between gap-3 bg-destructive text-destructive-foreground text-xs font-medium px-4 py-2.5 shadow-lg"
          data-ocid="app.error_state"
        >
          <div className="flex items-center gap-2">
            <WifiOff className="w-3.5 h-3.5 shrink-0" />
            <span>
              Cannot reach school server — showing saved data. Auto-retrying...
            </span>
          </div>
          <Button
            size="sm"
            variant="secondary"
            className="h-6 px-2 text-xs shrink-0"
            onClick={handleManualRetry}
            disabled={isRetrying}
            data-ocid="app.retry_button"
          >
            {isRetrying ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <RefreshCw className="w-3 h-3" />
            )}
            <span className="ml-1">
              {isRetrying ? "Retrying..." : "Retry Now"}
            </span>
          </Button>
        </div>
      )}

      <Toaster position="top-right" richColors />
    </>
  );
}
