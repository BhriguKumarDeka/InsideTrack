import React from 'react';
import styles from '../styles/score.module.css';

export default function InvestmentScore({ decision, confidenceScore }) {
  if (!decision) return null;

  const isInvest = decision.toUpperCase() === 'INVEST';
  const score = confidenceScore || 0;
  
  // SVG gauge configuration
  const radius = 60;
  const strokeWidth = 8;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className={styles.scoreCard}>
      <h3 className={styles.sectionTitle}>Investment Score</h3>
      
      <div className={styles.gaugeContainer}>
        <svg className={styles.gaugeSvg}>
          <circle
            className={styles.gaugeBg}
            cx="70"
            cy="70"
            r={radius}
          />
          <circle
            className={`${styles.gaugeFill} ${isInvest ? styles.invest : styles.pass}`}
            cx="70"
            cy="70"
            r={radius}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
          />
        </svg>
        <div className={styles.gaugeValue}>
          <span>{score}</span>
          <span className={styles.gaugeLabel}>Conviction</span>
        </div>
      </div>

      <div className={`${styles.decisionBadge} ${isInvest ? styles.invest : styles.pass}`}>
        {decision}
      </div>

      <p className={styles.confidenceLabel}>
        Based on algorithmic financial risk and sentiment aggregates.
      </p>
    </div>
  );
}
