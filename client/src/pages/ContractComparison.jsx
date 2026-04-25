import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion } from 'framer-motion';
import ComparisonChart from '../components/charts/ComparisonChart';
import { mockComparisonResult } from '../utils/mockData';
import { getGaugeColor, getRiskLevel } from '../utils/helpers';
import {
  HiOutlineCloudUpload,
  HiOutlineDocumentText,
  HiOutlineCheckCircle,
  HiOutlineShieldCheck,
  HiOutlineArrowRight,
} from 'react-icons/hi';
import '../styles/comparison.css';

export default function ContractComparison() {
  const [fileA, setFileA] = useState(null);
  const [fileB, setFileB] = useState(null);
  const [showResults, setShowResults] = useState(false);
  const [loading, setLoading] = useState(false);

  const onDropA = useCallback((files) => { if (files.length) setFileA(files[0]); }, []);
  const onDropB = useCallback((files) => { if (files.length) setFileB(files[0]); }, []);

  const dropzoneA = useDropzone({
    onDrop: onDropA,
    accept: { 'application/pdf': ['.pdf'], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'] },
    maxFiles: 1,
  });

  const dropzoneB = useDropzone({
    onDrop: onDropB,
    accept: { 'application/pdf': ['.pdf'], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'] },
    maxFiles: 1,
  });

  const handleCompare = () => {
    setLoading(true);
    setTimeout(() => {
      setShowResults(true);
      setLoading(false);
    }, 2000);
  };

  const result = mockComparisonResult;

  return (
    <div className="comparison-page" id="comparison-page">
      <div className="comparison-content">
        <div className="comparison-header">
          <h2>Contract Comparison</h2>
          {fileA && fileB && !showResults && (
            <button
              className="btn btn-primary"
              onClick={handleCompare}
              disabled={loading}
              id="compare-btn"
            >
              {loading ? (
                <>
                  <span className="btn-spinner" />
                  Comparing...
                </>
              ) : (
                <>
                  Compare Contracts
                  <HiOutlineArrowRight />
                </>
              )}
            </button>
          )}
        </div>

        {!showResults && (
          <div className="comparison-upload-grid">
            {/* Contract A */}
            <div
              {...dropzoneA.getRootProps()}
              className={`comparison-drop-zone ${fileA ? 'has-file' : ''} ${dropzoneA.isDragActive ? 'active' : ''}`}
              id="drop-zone-a"
            >
              <input {...dropzoneA.getInputProps()} />
              {fileA ? (
                <>
                  <div className="comparison-drop-icon" style={{ background: 'hsl(var(--risk-low) / 0.1)', color: 'hsl(var(--risk-low))' }}>
                    <HiOutlineCheckCircle />
                  </div>
                  <div className="comparison-file-name">{fileA.name}</div>
                  <div className="comparison-drop-subtitle">Click to replace</div>
                </>
              ) : (
                <>
                  <div className="comparison-drop-icon">
                    <HiOutlineCloudUpload />
                  </div>
                  <div className="comparison-drop-title">Contract A</div>
                  <div className="comparison-drop-subtitle">Drop your first contract here</div>
                </>
              )}
            </div>

            <div className="comparison-vs">VS</div>

            {/* Contract B */}
            <div
              {...dropzoneB.getRootProps()}
              className={`comparison-drop-zone ${fileB ? 'has-file' : ''} ${dropzoneB.isDragActive ? 'active' : ''}`}
              id="drop-zone-b"
            >
              <input {...dropzoneB.getInputProps()} />
              {fileB ? (
                <>
                  <div className="comparison-drop-icon" style={{ background: 'hsl(var(--risk-low) / 0.1)', color: 'hsl(var(--risk-low))' }}>
                    <HiOutlineCheckCircle />
                  </div>
                  <div className="comparison-file-name">{fileB.name}</div>
                  <div className="comparison-drop-subtitle">Click to replace</div>
                </>
              ) : (
                <>
                  <div className="comparison-drop-icon">
                    <HiOutlineCloudUpload />
                  </div>
                  <div className="comparison-drop-title">Contract B</div>
                  <div className="comparison-drop-subtitle">Drop your second contract here</div>
                </>
              )}
            </div>
          </div>
        )}

        {loading && (
          <div className="page-loader">
            <div className="spinner spinner-lg" />
            <p className="page-loader-text">Analyzing and comparing contracts...</p>
          </div>
        )}

        {showResults && !loading && (
          <motion.div
            className="comparison-results"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* Winner Banner */}
            <div className="card-glass" style={{ padding: 'var(--space-5)', textAlign: 'center', borderColor: 'hsl(var(--risk-low) / 0.3)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-3)' }}>
                <HiOutlineShieldCheck size={24} style={{ color: 'hsl(var(--risk-low))' }} />
                <span style={{ fontSize: 'var(--text-lg)', fontWeight: 700 }}>
                  Contract B is the safer option with a risk score of <span style={{ color: 'hsl(var(--risk-low))' }}>{result.contractB.riskScore}/100</span>
                </span>
              </div>
            </div>

            {/* Summary Cards */}
            <div className="comparison-summary">
              {/* Contract A */}
              <div className="comparison-summary-card">
                <div className="comparison-contract-label">
                  <span className="comparison-contract-tag tag-a">A</span>
                  <span style={{ fontWeight: 600 }}>{result.contractA.name}</span>
                </div>
                <div className="comparison-score-row">
                  <div>
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}>Overall Risk</span>
                    <div className="comparison-score-value" style={{ color: getGaugeColor(result.contractA.riskScore) }}>
                      {result.contractA.riskScore}
                      <span style={{ fontSize: 'var(--text-base)', color: 'var(--text-tertiary)' }}>/100</span>
                    </div>
                  </div>
                  <span className={`badge badge-risk-${getRiskLevel(result.contractA.riskScore)}`}>
                    {getRiskLevel(result.contractA.riskScore).toUpperCase()} RISK
                  </span>
                </div>
                <div className="comparison-detail-list">
                  <div className="comparison-detail-item">
                    <span className="comparison-detail-label">Financial</span>
                    <span className="comparison-detail-value" style={{ color: getGaugeColor(result.contractA.categories.financial) }}>{result.contractA.categories.financial}</span>
                  </div>
                  <div className="comparison-detail-item">
                    <span className="comparison-detail-label">Legal</span>
                    <span className="comparison-detail-value" style={{ color: getGaugeColor(result.contractA.categories.legal) }}>{result.contractA.categories.legal}</span>
                  </div>
                  <div className="comparison-detail-item">
                    <span className="comparison-detail-label">Flexibility</span>
                    <span className="comparison-detail-value" style={{ color: getGaugeColor(result.contractA.categories.flexibility) }}>{result.contractA.categories.flexibility}</span>
                  </div>
                </div>
              </div>

              {/* Contract B */}
              <div className="comparison-summary-card safer">
                <div className="comparison-contract-label">
                  <span className="comparison-contract-tag tag-b">B</span>
                  <span style={{ fontWeight: 600 }}>{result.contractB.name}</span>
                  <span className="badge badge-risk-low" style={{ marginLeft: 'auto' }}>SAFER</span>
                </div>
                <div className="comparison-score-row">
                  <div>
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}>Overall Risk</span>
                    <div className="comparison-score-value" style={{ color: getGaugeColor(result.contractB.riskScore) }}>
                      {result.contractB.riskScore}
                      <span style={{ fontSize: 'var(--text-base)', color: 'var(--text-tertiary)' }}>/100</span>
                    </div>
                  </div>
                  <span className={`badge badge-risk-${getRiskLevel(result.contractB.riskScore)}`}>
                    {getRiskLevel(result.contractB.riskScore).toUpperCase()} RISK
                  </span>
                </div>
                <div className="comparison-detail-list">
                  <div className="comparison-detail-item">
                    <span className="comparison-detail-label">Financial</span>
                    <span className="comparison-detail-value" style={{ color: getGaugeColor(result.contractB.categories.financial) }}>{result.contractB.categories.financial}</span>
                  </div>
                  <div className="comparison-detail-item">
                    <span className="comparison-detail-label">Legal</span>
                    <span className="comparison-detail-value" style={{ color: getGaugeColor(result.contractB.categories.legal) }}>{result.contractB.categories.legal}</span>
                  </div>
                  <div className="comparison-detail-item">
                    <span className="comparison-detail-label">Flexibility</span>
                    <span className="comparison-detail-value" style={{ color: getGaugeColor(result.contractB.categories.flexibility) }}>{result.contractB.categories.flexibility}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Comparison Chart */}
            <div className="card" style={{ padding: 'var(--space-6)' }}>
              <h4 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--text-lg)', fontWeight: 700 }}>Risk Category Comparison</h4>
              <ComparisonChart
                contractA={result.contractA.categories}
                contractB={result.contractB.categories}
              />
            </div>

            {/* Side-by-Side Clauses */}
            <div className="card" style={{ padding: 'var(--space-6)' }}>
              <h4 style={{ marginBottom: 'var(--space-5)', fontSize: 'var(--text-lg)', fontWeight: 700 }}>Clause-by-Clause Comparison</h4>
              {result.clauseComparisons.map((comp, i) => (
                <div key={i} style={{ marginBottom: 'var(--space-5)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-3)' }}>
                    <span className="badge badge-primary">{comp.type}</span>
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}>
                      Contract {comp.saferSide} is safer
                    </span>
                  </div>
                  <div className="comparison-clauses-grid">
                    <div className="comparison-clause-col">
                      <div className={`comparison-clause-item ${comp.saferSide === 'A' ? 'safer' : 'riskier'}`}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-2)' }}>
                          <span className="comparison-contract-tag tag-a">A</span>
                          {comp.saferSide === 'A' && <span className="badge badge-risk-low" style={{ fontSize: '9px' }}>SAFER</span>}
                        </div>
                        {comp.clauseA}
                      </div>
                    </div>
                    <div className="comparison-clause-col">
                      <div className={`comparison-clause-item ${comp.saferSide === 'B' ? 'safer' : 'riskier'}`}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-2)' }}>
                          <span className="comparison-contract-tag tag-b">B</span>
                          {comp.saferSide === 'B' && <span className="badge badge-risk-low" style={{ fontSize: '9px' }}>SAFER</span>}
                        </div>
                        {comp.clauseB}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Reset */}
            <div style={{ textAlign: 'center' }}>
              <button
                className="btn btn-secondary"
                onClick={() => { setShowResults(false); setFileA(null); setFileB(null); }}
              >
                Compare Different Contracts
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
