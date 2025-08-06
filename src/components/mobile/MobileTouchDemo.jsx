// Enhanced Mobile Touch & Gesture Support for CPP DealLab
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import Button from '../ui/Button';
import { Badge } from '../ui/Badge';
import { 
  TouchpadIcon as Touch3, 
  RotateCcw, 
  ZoomIn, 
  ZoomOut, 
  Hand,
  Navigation,
  Maximize2,
  Minimize2
} from 'lucide-react';

// Touch Gesture Recognition Hook
export const useTouchGestures = (element, options = {}) => {
  const [gesture, setGesture] = useState(null);
  const [isActive, setIsActive] = useState(false);
  const touchData = useRef({
    startTouches: [],
    currentTouches: [],
    startTime: 0,
    startDistance: 0,
    startAngle: 0
  });

  const {
    onTap = () => {},
    onDoubleTap = () => {},
    onLongPress = () => {},
    onSwipe = () => {},
    onPinch = () => {},
    onRotate = () => {},
    onPan = () => {},
    longPressDelay = 500,
    swipeThreshold = 50,
    pinchThreshold = 10
  } = options;

  const getDistance = (touch1, touch2) => {
    return Math.sqrt(
      Math.pow(touch2.clientX - touch1.clientX, 2) +
      Math.pow(touch2.clientY - touch1.clientY, 2)
    );
  };

  const getAngle = (touch1, touch2) => {
    return Math.atan2(
      touch2.clientY - touch1.clientY,
      touch2.clientX - touch1.clientX
    ) * 180 / Math.PI;
  };

  const getCenter = (touches) => {
    const x = touches.reduce((sum, touch) => sum + touch.clientX, 0) / touches.length;
    const y = touches.reduce((sum, touch) => sum + touch.clientY, 0) / touches.length;
    return { x, y };
  };

  const handleTouchStart = useCallback((e) => {
    const touches = Array.from(e.touches);
    touchData.current.startTouches = touches;
    touchData.current.currentTouches = touches;
    touchData.current.startTime = Date.now();
    
    if (touches.length === 2) {
      touchData.current.startDistance = getDistance(touches[0], touches[1]);
      touchData.current.startAngle = getAngle(touches[0], touches[1]);
    }
    
    setIsActive(true);
    setGesture('start');

    // Long press detection
    setTimeout(() => {
      if (isActive && touches.length === 1) {
        const currentDistance = getDistance(
          touchData.current.startTouches[0],
          touchData.current.currentTouches[0]
        );
        if (currentDistance < 10) {
          onLongPress(e);
          setGesture('longpress');
        }
      }
    }, longPressDelay);
  }, [isActive, onLongPress, longPressDelay]);

  const handleTouchMove = useCallback((e) => {
    if (!isActive) return;
    
    const touches = Array.from(e.touches);
    touchData.current.currentTouches = touches;

    if (touches.length === 1) {
      // Pan gesture
      const startTouch = touchData.current.startTouches[0];
      const currentTouch = touches[0];
      const deltaX = currentTouch.clientX - startTouch.clientX;
      const deltaY = currentTouch.clientY - startTouch.clientY;
      
      onPan({ deltaX, deltaY, touch: currentTouch });
      setGesture('pan');
    } else if (touches.length === 2) {
      // Pinch and rotate gestures
      const currentDistance = getDistance(touches[0], touches[1]);
      const currentAngle = getAngle(touches[0], touches[1]);
      
      const scale = currentDistance / touchData.current.startDistance;
      const rotation = currentAngle - touchData.current.startAngle;
      
      if (Math.abs(scale - 1) > pinchThreshold / 100) {
        onPinch({ scale, center: getCenter(touches) });
        setGesture('pinch');
      }
      
      if (Math.abs(rotation) > 5) {
        onRotate({ rotation, center: getCenter(touches) });
        setGesture('rotate');
      }
    }
  }, [isActive, onPan, onPinch, onRotate, pinchThreshold]);

  const handleTouchEnd = useCallback((e) => {
    if (!isActive) return;
    
    const endTime = Date.now();
    const duration = endTime - touchData.current.startTime;
    const startTouch = touchData.current.startTouches[0];
    const endTouch = touchData.current.currentTouches[0];
    
    if (startTouch && endTouch) {
      const deltaX = endTouch.clientX - startTouch.clientX;
      const deltaY = endTouch.clientY - startTouch.clientY;
      const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
      
      if (distance < 10 && duration < 300) {
        // Tap gesture
        onTap(e);
        setGesture('tap');
        
        // Double tap detection
        if (gesture === 'tap') {
          onDoubleTap(e);
          setGesture('doubletap');
        }
      } else if (distance > swipeThreshold) {
        // Swipe gesture
        const direction = Math.abs(deltaX) > Math.abs(deltaY) 
          ? (deltaX > 0 ? 'right' : 'left')
          : (deltaY > 0 ? 'down' : 'up');
        
        onSwipe({ direction, distance, deltaX, deltaY });
        setGesture('swipe');
      }
    }
    
    setIsActive(false);
    setTimeout(() => setGesture(null), 100);
  }, [isActive, gesture, onTap, onDoubleTap, onSwipe, swipeThreshold]);

  useEffect(() => {
    const el = element?.current;
    if (!el) return;

    el.addEventListener('touchstart', handleTouchStart, { passive: false });
    el.addEventListener('touchmove', handleTouchMove, { passive: false });
    el.addEventListener('touchend', handleTouchEnd, { passive: false });

    return () => {
      el.removeEventListener('touchstart', handleTouchStart);
      el.removeEventListener('touchmove', handleTouchMove);
      el.removeEventListener('touchend', handleTouchEnd);
    };
  }, [element, handleTouchStart, handleTouchMove, handleTouchEnd]);

  return { gesture, isActive };
};

