import { useState, useEffect, useCallback, useRef } from 'react';

const useFullViewController = () => {
  const [isFullView, setIsFullView] = useState(false);
  const [viewportSize, setViewportSize] = useState({ width: 0, height: 0 });
  const [error, setError] = useState(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const fullViewRef = useRef(null);
  const cleanupRef = useRef([]);

  // Safe cleanup function
  const addCleanup = useCallback((cleanupFn) => {
    if (typeof cleanupFn === 'function') {
      cleanupRef.current.push(cleanupFn);
    }
  }, []);

  // Track viewport changes with error handling
  useEffect(() => {
    const updateViewport = () => {
      try {
        setViewportSize({
          width: window.innerWidth || 0,
          height: window.innerHeight || 0
        });
      } catch (err) {
        console.warn('Viewport update failed:', err);
        setError('Viewport tracking failed');
      }
    };

    updateViewport();
    window.addEventListener('resize', updateViewport);
    addCleanup(() => window.removeEventListener('resize', updateViewport));
    
    return () => {
      try {
        window.removeEventListener('resize', updateViewport);
      } catch (err) {
        console.warn('Cleanup warning:', err);
      }
    };
  }, [addCleanup]);

  // Enhanced full view toggle with error handling
  const toggleFullView = useCallback(async () => {
    if (isTransitioning) return;

    try {
      setIsTransitioning(true);
      setError(null);

      if (!isFullView) {
        // Enter full view
        if (fullViewRef.current?.requestFullscreen) {
          await fullViewRef.current.requestFullscreen();
        } else if (fullViewRef.current?.webkitRequestFullscreen) {
          await fullViewRef.current.webkitRequestFullscreen();
        } else if (fullViewRef.current?.msRequestFullscreen) {
          await fullViewRef.current.msRequestFullscreen();
        }
      } else {
        // Exit full view
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
          await document.webkitExitFullscreen();
        } else if (document.msExitFullscreen) {
          await document.msExitFullscreen();
        }
      }

      setIsFullView(!isFullView);
    } catch (err) {
      console.error('Full view toggle failed:', err);
      setError(`Full view ${isFullView ? 'exit' : 'entry'} failed: ${err.message}`);
    } finally {
      setIsTransitioning(false);
    }
  }, [isFullView, isTransitioning]);

  // Listen for fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      try {
        const isCurrentlyFullscreen = !!(
          document.fullscreenElement ||
          document.webkitFullscreenElement ||
          document.msFullscreenElement
        );
        setIsFullView(isCurrentlyFullscreen);
        setIsTransitioning(false);
      } catch (err) {
        console.warn('Fullscreen change detection failed:', err);
        setError('Fullscreen detection failed');
      }
    };

    const events = ['fullscreenchange', 'webkitfullscreenchange', 'msfullscreenchange'];
    events.forEach(event => {
      document.addEventListener(event, handleFullscreenChange);
      addCleanup(() => document.removeEventListener(event, handleFullscreenChange));
    });

    return () => {
      events.forEach(event => {
        try {
          document.removeEventListener(event, handleFullscreenChange);
        } catch (err) {
          console.warn('Event cleanup warning:', err);
        }
      });
    };
  }, [addCleanup]);

  // Master cleanup effect
  useEffect(() => {
    return () => {
      cleanupRef.current.forEach(cleanup => {
        try {
          cleanup();
        } catch (err) {
          console.warn('Cleanup function failed:', err);
        }
      });
      cleanupRef.current = [];
    };
  }, []);

  // Reset error after timeout
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 5000);
      addCleanup(() => clearTimeout(timer));
      return () => clearTimeout(timer);
    }
  }, [error, addCleanup]);

  return {
    isFullView,
    viewportSize,
    error,
    isTransitioning,
    fullViewRef,
    toggleFullView,
    clearError: () => setError(null)
  };
};

export default useFullViewController;
