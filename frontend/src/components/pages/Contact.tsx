import React, { useState, useEffect, useContext, useRef, useCallback } from 'react';
import axios from 'axios';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useIsMobile } from '../../utils/useIsMobile';
import { inputFocusHandlers, hoverStyleHandlers } from '../../utils/styleHelpers';
import { SpinnerIcon, SendIcon } from '../Icons';
import { SOCIAL_LINKS, EMAIL_LINK } from '../../socialLinks';
import { colors, AnimatedSection, ThemeContext } from '../../App';
import Turnstile, { TurnstileHandle, TURNSTILE_SITE_KEY } from '../Turnstile';

const LIMITS = { name: 100, subject: 200, message: 2000 } as const;

// Strong ease-out for the form leaving and the confirmation arriving.
const EASE_OUT = [0.23, 1, 0.32, 1] as const;

const Contact: React.FC = () => {
  const isMobile = useIsMobile();
  const { theme } = useContext(ThemeContext);
  const contactCardBg = theme === 'dark' ? colors.techBg : colors.cardBg;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [formData, setFormData] = useState({
    name: '',
    subject: '',
    message: '',
    website: ''
  });

  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const turnstileRef = useRef<TurnstileHandle>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [submitMessage, setSubmitMessage] = useState('');
  const [formStartTime] = useState(Date.now());
  const [lastSubmissionTime, setLastSubmissionTime] = useState(0);
  const [sentName, setSentName] = useState('');
  // The card keeps the form's height while it shows the confirmation, so neither card jumps.
  const formCardRef = useRef<HTMLDivElement>(null);
  const [lockedHeight, setLockedHeight] = useState<number | null>(null);
  const reduceMotion = useReducedMotion() ?? false;
  const isSent = submitStatus === 'success';
  // AnimatePresence mounts the confirmation only after the form has left, so focus it on mount.
  const focusOnMount = useCallback((el: HTMLHeadingElement | null) => el?.focus(), []);

  const sendAnother = () => {
    setSubmitStatus('idle');
    setSubmitMessage('');
    setLockedHeight(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const currentTime = Date.now();
    const timeSinceStart = currentTime - formStartTime;
    const timeSinceLastSubmission = currentTime - lastSubmissionTime;

    if (timeSinceStart < 3000) {
      setSubmitStatus('error');
      setSubmitMessage('Please take a moment to review your message before submitting.');
      return;
    }

    if (timeSinceLastSubmission < 30000 && lastSubmissionTime > 0) {
      setSubmitStatus('error');
      setSubmitMessage('Please wait at least 30 seconds between submissions.');
      return;
    }

    if (formData.website) {
      setSubmitStatus('error');
      setSubmitMessage('Spam detected. Please try again.');
      return;
    }

    if (!turnstileToken) {
      setSubmitStatus('error');
      setSubmitMessage(TURNSTILE_SITE_KEY
        ? 'Please wait for the spam check below to finish, then send again.'
        : 'The contact form is temporarily unavailable. Please reach out on LinkedIn instead.');
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      const API_URL = process.env.NODE_ENV === 'production'
        ? '/api/contact'
        : 'http://localhost:8787/api/contact'; // `cd worker && bun run dev`

      const submitData = {
        name: formData.name,
        subject: formData.subject,
        message: formData.message,
        website: formData.website,
        turnstileToken,
        formStartTime: formStartTime
      };

      await axios.post(API_URL, submitData);

      // Cooldown only after the server accepted the message, so a failed attempt can be retried.
      setLastSubmissionTime(Date.now());
      setLockedHeight(formCardRef.current?.offsetHeight ?? null);
      setSentName(formData.name.trim());
      setSubmitStatus('success');
      setSubmitMessage('');

      // The form unmounts, which removes the Turnstile widget; "Send another" mounts a fresh one.
      setFormData({
        name: '',
        subject: '',
        message: '',
        website: ''
      });
    } catch (error: any) {
      setSubmitStatus('error');
      const errorMessage = error.response?.data?.message || 'Failed to send message. Please try again.';
      setSubmitMessage(errorMessage);
      console.error('Error sending message:', error);
      // Turnstile tokens are single-use, so every attempt needs a fresh one.
      turnstileRef.current?.reset();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div
      className="contact-container"
      style={{
        minHeight: '100vh',
        backgroundColor: colors.mainBg,
        color: colors.primaryText,
        paddingTop: isMobile ? '100px' : '120px',
        paddingBottom: isMobile ? '60px' : '100px',
        width: '100%',
        maxWidth: '100vw',
        overflowX: 'hidden',
        boxSizing: 'border-box'
      }}
    >
      <div style={{
        // 1036px grid plus a 24px gutter each side.
        maxWidth: '1084px',
        margin: '0 auto',
        padding: isMobile ? '0 16px' : '0 24px',
        width: '100%',
        boxSizing: 'border-box',
        overflowX: 'hidden'
      }}>
        {/* Header */}
        <AnimatedSection direction="up" delay={200}>
          <div style={{
            textAlign: 'center',
            marginBottom: '40px',
            marginTop: isMobile ? '20px' : '30px'
          }}>
            <h1 style={{
              fontSize: 'clamp(2rem, 5vw, 4rem)',
              color: colors.primaryText,
              fontWeight: '700',
              marginBottom: '20px',
              letterSpacing: '-1px'
            }}>
              Get In Touch
            </h1>
            <p style={{
              fontSize: 'clamp(1rem, 2vw, 1.2rem)',
              color: colors.secondaryText,
              lineHeight: '1.6',
              maxWidth: '700px',
              margin: '0 auto',
              padding: '0 20px',
              fontWeight: '400'
            }}>
              Have a project in mind or want to collaborate? I'd love to hear from you!
            </p>
          </div>
        </AnimatedSection>

        {/* Main Content Grid */}
        <AnimatedSection direction="up" delay={400}>
          <div
            className="contact-grid"
            style={{
              display: 'grid',
              // Form column about 600px wide; the links column keeps about 400px.
              gridTemplateColumns: isMobile ? '1fr' : 'minmax(0, 1.5fr) minmax(360px, 1fr)',
              gap: isMobile ? '20px' : '32px',
              maxWidth: isMobile ? '100%' : '1036px',
              margin: '0 auto',
              width: '100%'
            }}
          >
          {/* Contact Form */}
          <div ref={formCardRef} style={{
            height: isSent && lockedHeight ? `${lockedHeight}px` : undefined,
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: contactCardBg,
            borderRadius: '12px',
            border: `1px solid ${colors.borderColor}`,
            padding: isMobile ? '16px' : 'clamp(20px, 3.5vw, 40px)',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
            width: '100%',
            minWidth: 0,
            boxSizing: 'border-box',
            overflowX: 'hidden'
          }}>
            <AnimatePresence mode="wait" initial={false}>
            {isSent ? (
              <motion.div
                key="sent"
                role="status"
                initial={{ opacity: 0, transform: reduceMotion ? 'none' : 'scale(0.96)' }}
                animate={{ opacity: 1, transform: 'scale(1)' }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25, ease: EASE_OUT }}
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  gap: '16px',
                  padding: '24px 0'
                }}
              >
                <motion.svg
                  width="72"
                  height="72"
                  viewBox="0 0 72 72"
                  aria-hidden="true"
                  initial={{ transform: reduceMotion ? 'none' : 'scale(0.9)' }}
                  animate={{ transform: 'scale(1)' }}
                  transition={{ type: 'spring', duration: 0.5, bounce: 0.2 }}
                >
                  <circle cx="36" cy="36" r="34" fill={colors.accentHover} stroke={colors.accentText} strokeWidth="2" />
                  <motion.path
                    d="M23 37.5 L32 46 L50 27"
                    fill="none"
                    stroke={colors.accentText}
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: reduceMotion ? 1 : 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.4, delay: 0.15, ease: EASE_OUT }}
                  />
                </motion.svg>
                <h2
                  ref={focusOnMount}
                  tabIndex={-1}
                  style={{
                    fontSize: '1.5rem',
                    fontWeight: '600',
                    color: colors.primaryText,
                    margin: 0,
                    outline: 'none'
                  }}
                >
                  Message sent
                </h2>
                <p style={{
                  fontSize: '0.95rem',
                  color: colors.secondaryText,
                  lineHeight: '1.5',
                  margin: 0,
                  maxWidth: '320px'
                }}>
                  {sentName ? `Thanks, ${sentName}. ` : 'Thanks. '}I'll get back to you soon.
                </p>
                <button
                  type="button"
                  onClick={sendAnother}
                  className="contact-send-another"
                  style={{
                    marginTop: '8px',
                    padding: '10px 20px',
                    borderRadius: '8px',
                    border: `1px solid ${colors.borderColor}`,
                    backgroundColor: colors.lightBg,
                    color: colors.primaryText,
                    fontSize: '0.9rem',
                    fontWeight: '500',
                    cursor: 'pointer',
                    transition: 'background-color 0.2s ease'
                  }}
                >
                  Send another message
                </button>
              </motion.div>
            ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transform: reduceMotion ? 'none' : 'scale(0.98)' }}
              transition={{ duration: 0.18, ease: EASE_OUT }}
            >
            <div style={{ marginBottom: '30px' }}>
              <h2 style={{
                fontSize: '1.5rem',
                fontWeight: '600',
                color: colors.primaryText,
                marginBottom: '8px'
              }}>
                Send me a message
              </h2>
              <p style={{
                fontSize: '0.95rem',
                fontWeight: '400',
                color: colors.secondaryText,
                lineHeight: '1.5'
              }}>
                Fill out the form below and I'll get back to you as soon as possible. Be sure to include your contact details!
              </p>
            </div>

            <form onSubmit={handleSubmit} style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '24px',
              width: '100%',
              boxSizing: 'border-box'
            }}>
              <div>
                <label htmlFor="contact-name" style={{
                  display: 'block',
                  color: colors.primaryText,
                  marginBottom: '8px',
                  fontWeight: '500',
                  fontSize: '0.9rem'
                }}>
                  Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  maxLength={LIMITS.name}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    backgroundColor: colors.lightBg,
                    border: `1px solid ${colors.borderColor}`,
                    borderRadius: '8px',
                    color: colors.primaryText,
                    fontSize: '0.95rem',
                    transition: 'all 0.3s ease'
                  }}
                  placeholder="John Doe"
                  {...inputFocusHandlers(colors.accentText, colors.accentHover, colors.borderColor)}
                />
              </div>
              <div>
                <label htmlFor="contact-subject" style={{
                  display: 'block',
                  color: colors.primaryText,
                  marginBottom: '8px',
                  fontWeight: '500',
                  fontSize: '0.9rem'
                }}>
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  maxLength={LIMITS.subject}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    backgroundColor: colors.lightBg,
                    border: `1px solid ${colors.borderColor}`,
                    borderRadius: '8px',
                    color: colors.primaryText,
                    fontSize: '0.95rem',
                    transition: 'all 0.3s ease'
                  }}
                  placeholder="Project Inquiry"
                  {...inputFocusHandlers(colors.accentText, colors.accentHover, colors.borderColor)}
                />
              </div>

              <div>
                <label htmlFor="contact-message" style={{
                  display: 'block',
                  color: colors.primaryText,
                  marginBottom: '8px',
                  fontWeight: '500',
                  fontSize: '0.9rem'
                }}>
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  maxLength={LIMITS.message}
                  aria-describedby="contact-message-count"
                  rows={3}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    backgroundColor: colors.lightBg,
                    border: `1px solid ${colors.borderColor}`,
                    borderRadius: '8px',
                    color: colors.primaryText,
                    fontSize: '0.95rem',
                    resize: 'vertical',
                    transition: 'all 0.3s ease',
                    minHeight: '80px'
                  }}
                  placeholder="I'd like to discuss a project opportunity..."
                  {...inputFocusHandlers(colors.accentText, colors.accentHover, colors.borderColor)}
                />
                <div
                  id="contact-message-count"
                  style={{
                    marginTop: '6px',
                    textAlign: 'right',
                    fontSize: '0.8rem',
                    color: colors.secondaryText
                  }}
                >
                  {`${formData.message.length} / ${LIMITS.message}`}
                </div>
              </div>

              {/* Honeypot field - hidden from users but visible to bots */}
              <div style={{ display: 'none' }} aria-hidden="true">
                <label>Website (leave blank):</label>
                <input
                  type="text"
                  name="website"
                  value={formData.website}
                  onChange={handleChange}
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>

              {/* Spam check: Cloudflare Turnstile, usually finishes without any interaction */}
              {TURNSTILE_SITE_KEY && (
                <Turnstile
                  ref={turnstileRef}
                  action="contact"
                  theme={theme === 'dark' ? 'dark' : 'light'}
                  onToken={setTurnstileToken}
                  onError={(message) => {
                    setSubmitStatus('error');
                    setSubmitMessage(message);
                  }}
                />
              )}

              {/* Error message. Success replaces the whole form instead. */}
              {submitStatus === 'error' && (
                <div role="alert" style={{
                  padding: '12px 16px',
                  borderRadius: '8px',
                  fontSize: '0.9rem',
                  backgroundColor: 'rgba(220, 53, 69, 0.1)',
                  color: theme === 'dark' ? '#f5a5a5' : '#721c24',
                  border: `1px solid ${theme === 'dark' ? '#f5a5a5' : '#721c24'}`
                }}>
                  {submitMessage}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  width: '100%',
                  fontSize: '0.95rem',
                  fontWeight: '500',
                  transition: 'all 0.3s ease',
                  padding: '14px 24px',
                  borderRadius: '8px',
                  backgroundColor: isSubmitting ? colors.mutedText : colors.buttonPrimary,
                  color: colors.white,
                  border: 'none',
                  cursor: isSubmitting ? 'not-allowed' : 'pointer',
                  boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
                  opacity: isSubmitting ? 0.7 : 1
                }}
                onMouseEnter={(e) => {
                  if (!isSubmitting) {
                    (e.target as HTMLElement).style.backgroundColor = colors.buttonHover;
                    (e.target as HTMLElement).style.transform = 'translateY(-1px)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSubmitting) {
                    (e.target as HTMLElement).style.backgroundColor = colors.buttonPrimary;
                    (e.target as HTMLElement).style.transform = 'translateY(0)';
                  }
                }}
              >
                {isSubmitting ? 'Sending...' : 'Send Message'}
                {isSubmitting ? <SpinnerIcon size={18} /> : <SendIcon size={18} />}
              </button>
            </form>
            </motion.div>
            )}
            </AnimatePresence>
          </div>

          {/* Contact Links Card */}
          <div style={{
            backgroundColor: contactCardBg,
            borderRadius: '12px',
            border: `1px solid ${colors.borderColor}`,
            padding: isMobile ? '16px' : 'clamp(20px, 3.5vw, 40px)',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
            width: '100%',
            minWidth: 0,
            boxSizing: 'border-box',
            height: 'fit-content'
          }}>
            <div style={{ marginBottom: '30px' }}>
              <h2 style={{
                fontSize: '1.5rem',
                fontWeight: '600',
                color: colors.primaryText,
                marginBottom: '8px'
              }}>
                Connect with me
              </h2>
              <p style={{
                fontSize: '0.95rem',
                fontWeight: '400',
                color: colors.secondaryText,
                lineHeight: '1.5'
              }}>
                You can also reach out to me directly through these channels
              </p>
            </div>

            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '20px'
            }}>
              {[...SOCIAL_LINKS, EMAIL_LINK].map(({ href, label, subtitle, icon: Icon, external }) => (
                <a
                  key={label}
                  href={href}
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '16px',
                    border: `1px solid ${colors.borderColor}`,
                    borderRadius: '8px',
                    textDecoration: 'none',
                    transition: 'all 0.3s ease',
                    backgroundColor: colors.lightBg
                  }}
                  {...hoverStyleHandlers(
                    { backgroundColor: colors.accentHover, transform: 'translateY(-2px)' },
                    { backgroundColor: colors.lightBg, transform: 'translateY(0)' }
                  )}
                >
                  <div style={{
                    marginRight: '16px',
                    backgroundColor: colors.accentHover,
                    borderRadius: '50%',
                    padding: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <Icon size={20} style={{ color: colors.accentText }} />
                  </div>
                  <div>
                    <h4 style={{
                      fontSize: '1rem',
                      fontWeight: '600',
                      color: colors.primaryText,
                      marginBottom: '4px'
                    }}>
                      {label}
                    </h4>
                    <p style={{
                      fontSize: '0.85rem',
                      fontWeight: '400',
                      color: colors.secondaryText,
                      margin: 0
                    }}>
                      {subtitle}
                    </p>
                  </div>
                </a>
              ))}

              {/* Location */}
              <div style={{
                marginTop: '20px',
                paddingTop: '20px',
                borderTop: `1px solid ${colors.borderColor}`
              }}>
                <h4 style={{
                  fontSize: '1rem',
                  fontWeight: '600',
                  color: colors.primaryText,
                  marginBottom: '8px'
                }}>
                  Current Location
                </h4>
                <p style={{
                  fontSize: '0.85rem',
                  fontWeight: 'normal',
                  color: colors.secondaryText,
                  margin: 0
                }}>
                  Singapore
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Responsive Adjustments */}
        <style>
          {`
            /* General responsive adjustments */
            .contact-container {
              padding: 0 20px !important;
              padding-top: 120px !important;
              padding-bottom: 80px !important;
            }

            /* Below 860px the wide form column and the 360px links column no longer both fit: stack them. */
            @media (max-width: 860px) {
              .contact-grid {
                grid-template-columns: 1fr !important;
                max-width: 600px !important;
              }
            }

            /* Tablet and mobile - single column */
            @media (max-width: 768px) {
              .contact-container {
                padding: 0 16px !important;
                padding-top: 100px !important;
                padding-bottom: 60px !important;
              }
              .contact-grid {
                grid-template-columns: 1fr !important;
                gap: 24px !important;
                max-width: 600px !important;
              }
            }

            /* Mobile adjustments */
            @media (max-width: 480px) {
              .contact-container {
                padding: 0 12px !important;
                padding-top: 80px !important;
                padding-bottom: 40px !important;
              }
              .contact-grid {
                gap: 20px !important;
              }
            }

            @media (hover: hover) and (pointer: fine) {
              .contact-send-another:hover {
                background-color: ${colors.accentHover} !important;
              }
            }

            /* Scoped fixes for contact page only */
            .contact-container input,
            .contact-container textarea,
            .contact-container button,
            .contact-container select,
            .contact-container a {
              max-width: 100% !important;
              box-sizing: border-box !important;
            }
            /* min-width: 0 stops grid and flex children overflowing without overriding their own max-widths. */
            .contact-container div {
              min-width: 0;
              box-sizing: border-box !important;
            }
          `}
        </style>
        </AnimatedSection>
      </div>
    </div>
  );
};

export default Contact;