// Mobile-Optimized Chart Container
export const MobileChartContainer = ({ children, onGestureChange }) => {
  const containerRef = useRef(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);

  const { gesture } = useTouchGestures(containerRef, {
    onPinch: ({ scale }) => {
      const newZoom = Math.max(0.5, Math.min(3, zoomLevel * scale));
      setZoomLevel(newZoom);
      onGestureChange?.({ type: 'zoom', value: newZoom });
    },
    onPan: ({ deltaX, deltaY }) => {
      setPosition(prev => ({
        x: prev.x + deltaX * 0.5,
        y: prev.y + deltaY * 0.5
      }));
    },
    onDoubleTap: () => {
      setZoomLevel(zoomLevel > 1 ? 1 : 2);
      setPosition({ x: 0, y: 0 });
    },
    onSwipe: ({ direction }) => {
      if (direction === 'up' && !isFullscreen) {
        setIsFullscreen(true);
      } else if (direction === 'down' && isFullscreen) {
        setIsFullscreen(false);
      }
    }
  });

  const resetView = () => {
    setZoomLevel(1);
    setPosition({ x: 0, y: 0 });
  };

  return (
    <div className={`relative ${isFullscreen ? 'fixed inset-0 z-50 bg-white' : ''}`}>
      {/* Gesture Controls */}
      <div className="absolute top-2 right-2 z-10 flex flex-col space-y-2">
        <Button
          size="sm"
          variant="outline"
          onClick={() => setZoomLevel(prev => Math.min(3, prev * 1.2))}
          className="p-2"
        >
          <ZoomIn className="w-4 h-4" />
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => setZoomLevel(prev => Math.max(0.5, prev * 0.8))}
          className="p-2"
        >
          <ZoomOut className="w-4 h-4" />
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={resetView}
          className="p-2"
        >
          <RotateCcw className="w-4 h-4" />
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => setIsFullscreen(!isFullscreen)}
          className="p-2"
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </Button>
      </div>

      {/* Gesture Indicator */}
      {gesture && (
        <div className="absolute top-2 left-2 z-10">
          <Badge variant="secondary" className="animate-pulse">
            {gesture}
          </Badge>
        </div>
      )}

      {/* Zoom Level Indicator */}
      <div className="absolute bottom-2 left-2 z-10">
        <Badge variant="outline">
          {Math.round(zoomLevel * 100)}%
        </Badge>
      </div>

      {/* Chart Container */}
      <div
        ref={containerRef}
        className="w-full h-full overflow-hidden touch-none"
        style={{
          transform: `scale(${zoomLevel}) translate(${position.x}px, ${position.y}px)`,
          transformOrigin: 'center center',
          transition: gesture ? 'none' : 'transform 0.2s ease-out'
        }}
      >
        {children}
      </div>
    </div>
  );
};

