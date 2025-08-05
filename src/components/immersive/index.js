// Phase 5: Immersive Experience Components - Lazy Loaded for Performance
import { lazy } from 'react';

// Lazy load heavy 3D and immersive components to reduce initial bundle size
export const ThreeDealPipeline = lazy(() => import('./ThreeDealPipeline'));
export const VRMeetingRoom = lazy(() => import('./VRMeetingRoom'));
export const ImmersiveAnalytics = lazy(() => import('./ImmersiveAnalytics'));
export const ContextualAIAssistant = lazy(() => import('./ContextualAIAssistant'));

// Feature availability checks
export const isWebXRSupported = () => {
  return typeof navigator !== 'undefined' && 'xr' in navigator;
};

export const is3DSupported = () => {
  try {
    const canvas = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && canvas.getContext('webgl'));
  } catch (e) {
    return false;
  }
};

export const isVoiceSupported = () => {
  return typeof window !== 'undefined' && 'webkitSpeechRecognition' in window;
};

// Immersive features configuration
export const IMMERSIVE_CONFIG = {
  features: {
    threeDVisualization: import.meta.env.VITE_ENABLE_3D_VISUALIZATION === 'true',
    vrSupport: import.meta.env.VITE_ENABLE_VR_FEATURES === 'true',
    contextualAI: import.meta.env.VITE_ENABLE_AI_FEATURES === 'true',
    immersiveAnalytics: import.meta.env.VITE_ENABLE_ANALYTICS === 'true'
  },
  fallbacks: {
    no3D: 'Standard 2D charts will be used instead of 3D visualization',
    noVR: 'Desktop mode will be used instead of VR experience',
    noVoice: 'Text input will be used instead of voice commands',
    noWebGL: 'Canvas-based rendering will be used as fallback'
  }
};
