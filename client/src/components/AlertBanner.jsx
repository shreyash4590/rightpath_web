import styles from './AlertBanner.module.css'

/**
 * AlertBanner
 * Shows a dismissible full-width banner at the top of the page
 * when there are active weather warnings or high-severity incidents.
 *
 * Props:
 *   message  {string}  — the alert text
 *   severity {string}  — 'danger' | 'warning' | 'info'
 *   onDismiss {function} — called when user closes the banner
 */
export default function AlertBanner({ message, severity = 'warning', onDismiss }) {
  if (!message) return null

  return (
    <div className={`${styles.banner} ${styles[severity]}`} role="alert" aria-live="polite">
      <span className={styles.icon}>
        {severity === 'danger'  && '🚨'}
        {severity === 'warning' && '⚠️'}
        {severity === 'info'    && 'ℹ️'}
      </span>
      <p className={styles.message}>{message}</p>
      {onDismiss && (
        <button
          className={styles.dismiss}
          onClick={onDismiss}
          aria-label="Dismiss alert"
        >
          ✕
        </button>
      )}
    </div>
  )
}
