import React from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import styles from '../styles/score.module.css';

export default function Recommendation({ decision, keyFactors, reasoning }) {
  if (!decision || !reasoning) return null;

  const isInvest = decision.toUpperCase() === 'INVEST';

  return (
    <div className={styles.reasoningCard}>
      <div>
        <h3 className={styles.sectionTitle}>Investment Thesis</h3>
        <p className={styles.reasoningText}>{reasoning}</p>
      </div>

      {keyFactors && keyFactors.length > 0 && (
        <div>
          <h4 className={styles.sectionTitle} style={{ fontSize: '0.8rem', marginTop: '1rem' }}>
            Key Driving Factors
          </h4>
          <ul className={styles.factorsList}>
            {keyFactors.map((factor, index) => (
              <li key={index} className={styles.factorItem}>
                <span className={`${styles.factorIcon} ${isInvest ? styles.invest : styles.pass}`}>
                  {isInvest ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                </span>
                <span className={styles.factorText}>{factor}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
