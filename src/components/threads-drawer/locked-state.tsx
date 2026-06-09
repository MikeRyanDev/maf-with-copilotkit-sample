import * as React from "react";
import { Lock } from "lucide-react";
import styles from "./threads-drawer.module.css";

export function ThreadsPanelGate({ children }: { children: React.ReactNode }) {
  const threadsEnabled =
    import.meta.env.VITE_COPILOTKIT_THREADS_ENABLED === "true";
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  if (threadsEnabled) {
    if (!mounted) {
      return <div className={styles.drawerPlaceholder} aria-hidden />;
    }
    return <>{children}</>;
  }

  return (
    <aside aria-label="Threads (locked)" className={styles.lockedPanel}>
      <div className={styles.drawerHeader}>
        <div className={styles.drawerHeaderMain}>
          <h2 className={styles.drawerTitle}>Threads</h2>
        </div>
      </div>
      <div className={styles.lockedBody}>
        <div className={styles.lockedCard}>
          <span aria-hidden className={styles.lockedIcon}>
            <Lock size={18} />
          </span>
          <div className={styles.lockedHeading}>
            <h3 className={styles.lockedTitle}>
              Threads is a licensed feature
            </h3>
            <p className={styles.lockedDescription}>
              Unlock persistent conversation history, multi-session context, and
              thread management with CopilotKit Intelligence.
            </p>
          </div>
          <p className={styles.lockedDescription}>
            Add it to your project with:
          </p>
          <div className={styles.lockedCommand}>
            <code className={styles.lockedCommandCode}>copilotkit license</code>
          </div>
          <button
            type="button"
            className={styles.lockedCta}
            onClick={() =>
              window.open(
                "https://docs.copilotkit.ai/intelligence",
                "_blank",
                "noopener,noreferrer",
              )
            }
          >
            Learn more
          </button>
        </div>
      </div>
    </aside>
  );
}
