import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import '../styles/features.css';

const graphNodes = [
  // Clause type nodes
  { id: 'payment', label: 'Payment', x: 400, y: 100, type: 'clause', color: 'hsl(247, 87%, 59%)', size: 40 },
  { id: 'termination', label: 'Termination', x: 200, y: 200, type: 'clause', color: 'hsl(247, 87%, 59%)', size: 40 },
  { id: 'liability', label: 'Liability', x: 600, y: 200, type: 'clause', color: 'hsl(247, 87%, 59%)', size: 40 },
  { id: 'renewal', label: 'Renewal', x: 150, y: 380, type: 'clause', color: 'hsl(247, 87%, 59%)', size: 40 },
  { id: 'confidentiality', label: 'Confidentiality', x: 650, y: 380, type: 'clause', color: 'hsl(247, 87%, 59%)', size: 40 },
  // Risk nodes
  { id: 'financial-risk', label: 'Financial Risk', x: 400, y: 300, type: 'risk', color: 'hsl(0, 84%, 60%)', size: 48 },
  { id: 'legal-risk', label: 'Legal Risk', x: 250, y: 450, type: 'risk', color: 'hsl(38, 92%, 50%)', size: 48 },
  { id: 'flexibility-risk', label: 'Flexibility Risk', x: 550, y: 450, type: 'risk', color: 'hsl(38, 92%, 50%)', size: 44 },
  // Impact nodes
  { id: 'penalty', label: 'Penalty', x: 350, y: 500, type: 'impact', color: 'hsl(0, 84%, 60%)', size: 32 },
  { id: 'lock-in', label: 'Lock-in', x: 120, y: 520, type: 'impact', color: 'hsl(0, 84%, 60%)', size: 32 },
  { id: 'auto-renew', label: 'Auto-Renew', x: 60, y: 400, type: 'impact', color: 'hsl(38, 92%, 50%)', size: 32 },
  { id: 'data-gap', label: 'No Data Protection', x: 700, y: 500, type: 'gap', color: 'hsl(38, 92%, 50%)', size: 36 },
  { id: 'force-majeure', label: 'No Force Majeure', x: 500, y: 560, type: 'gap', color: 'hsl(38, 92%, 50%)', size: 36 },
  { id: 'safe', label: 'Safe Clause', x: 700, y: 280, type: 'safe', color: 'hsl(152, 69%, 40%)', size: 36 },
];

const graphEdges = [
  { from: 'payment', to: 'financial-risk', label: 'contributes to' },
  { from: 'payment', to: 'penalty', label: 'triggers' },
  { from: 'termination', to: 'legal-risk', label: 'impacts' },
  { from: 'termination', to: 'lock-in', label: 'causes' },
  { from: 'termination', to: 'flexibility-risk', label: 'restricts' },
  { from: 'renewal', to: 'auto-renew', label: 'contains' },
  { from: 'renewal', to: 'financial-risk', label: 'escalates' },
  { from: 'renewal', to: 'flexibility-risk', label: 'limits' },
  { from: 'liability', to: 'financial-risk', label: 'limits recovery' },
  { from: 'liability', to: 'legal-risk', label: 'relevant' },
  { from: 'confidentiality', to: 'safe', label: 'balanced' },
  { from: 'financial-risk', to: 'penalty', label: 'results in' },
  { from: 'legal-risk', to: 'lock-in', label: 'enforces' },
  { from: 'flexibility-risk', to: 'auto-renew', label: 'trap' },
  { from: 'confidentiality', to: 'data-gap', label: 'missing' },
  { from: 'legal-risk', to: 'force-majeure', label: 'no protection' },
];

const nodeDetails = {
  payment: {
    title: 'Payment Clause',
    risk: 'HIGH',
    description: 'Net-15 payment with 18% compound interest penalty. Significantly above market standard.',
    connections: ['Financial Risk', 'Penalty'],
  },
  termination: {
    title: 'Termination Clause',
    risk: 'HIGH',
    description: 'Asymmetric: Provider 30-day convenience vs Client material breach only with 150-day exit timeline.',
    connections: ['Legal Risk', 'Lock-in', 'Flexibility Risk'],
  },
  liability: {
    title: 'Liability Clause',
    risk: 'MEDIUM',
    description: 'Liability capped at 3 months fees (industry standard: 12 months). Consequential damages excluded.',
    connections: ['Financial Risk', 'Legal Risk'],
  },
  renewal: {
    title: 'Renewal Clause',
    risk: 'HIGH',
    description: 'Auto-renewal with 90-day opt-out and unilateral 15% price escalation without notice.',
    connections: ['Auto-Renew Trap', 'Financial Risk', 'Flexibility Risk'],
  },
  confidentiality: {
    title: 'Confidentiality Clause',
    risk: 'LOW',
    description: 'Mutual confidentiality with 3-year survival period. Standard and balanced.',
    connections: ['Safe', 'Data Gap'],
  },
  'financial-risk': {
    title: 'Financial Risk',
    risk: 'HIGH (78/100)',
    description: 'Overall financial exposure is high due to compound interest, auto-renewal pricing, and limited liability recovery.',
    connections: ['Payment', 'Renewal', 'Penalty'],
  },
};

