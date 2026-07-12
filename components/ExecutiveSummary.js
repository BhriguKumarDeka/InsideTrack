import React from 'react';
import styles from '../styles/analysis.module.css';

export default function ExecutiveSummary({ companyFullName, tickerSymbol, exchange, overview, metadata }) {
  if (!companyFullName) return null;

  return (
    <div className={styles.reportCard}>
      <div className={styles.reportHeader}>
        <div>
          <h2 className={styles.companyTitle}>
            {companyFullName}
            {tickerSymbol && <span className={styles.tickerBadge}>{tickerSymbol}</span>}
          </h2>
          {exchange && <span className={styles.exchangeLabel}>{exchange} Listing</span>}
        </div>
      </div>
      
      {overview && (
        <div className={styles.overviewSection}>
          <p>{overview}</p>
        </div>
      )}

      {metadata && Object.keys(metadata).length > 0 && (
        <div className={styles.metricsGrid} style={{ marginTop: '1.5rem', marginBottom: 0 }}>
          {metadata.ceo && (
            <div className={styles.metricBox}>
              <span className={styles.metricLabel}>Chief Executive</span>
              <span className={styles.metricValue} style={{ fontSize: '1rem', fontFamily: 'var(--font-sans)' }}>
                {metadata.ceo}
              </span>
            </div>
          )}
          {metadata.industry && (
            <div className={styles.metricBox}>
              <span className={styles.metricLabel}>Industry Sector</span>
              <span className={styles.metricValue} style={{ fontSize: '1rem', fontFamily: 'var(--font-sans)' }}>
                {metadata.industry}
              </span>
            </div>
          )}
          {metadata.headquarters && (
            <div className={styles.metricBox}>
              <span className={styles.metricLabel}>Headquarters</span>
              <span className={styles.metricValue} style={{ fontSize: '1rem', fontFamily: 'var(--font-sans)' }}>
                {metadata.headquarters}
              </span>
            </div>
          )}
          {metadata.founded && (
            <div className={styles.metricBox}>
              <span className={styles.metricLabel}>Founded Year</span>
              <span className={styles.metricValue} style={{ fontSize: '1.1rem' }}>
                {metadata.founded}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
