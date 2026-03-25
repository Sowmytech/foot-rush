'use client';

import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, Mail, Lock, User, CheckCircle } from 'lucide-react';
import { useState } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import styles from '../login/page.module.css'; // Reusing login styles

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [signupDone, setSignupDone] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    if (!isSupabaseConfigured) {
      setErrorMsg('Authentication is not configured. Please contact support.');
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name }
      }
    });

    if (error) {
      if (error.message.includes('already registered') || error.message.includes('User already')) {
        setErrorMsg('An account with this email already exists. Please sign in instead.');
      } else if (error.message.includes('invalid')) {
        setErrorMsg('Please enter a valid email address.');
      } else {
        setErrorMsg(error.message);
      }
    } else {
      setSignupDone(true);
    }

    setLoading(false);
  };

  return (
    <div className={styles.authPage}>
      <div className={`container ${styles.container}`}>
        <motion.div 
          className={styles.authCard}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <AnimatePresence mode="wait">
            {signupDone ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
                style={{ textAlign: 'center', padding: '2rem 0' }}
              >
                <CheckCircle size={64} color="var(--color-primary)" style={{ margin: '0 auto 1.5rem' }} />
                <h1 className={styles.title}>Check your inbox!</h1>
                <p className={styles.subtitle} style={{ marginBottom: '2rem' }}>
                  We sent a confirmation link to <strong>{email}</strong>.<br />
                  Click that link to activate your account, then come back to sign in.
                </p>
                <Link href="/login" className="btn-primary">
                  Go to Sign In <ArrowRight size={18} />
                </Link>
              </motion.div>
            ) : (
              <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className={styles.header}>
                  <h1 className={styles.title}>Create Account</h1>
                  <p className={styles.subtitle}>Join the Foot Rush community today</p>
                </div>

                {errorMsg && <p className={styles.errorMessage}>{errorMsg}</p>}

                <form className={styles.form} onSubmit={handleSignup}>
                  <div className={styles.inputGroup}>
                    <label htmlFor="name" className={styles.label}>Full Name</label>
                    <div className={styles.inputWrapper}>
                      <User className={styles.inputIcon} size={20} />
                      <input 
                        type="text" 
                        id="name" 
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className={styles.input} 
                        placeholder="John Doe"
                        required
                      />
                    </div>
                  </div>

                  <div className={styles.inputGroup}>
                    <label htmlFor="email" className={styles.label}>Email Address</label>
                    <div className={styles.inputWrapper}>
                      <Mail className={styles.inputIcon} size={20} />
                      <input 
                        type="email" 
                        id="email" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className={styles.input} 
                        placeholder="you@example.com"
                        required
                      />
                    </div>
                  </div>

                  <div className={styles.inputGroup}>
                    <label htmlFor="password" className={styles.label}>
                      Password{' '}
                      <span style={{ fontWeight: 400, fontSize: '0.8rem', color: 'var(--color-text-light)' }}>
                        (min. 6 characters)
                      </span>
                    </label>
                    <div className={styles.inputWrapper}>
                      <Lock className={styles.inputIcon} size={20} />
                      <input 
                        type="password" 
                        id="password" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className={styles.input} 
                        placeholder="••••••••"
                        required
                        minLength={6}
                      />
                    </div>
                  </div>

                  <button type="submit" className={`btn-primary ${styles.submitBtn}`} disabled={loading}>
                    {loading ? 'Creating Account...' : <>Create Account <ArrowRight size={18} /></>}
                  </button>
                </form>

                <div className={styles.footer}>
                  <p>Already have an account? <Link href="/login" className={styles.signupLink}>Sign in</Link></p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