export default function KnowledgeGraph() {
  const [selectedNode, setSelectedNode] = useState(null);
  const [hoveredNode, setHoveredNode] = useState(null);
  const svgRef = useRef(null);

  const getNode = (id) => graphNodes.find(n => n.id === id);
  const isConnected = (nodeId) => {
    if (!hoveredNode) return true;
    if (nodeId === hoveredNode) return true;
    return graphEdges.some(
      e => (e.from === hoveredNode && e.to === nodeId) || (e.to === hoveredNode && e.from === nodeId)
    );
  };

  const isEdgeHighlighted = (from, to) => {
    if (!hoveredNode) return false;
    return from === hoveredNode || to === hoveredNode;
  };

  return (
    <div className="knowledge-graph-page" id="knowledge-graph-page">
      <div className="knowledge-graph-content">
        <div style={{ padding: 'var(--space-4) var(--space-6)', borderBottom: '1px solid var(--border-primary)', background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 700 }}>Legal Knowledge Graph</h2>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}>Interactive visualization of clause relationships, risks, and impacts</p>
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
            <span className="badge badge-risk-high badge-dot">High Risk</span>
            <span className="badge badge-risk-medium badge-dot">Medium Risk</span>
            <span className="badge badge-risk-low badge-dot">Low/Safe</span>
          </div>
        </div>

        <div className="graph-container">
          <svg ref={svgRef} className="graph-svg" viewBox="0 0 800 620">
            <defs>
              <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
                <polygon points="0 0, 8 3, 0 6" fill="var(--border-primary)" />
              </marker>
              <marker id="arrowhead-hl" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
                <polygon points="0 0, 8 3, 0 6" fill="hsl(247, 87%, 59%)" />
              </marker>
            </defs>

            {/* Edges */}
            {graphEdges.map((edge, i) => {
              const from = getNode(edge.from);
              const to = getNode(edge.to);
              if (!from || !to) return null;
              const highlighted = isEdgeHighlighted(edge.from, edge.to);
              return (
                <g key={i}>
                  <line
                    x1={from.x}
                    y1={from.y}
                    x2={to.x}
                    y2={to.y}
                    stroke={highlighted ? 'hsl(247, 87%, 59%)' : 'var(--border-primary)'}
                    strokeWidth={highlighted ? 2 : 1}
                    opacity={hoveredNode ? (highlighted ? 1 : 0.15) : 0.4}
                    markerEnd={highlighted ? 'url(#arrowhead-hl)' : 'url(#arrowhead)'}
                  />
                  {highlighted && (
                    <text
                      x={(from.x + to.x) / 2}
                      y={(from.y + to.y) / 2 - 8}
                      textAnchor="middle"
                      fontSize="9"
                      fill="hsl(247, 87%, 59%)"
                      fontWeight="600"
                    >
                      {edge.label}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Nodes */}
            {graphNodes.map((node) => {
              const connected = isConnected(node.id);
              return (
                <g
                  key={node.id}
                  className="graph-node"
                  onClick={() => setSelectedNode(selectedNode === node.id ? null : node.id)}
                  onMouseEnter={() => setHoveredNode(node.id)}
                  onMouseLeave={() => setHoveredNode(null)}
                  opacity={connected ? 1 : 0.15}
                  style={{ transition: 'opacity 0.2s ease' }}
                >
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={node.size / 2}
                    fill={node.color}
                    opacity={0.15}
                    stroke={node.color}
                    strokeWidth={selectedNode === node.id ? 3 : 1.5}
                  />
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={node.size / 2 - 6}
                    fill={node.color}
                    opacity={0.9}
                  />
                  <text
                    x={node.x}
                    y={node.y + node.size / 2 + 14}
                    className="graph-node-label"
                    fontSize="10"
                    fontWeight="600"
                    fill="var(--text-secondary)"
                    textAnchor="middle"
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Legend */}
          <div className="graph-legend card-glass">
            <div className="graph-legend-item">
              <span className="graph-legend-dot" style={{ background: 'hsl(247, 87%, 59%)' }} />
              Clause Types
            </div>
            <div className="graph-legend-item">
              <span className="graph-legend-dot" style={{ background: 'hsl(0, 84%, 60%)' }} />
              Risk / Impact
            </div>
            <div className="graph-legend-item">
              <span className="graph-legend-dot" style={{ background: 'hsl(38, 92%, 50%)' }} />
              Gaps / Warnings
            </div>
            <div className="graph-legend-item">
              <span className="graph-legend-dot" style={{ background: 'hsl(152, 69%, 40%)' }} />
              Safe / Balanced
            </div>
          </div>

          {/* Detail Panel */}
          {selectedNode && nodeDetails[selectedNode] && (
            <motion.div
              className="graph-detail-panel card-glass-strong"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              key={selectedNode}
            >
              <h4 style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: 'var(--space-2)' }}>
                {nodeDetails[selectedNode].title}
              </h4>
              <span className={`badge badge-risk-${nodeDetails[selectedNode].risk === 'LOW' ? 'low' : nodeDetails[selectedNode].risk.startsWith('HIGH') ? 'high' : 'medium'}`} style={{ marginBottom: 'var(--space-3)', display: 'inline-flex' }}>
                {nodeDetails[selectedNode].risk}
              </span>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 'var(--leading-relaxed)', marginBottom: 'var(--space-3)' }}>
                {nodeDetails[selectedNode].description}
              </p>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}>
                <strong>Connected to:</strong>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-1)', marginTop: 'var(--space-1)' }}>
                  {nodeDetails[selectedNode].connections.map((c, i) => (
                    <span key={i} className="advisor-tag">{c}</span>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
