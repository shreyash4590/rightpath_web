import { NavLink, useLocation } from 'react-router-dom'
import styles from './Navbar.module.css'

const NAV_LINKS = [
  { to: '/',        label: 'Home'    },
  { to: '/map',     label: 'Live Map' },
  { to: '/report',  label: 'Report'  },
  { to: '/alerts',  label: 'Alerts'  },
]

export default function Navbar() {
  const { pathname } = useLocation()

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        {/* Brand */}
        <NavLink to="/" className={styles.brand}>
          <span className={styles.brandIcon}>🛣️</span>
          <span className={styles.brandName}>RightPath</span>
        </NavLink>

        {/* Nav links */}
        <nav className={styles.nav} aria-label="Main navigation">
          {NAV_LINKS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `${styles.link} ${isActive ? styles.linkActive : ''}`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        {/* CTA button — always visible */}
        <NavLink to="/report" className={`btn btn-primary ${styles.ctaBtn}`}>
          + Report Incident
        </NavLink>
      </div>
    </header>
  )
}
