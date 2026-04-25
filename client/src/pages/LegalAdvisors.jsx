import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  HiOutlineExclamation,
  HiOutlineStar,
  HiOutlineCalendar,
  HiOutlineDocumentText,
  HiX,
  HiOutlineVideoCamera,
  HiOutlineChat,
} from 'react-icons/hi';
import '../styles/features.css';

const mockAdvisors = [
  {
    id: 'a1',
    name: 'Sarah Mitchell',
    initials: 'SM',
    gradient: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    specialization: 'Corporate & Contract Law',
    rating: 4.9,
    reviews: 127,
    bio: 'Former partner at Baker McKenzie with 15+ years in corporate contract negotiation. Expert in SaaS agreements, vendor contracts, and M&A.',
    tags: ['SaaS Contracts', 'M&A', 'Corporate Law', 'IP Rights'],
    price: '$150',
    priceUnit: '/consultation',
    available: true,
  },
  {
    id: 'a2',
    name: 'David Chen',
    initials: 'DC',
    gradient: 'linear-gradient(135deg, #06b6d4, #0891b2)',
    specialization: 'Employment & Labor Law',
    rating: 4.8,
    reviews: 94,
    bio: 'Specialist in employment law, non-compete agreements, and workplace compliance. Advises startups and Fortune 500 companies.',
    tags: ['Employment', 'Non-Compete', 'HR Compliance', 'Labor Law'],
    price: '$120',
    priceUnit: '/consultation',
    available: true,
  },
  {
    id: 'a3',
    name: 'Priya Sharma',
    initials: 'PS',
    gradient: 'linear-gradient(135deg, #f59e0b, #d97706)',
    specialization: 'Data Privacy & Compliance',
    rating: 4.9,
    reviews: 156,
    bio: 'GDPR and data privacy expert with deep experience in tech industry compliance. Certified Information Privacy Professional (CIPP/E).',
    tags: ['GDPR', 'CCPA', 'Data Privacy', 'Compliance'],
    price: '$180',
    priceUnit: '/consultation',
    available: false,
  },
  {
    id: 'a4',
    name: 'James Rodriguez',
    initials: 'JR',
    gradient: 'linear-gradient(135deg, #ef4444, #dc2626)',
    specialization: 'Intellectual Property',
    rating: 4.7,
    reviews: 82,
    bio: 'IP attorney specializing in patent, trademark, and licensing agreements. Helped 200+ startups protect their intellectual property.',
    tags: ['Patents', 'Trademarks', 'Licensing', 'IP Strategy'],
    price: '$160',
    priceUnit: '/consultation',
    available: true,
  },
];

const timeSlots = [
  '9:00 AM', '9:30 AM', '10:00 AM',
  '10:30 AM', '11:00 AM', '11:30 AM',
  '2:00 PM', '2:30 PM', '3:00 PM',
  '3:30 PM', '4:00 PM', '4:30 PM',
];

