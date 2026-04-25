import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlineAnnotation, HiX, HiOutlineCheck } from 'react-icons/hi';

const emojis = [
  { value: 1, emoji: '😟', label: 'Poor' },
  { value: 2, emoji: '😐', label: 'Fair' },
  { value: 3, emoji: '🙂', label: 'Good' },
  { value: 4, emoji: '😊', label: 'Great' },
  { value: 5, emoji: '🤩', label: 'Excellent' },
];

export default function FeedbackWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [rating, setRating] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [feedbackType, setFeedbackType] = useState('general');

  const handleSubmit = () => {
    // In production, send to backend for continuous learning
    console.log('Feedback submitted:', { rating, feedback, feedbackType });
    setSubmitted(true);
    setTimeout(() => {
      setIsOpen(false);
      setSubmitted(false);
      setRating(null);
      setFeedback('');
    }, 2000);
  };

  return (
    <div className="feedback-widget" id="feedback-widget">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="feedback-panel card-glass-strong"
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
          >
            {submitted ? (
              <div style={{ textAlign: 'center', padding: 'var(--space-6)' }}>
                <div style={{ width: 48, height: 48, borderRadius: 'var(--radius-full)', background: 'hsl(var(--success) / 0.1)', color: 'hsl(var(--success))', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto var(--space-3)', fontSize: '1.5rem' }}>
                  <HiOutlineCheck />
                </div>
                <h4 style={{ fontSize: 'var(--text-base)', marginBottom: 'var(--space-1)' }}>Thanks for your feedback!</h4>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-tertiary)' }}>
                  Your input helps our AI improve its analysis accuracy.
                </p>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h4> Help Us Improve</h4>
                    <p>Your feedback trains our AI to be more accurate</p>
                  </div>
                  <button className="modal-close" onClick={() => setIsOpen(false)} style={{ marginTop: '-4px' }}>
                    <HiX size={16} />
                  </button>
                </div>

                {/* Feedback Type */}
                <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-3)' }}>
                  {[
                    { id: 'general', label: '📊 Analysis' },
                    { id: 'risk', label: '⚠️ Risk Score' },
                    { id: 'explanation', label: '💬 Explanation' },
                  ].map(t => (
                    <button
                      key={t.id}
                      className={`btn btn-sm ${feedbackType === t.id ? 'btn-primary' : 'btn-ghost'}`}
                      onClick={() => setFeedbackType(t.id)}
                      style={{ fontSize: '11px' }}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {/* Rating */}
                <div className="feedback-rating">
                  {emojis.map(e => (
                    <button
                      key={e.value}
                      className={`feedback-rating-btn ${rating === e.value ? 'selected' : ''}`}
                      onClick={() => setRating(e.value)}
                      title={e.label}
                    >
                      {e.emoji}
                    </button>
                  ))}
                </div>

                {/* Text */}
                <textarea
                  className="feedback-textarea"
                  placeholder="Tell us what's working or what could be better..."
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                />

                <button
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                  onClick={handleSubmit}
                  disabled={!rating}
                  id="submit-feedback-btn"
                >
                  Submit Feedback
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        className="feedback-trigger"
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        aria-label="Give feedback"
      >
        {isOpen ? <HiX /> : <HiOutlineAnnotation />}
      </motion.button>
    </div>
  );
}