// Touch-Optimized Deal Card
export const TouchDealCard = ({ deal, onAction }) => {
  const cardRef = useRef(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [swipeProgress, setSwipeProgress] = useState(0);

  const { gesture } = useTouchGestures(cardRef, {
    onTap: () => {
      setIsExpanded(!isExpanded);
    },
    onSwipe: ({ direction, distance }) => {
      if (direction === 'right' && distance > 100) {
        onAction?.('approve', deal);
      } else if (direction === 'left' && distance > 100) {
        onAction?.('reject', deal);
      }
    },
    onPan: ({ deltaX }) => {
      const progress = Math.abs(deltaX) / 200;
      setSwipeProgress(Math.min(1, progress));
    }
  });

  useEffect(() => {
    if (!gesture) {
      setSwipeProgress(0);
    }
  }, [gesture]);

  return (
    <div
      ref={cardRef}
      className={`
        relative bg-white rounded-lg shadow-md border transition-all duration-200 touch-manipulation
        ${isExpanded ? 'transform scale-105 shadow-lg' : ''}
        ${swipeProgress > 0.3 ? 'transform scale-95' : ''}
      `}
      style={{
        opacity: swipeProgress > 0.5 ? 0.8 : 1
      }}
    >
      {/* Swipe Action Indicators */}
      {swipeProgress > 0.2 && (
        <>
          <div 
            className="absolute left-0 top-0 h-full bg-green-100 flex items-center justify-center"
            style={{ width: `${swipeProgress * 100}%` }}
          >
            <span className="text-success font-medium">Approve</span>
          </div>
          <div 
            className="absolute right-0 top-0 h-full bg-red-100 flex items-center justify-center"
            style={{ width: `${swipeProgress * 100}%` }}
          >
            <span className="text-destructive font-medium">Reject</span>
          </div>
        </>
      )}

      <div className="p-4 relative z-10">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold">{deal.name}</h3>
          <Badge variant={deal.status === 'active' ? 'default' : 'secondary'}>
            {deal.status}
          </Badge>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-600">Value:</span>
            <span className="font-medium">${deal.value?.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Stage:</span>
            <span className="font-medium">{deal.stage}</span>
          </div>
        </div>

        {isExpanded && (
          <div className="mt-4 pt-4 border-t space-y-3 animate-in slide-in-from-top duration-200">
            <div className="grid grid-cols-2 gap-4">
              <Button 
                size="sm" 
                className="touch-manipulation min-h-[44px]"
                onClick={() => onAction?.('edit', deal)}
              >
                Edit
              </Button>
              <Button 
                size="sm" 
                variant="outline"
                className="touch-manipulation min-h-[44px]"
                onClick={() => onAction?.('view', deal)}
              >
                View Details
              </Button>
            </div>
            
            <div className="text-sm text-gray-600">
              <p><strong>Description:</strong> {deal.description}</p>
              <p><strong>Owner:</strong> {deal.owner}</p>
              <p><strong>Last Updated:</strong> {deal.lastUpdated}</p>
            </div>
          </div>
        )}
      </div>

      {/* Touch Gesture Hint */}
      <div className="absolute bottom-2 right-2 text-xs text-gray-400">
        Tap to expand • Swipe for actions
      </div>
    </div>
  );
};

// Mobile Touch & Gesture Controls Demo
const MobileTouchDemo = () => {
  const [activeGesture, setActiveGesture] = useState(null);
  const [gestureLog, setGestureLog] = useState([]);
  const demoRef = useRef(null);

  const { gesture, isActive } = useTouchGestures(demoRef, {
    onTap: () => logGesture('Single Tap'),
    onDoubleTap: () => logGesture('Double Tap'),
    onLongPress: () => logGesture('Long Press'),
    onSwipe: ({ direction, distance }) => logGesture(`Swipe ${direction} (${Math.round(distance)}px)`),
    onPinch: ({ scale }) => logGesture(`Pinch ${scale > 1 ? 'Out' : 'In'} (${scale.toFixed(2)}x)`),
    onRotate: ({ rotation }) => logGesture(`Rotate ${rotation > 0 ? 'CW' : 'CCW'} (${Math.round(rotation)}°)`),
    onPan: ({ deltaX, deltaY }) => logGesture(`Pan (${Math.round(deltaX)}, ${Math.round(deltaY)})`)
  });

  const logGesture = (gestureType) => {
    setActiveGesture(gestureType);
    setGestureLog(prev => [
      { type: gestureType, timestamp: new Date().toLocaleTimeString() },
      ...prev.slice(0, 9)
    ]);
  };

  useEffect(() => {
    if (!isActive) {
      setTimeout(() => setActiveGesture(null), 1000);
    }
  }, [isActive]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Mobile Touch & Gestures</h1>
        <p className="text-gray-600">Enhanced touch controls for mobile interactions</p>
      </div>

      {/* Touch Demo Area */}
      <Card>
        <CardHeader>
          <CardTitle>Touch Gesture Demo</CardTitle>
        </CardHeader>
        <CardContent>
          <div
            ref={demoRef}
            className="w-full h-64 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-lg border-2 border-dashed border-blue-300 flex items-center justify-center touch-none select-none"
          >
            <div className="text-center">
              {activeGesture ? (
                <div className="animate-pulse">
                  <Touch3 className="w-12 h-12 text-primary mx-auto mb-2" />
                  <p className="text-lg font-semibold text-blue-700">{activeGesture}</p>
                </div>
              ) : (
                <div>
                  <Hand className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-600">Touch this area to test gestures</p>
                  <p className="text-sm text-gray-500 mt-1">
                    Try tap, double-tap, long press, swipe, pinch, or rotate
                  </p>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Gesture Log */}
      <Card>
        <CardHeader>
          <CardTitle>Gesture Log</CardTitle>
        </CardHeader>
        <CardContent>
          {gestureLog.length > 0 ? (
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {gestureLog.map((entry, index) => (
                <div 
                  key={index}
                  className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm"
                >
                  <span className="font-medium">{entry.type}</span>
                  <span className="text-gray-500">{entry.timestamp}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">
              No gestures detected yet. Try interacting with the demo area above.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Supported Gestures */}
      <Card>
        <CardHeader>
          <CardTitle>Supported Touch Gestures</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <Touch3 className="w-5 h-5 text-primary" />
                <div>
                  <p className="font-medium">Single Tap</p>
                  <p className="text-sm text-gray-600">Quick selection and activation</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <Touch3 className="w-5 h-5 text-success" />
                <div>
                  <p className="font-medium">Double Tap</p>
                  <p className="text-sm text-gray-600">Zoom to fit or reset view</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <Hand className="w-5 h-5 text-orange-600" />
                <div>
                  <p className="font-medium">Long Press</p>
                  <p className="text-sm text-gray-600">Context menu activation</p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <Navigation className="w-5 h-5 text-purple-600" />
                <div>
                  <p className="font-medium">Swipe</p>
                  <p className="text-sm text-gray-600">Navigation and quick actions</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <ZoomIn className="w-5 h-5 text-destructive" />
                <div>
                  <p className="font-medium">Pinch</p>
                  <p className="text-sm text-gray-600">Zoom in/out controls</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <RotateCcw className="w-5 h-5 text-indigo-600" />
                <div>
                  <p className="font-medium">Rotate</p>
                  <p className="text-sm text-gray-600">Chart and view rotation</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Mobile Performance Tips */}
      <Card>
        <CardHeader>
          <CardTitle>Mobile Performance Optimizations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium mb-2">Touch Responsiveness</h4>
              <ul className="space-y-1 text-sm text-gray-600">
                <li>• 44px minimum touch target size</li>
                <li>• Passive event listeners for scrolling</li>
                <li>• Touch-action CSS optimization</li>
                <li>• Hardware acceleration for transforms</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium mb-2">Gesture Recognition</h4>
              <ul className="space-y-1 text-sm text-gray-600">
                <li>• Debounced gesture detection</li>
                <li>• Threshold-based activation</li>
                <li>• Multi-touch gesture support</li>
                <li>• Visual feedback for interactions</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MobileTouchDemo;