export default function LegalAdvisors() {
  const [selectedAdvisor, setSelectedAdvisor] = useState(null);
  const [showBooking, setShowBooking] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [consultType, setConsultType] = useState('video');
  const [bookingConfirmed, setBookingConfirmed] = useState(false);

  const handleBook = (advisor) => {
    setSelectedAdvisor(advisor);
    setShowBooking(true);
    setBookingConfirmed(false);
    setSelectedSlot(null);
  };

  const confirmBooking = () => {
    setBookingConfirmed(true);
    setTimeout(() => {
      setShowBooking(false);
      setBookingConfirmed(false);
    }, 2500);
  };

  return (
    <div className="advisor-page" id="legal-advisors-page">
      <div className="advisor-content">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Header */}
          <div className="advisor-header">
            <div>
              <h1>Legal Advisors</h1>
              <p style={{ fontSize: 'var(--text-base)', color: 'var(--text-tertiary)' }}>
                Connect with verified legal professionals for expert contract review
              </p>
            </div>
          </div>

          {/* AI Alert */}
          <div className="advisor-alert">
            <div className="advisor-alert-icon">
              <HiOutlineExclamation />
            </div>
            <div className="advisor-alert-content">
              <h3>AI Recommends Expert Review</h3>
              <p>
                Your recent contract <strong>"SaaS_Service_Agreement_2024.pdf"</strong> contains 
                <strong style={{ color: 'hsl(var(--risk-high))' }}> 3 high-risk clauses</strong> and 
                <strong style={{ color: 'hsl(var(--risk-medium))' }}> 4 missing protections</strong>. 
                We recommend consulting a legal advisor before signing.
              </p>
              <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-3)' }}>
                <span className="badge badge-risk-high badge-dot">Auto-renewal Trap</span>
                <span className="badge badge-risk-high badge-dot">Asymmetric Termination</span>
                <span className="badge badge-risk-medium badge-dot">No Data Protection</span>
              </div>
            </div>
          </div>

          {/* Advisor Cards */}
          <div className="advisors-grid">
            {mockAdvisors.map((advisor, index) => (
              <motion.div
                key={advisor.id}
                className="advisor-card card-glass"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="advisor-card-header">
                  <div
                    className="advisor-avatar"
                    style={{ background: advisor.gradient }}
                  >
                    {advisor.initials}
                  </div>
                  <div>
                    <h3 className="advisor-info">{advisor.name}</h3>
                    <p className="advisor-specialization">{advisor.specialization}</p>
                    <div className="advisor-rating">
                      <span className="advisor-rating-stars">
                        {'★'.repeat(Math.floor(advisor.rating))}
                      </span>
                      <span>{advisor.rating}</span>
                      <span>({advisor.reviews} reviews)</span>
                    </div>
                  </div>
                </div>

                <p className="advisor-bio">{advisor.bio}</p>

                <div className="advisor-tags">
                  {advisor.tags.map((tag, i) => (
                    <span key={i} className="advisor-tag">{tag}</span>
                  ))}
                </div>

                <div className="advisor-card-footer">
                  <div>
                    <div className="advisor-price">
                      {advisor.price} <span>{advisor.priceUnit}</span>
                    </div>
                    <div className="advisor-availability">
                      {advisor.available ? (
                        <>
                          <span className="advisor-availability-dot" />
                          Available now
                        </>
                      ) : (
                        <span style={{ color: 'var(--text-tertiary)' }}>Next: Tomorrow</span>
                      )}
                    </div>
                  </div>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => handleBook(advisor)}
                    id={`book-${advisor.id}`}
                  >
                    <HiOutlineCalendar size={14} />
                    Book Now
                  </button>
                </div>
              </motion.div>
            ))}
          </div>

          {/* What Advisors See */}
          <div className="card" style={{ padding: 'var(--space-6)', maxWidth: '800px' }}>
            <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 700, marginBottom: 'var(--space-4)' }}>
              How It Works — Human + AI Hybrid
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-4)' }}>
              {[
                { step: '1', icon: '🤖', title: 'AI Pre-Analysis', desc: 'System automatically analyzes your contract and flags key risks.' },
                { step: '2', icon: '👨‍⚖️', title: 'Expert Review', desc: 'Advisor reviews AI insights alongside the original contract.' },
                { step: '3', icon: '✅', title: 'Actionable Advice', desc: 'Get specific recommendations and revised clause suggestions.' },
              ].map((s, i) => (
                <div key={i} style={{ textAlign: 'center', padding: 'var(--space-4)' }}>
                  <div style={{ fontSize: '2rem', marginBottom: 'var(--space-2)' }}>{s.icon}</div>
                  <h4 style={{ fontSize: 'var(--text-sm)', fontWeight: 700, marginBottom: 'var(--space-1)' }}>{s.title}</h4>
                  <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)', lineHeight: 'var(--leading-relaxed)' }}>{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Booking Modal */}
        {showBooking && selectedAdvisor && (
          <div className="modal-overlay" onClick={() => setShowBooking(false)}>
            <motion.div
              className="modal"
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              style={{ maxWidth: '520px' }}
            >
              {bookingConfirmed ? (
                <div style={{ textAlign: 'center', padding: 'var(--space-8)' }}>
                  <div style={{ fontSize: '3rem', marginBottom: 'var(--space-4)' }}>🎉</div>
                  <h3 style={{ fontSize: 'var(--text-xl)', marginBottom: 'var(--space-2)' }}>Consultation Booked!</h3>
                  <p style={{ color: 'var(--text-tertiary)' }}>
                    You'll receive a confirmation email with meeting details shortly.
                  </p>
                </div>
              ) : (
                <>
                  <div className="modal-header">
                    <h3 className="modal-title">Book Consultation</h3>
                    <button className="modal-close" onClick={() => setShowBooking(false)}>
                      <HiX size={20} />
                    </button>
                  </div>

                  <div className="consultation-form">
                    <div className="consultation-advisor-preview">
                      <div className="advisor-avatar" style={{ background: selectedAdvisor.gradient, width: 40, height: 40, fontSize: 'var(--text-sm)' }}>
                        {selectedAdvisor.initials}
                      </div>
                      <div>
                        <strong style={{ fontSize: 'var(--text-sm)' }}>{selectedAdvisor.name}</strong>
                        <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}>{selectedAdvisor.specialization}</p>
                      </div>
                      <span className="badge badge-primary" style={{ marginLeft: 'auto' }}>{selectedAdvisor.price}</span>
                    </div>

                    <div className="input-group">
                      <label className="input-label">Consultation Type</label>
                      <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                        <button
                          className={`btn ${consultType === 'video' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                          onClick={() => setConsultType('video')}
                          style={{ flex: 1 }}
                        >
                          <HiOutlineVideoCamera size={14} /> Video Call
                        </button>
                        <button
                          className={`btn ${consultType === 'chat' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                          onClick={() => setConsultType('chat')}
                          style={{ flex: 1 }}
                        >
                          <HiOutlineChat size={14} /> Chat Review
                        </button>
                      </div>
                    </div>

                    <div className="input-group">
                      <label className="input-label">Contract to Review</label>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', padding: 'var(--space-3)', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
                        <HiOutlineDocumentText style={{ color: 'hsl(var(--primary-500))' }} />
                        <span style={{ fontSize: 'var(--text-sm)' }}>SaaS_Service_Agreement_2024.pdf</span>
                        <span className="badge badge-risk-high" style={{ marginLeft: 'auto' }}>72/100</span>
                      </div>
                    </div>

                    <div className="input-group">
                      <label className="input-label">Select Time Slot</label>
                      <div className="time-slots-grid">
                        {timeSlots.map((slot) => (
                          <button
                            key={slot}
                            className={`time-slot ${selectedSlot === slot ? 'selected' : ''}`}
                            onClick={() => setSelectedSlot(slot)}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="input-group">
                      <label className="input-label">Notes (optional)</label>
                      <textarea
                        className="input"
                        placeholder="Any specific concerns or clauses you'd like reviewed..."
                        rows={3}
                        style={{ resize: 'vertical' }}
                      />
                    </div>

                    <button
                      className="btn btn-primary btn-lg"
                      style={{ width: '100%' }}
                      onClick={confirmBooking}
                      disabled={!selectedSlot}
                      id="confirm-booking-btn"
                    >
                      Confirm Booking — {selectedAdvisor.price}
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}
