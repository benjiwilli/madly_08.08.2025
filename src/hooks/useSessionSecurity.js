import { useState, useEffect, useCallback, useRef } from 'react';

const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes
const WARNING_TIME = 5 * 60 * 1000; // 5 minutes before timeout
const ACTIVITY_EVENTS = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];

export const useSessionSecurity = () => {
  const [showTimeoutWarning, setShowTimeoutWarning] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(SESSION_TIMEOUT);
  const [isSessionExpired, setIsSessionExpired] = useState(false);
  const lastActivityRef = useRef(Date.now());
  const timeoutRef = useRef();
  const warningRef = useRef();
  const countdownRef = useRef();

  const resetSession = useCallback(() => {
    lastActivityRef.current = Date.now();
    setTimeRemaining(SESSION_TIMEOUT);
    setShowTimeoutWarning(false);
    setIsSessionExpired(false);
    
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (warningRef.current) clearTimeout(warningRef.current);
    if (countdownRef.current) clearInterval(countdownRef.current);

    // Set warning timer
    warningRef.current = setTimeout(() => {
      setShowTimeoutWarning(true);
      
      // Start countdown
      countdownRef.current = setInterval(() => {
        const now = Date.now();
        const elapsed = now - lastActivityRef.current;
        const remaining = SESSION_TIMEOUT - elapsed;
        
        if (remaining <= 0) {
          setIsSessionExpired(true);
          setShowTimeoutWarning(false);
          clearInterval(countdownRef.current);
          // Clear sensitive data
          localStorage.removeItem('dealData');
          sessionStorage.clear();
        } else {
          setTimeRemaining(remaining);
        }
      }, 1000);
    }, SESSION_TIMEOUT - WARNING_TIME);

    // Set session expiry timer
    timeoutRef.current = setTimeout(() => {
      setIsSessionExpired(true);
      setShowTimeoutWarning(false);
      localStorage.removeItem('dealData');
      sessionStorage.clear();
    }, SESSION_TIMEOUT);
  }, []);

  const extendSession = useCallback(() => {
    resetSession();
  }, [resetSession]);

  const handleActivity = useCallback(() => {
    if (!isSessionExpired) {
      resetSession();
    }
  }, [isSessionExpired, resetSession]);

  useEffect(() => {
    // Initialize session
    resetSession();

    // Add activity listeners
    ACTIVITY_EVENTS.forEach(event => {
      document.addEventListener(event, handleActivity, true);
    });

    return () => {
      // Cleanup
      ACTIVITY_EVENTS.forEach(event => {
        document.removeEventListener(event, handleActivity, true);
      });
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (warningRef.current) clearTimeout(warningRef.current);
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, [handleActivity, resetSession]);

  const formatTime = (milliseconds) => {
    const minutes = Math.floor(milliseconds / 60000);
    const seconds = Math.floor((milliseconds % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return {
    showTimeoutWarning,
    timeRemaining: formatTime(timeRemaining),
    isSessionExpired,
    extendSession,
    resetSession
  };
};