import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';

/**
 * Popover Component - Phase 2 Implementation
 * Provides accessible tooltip-like popover functionality for the "Why?" explanations
 * Supports both trigger-based and controlled state patterns
 */
const Popover = ({ 
  children, 
  content, 
  trigger = 'hover', // 'hover' | 'click'
  placement = 'top', // 'top' | 'bottom' | 'left' | 'right'
  className = '',
  maxWidth = '300px',
  delay = 200,
  // Controlled state props
  isOpen,
  onClose,
  anchorElement
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const triggerRef = useRef(null);
  const popoverRef = useRef(null);
  const timeoutRef = useRef(null);

  // Determine if this is controlled mode (with isOpen prop) or uncontrolled
  const isControlled = isOpen !== undefined;
  
  const calculatePosition = useCallback(() => {
    const targetElement = isControlled ? anchorElement : triggerRef.current;
    if (!targetElement) return;

    const triggerRect = targetElement.getBoundingClientRect();
    const popoverRect = popoverRef.current?.getBoundingClientRect() || { width: 200, height: 100 };
    const viewport = { width: window.innerWidth, height: window.innerHeight };

    let top, left;

    switch (placement) {
      case 'top':
        top = triggerRect.top - popoverRect.height - 8;
        left = triggerRect.left + (triggerRect.width - popoverRect.width) / 2;
        break;
      case 'bottom':
        top = triggerRect.bottom + 8;
        left = triggerRect.left + (triggerRect.width - popoverRect.width) / 2;
        break;
      case 'left':
        top = triggerRect.top + (triggerRect.height - popoverRect.height) / 2;
        left = triggerRect.left - popoverRect.width - 8;
        break;
      case 'right':
        top = triggerRect.top + (triggerRect.height - popoverRect.height) / 2;
        left = triggerRect.right + 8;
        break;
      default:
        top = triggerRect.top - popoverRect.height - 8;
        left = triggerRect.left + (triggerRect.width - popoverRect.width) / 2;
    }

    // Viewport boundary adjustments
    if (left < 8) left = 8;
    if (left + popoverRect.width > viewport.width - 8) {
      left = viewport.width - popoverRect.width - 8;
    }
    if (top < 8) top = triggerRect.bottom + 8;
    if (top + popoverRect.height > viewport.height - 8) {
      top = triggerRect.top - popoverRect.height - 8;
    }

    setPosition({ top, left });
  }, [placement, anchorElement, isControlled]);

  const showPopover = () => {
    if (isControlled) return; // Don't handle in controlled mode
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    
    if (trigger === 'hover') {
      timeoutRef.current = setTimeout(() => {
        setIsVisible(true);
      }, delay);
    } else {
      setIsVisible(true);
    }
  };

  const hidePopover = () => {
    if (isControlled) return; // Don't handle in controlled mode
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    
    if (trigger === 'hover') {
      timeoutRef.current = setTimeout(() => {
        setIsVisible(false);
      }, 100);
    } else {
      setIsVisible(false);
    }
  };

  const handleTriggerClick = (e) => {
    if (isControlled) return; // Don't handle in controlled mode
    
    if (trigger === 'click') {
      e.preventDefault();
      e.stopPropagation();
      setIsVisible(!isVisible);
    }
  };

  useEffect(() => {
    const visible = isControlled ? isOpen : isVisible;
    
    if (visible) {
      calculatePosition();
      window.addEventListener('resize', calculatePosition);
      window.addEventListener('scroll', calculatePosition);
      
      if (trigger === 'click' && !isControlled) {
        const handleClickOutside = (e) => {
          if (!triggerRef.current?.contains(e.target) && !popoverRef.current?.contains(e.target)) {
            setIsVisible(false);
          }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
          document.removeEventListener('mousedown', handleClickOutside);
          window.removeEventListener('resize', calculatePosition);
          window.removeEventListener('scroll', calculatePosition);
        };
      }
      
      // Handle controlled mode close on outside click
      if (isControlled && onClose) {
        const handleClickOutside = (e) => {
          if (anchorElement && !anchorElement.contains(e.target) && !popoverRef.current?.contains(e.target)) {
            onClose();
          }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
          document.removeEventListener('mousedown', handleClickOutside);
          window.removeEventListener('resize', calculatePosition);
          window.removeEventListener('scroll', calculatePosition);
        };
      }
      
      return () => {
        window.removeEventListener('resize', calculatePosition);
        window.removeEventListener('scroll', calculatePosition);
      };
    }
  }, [isVisible, isOpen, isControlled, trigger, calculatePosition, onClose, anchorElement]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const visible = isControlled ? isOpen : isVisible;
  
  const popoverElement = visible ? (
    <div
      ref={popoverRef}
      className={`
        fixed z-[9999] bg-popover border border-border rounded-md shadow-elevated 
        text-popover-foreground text-sm p-3 transition-opacity duration-200
        ${className}
      `}
      style={{
        top: position.top,
        left: position.left,
        maxWidth,
        opacity: visible ? 1 : 0,
      }}
      onMouseEnter={trigger === 'hover' && !isControlled ? showPopover : undefined}
      onMouseLeave={trigger === 'hover' && !isControlled ? hidePopover : undefined}
    >
      {/* Arrow */}
      <div
        className={`
          absolute w-2 h-2 bg-popover border-border transform rotate-45
          ${placement === 'top' ? 'bottom-[-4px] border-b border-r' : ''}
          ${placement === 'bottom' ? 'top-[-4px] border-t border-l' : ''}
          ${placement === 'left' ? 'right-[-4px] border-r border-b' : ''}
          ${placement === 'right' ? 'left-[-4px] border-l border-t' : ''}
        `}
        style={{
          left: placement === 'top' || placement === 'bottom' ? '50%' : undefined,
          top: placement === 'left' || placement === 'right' ? '50%' : undefined,
          transform: placement === 'top' || placement === 'bottom' ? 'translateX(-50%) rotate(45deg)' : 
                    placement === 'left' || placement === 'right' ? 'translateY(-50%) rotate(45deg)' : 'rotate(45deg)',
        }}
      />
      
      {/* Content */}
      <div className="relative z-10">
        {typeof content === 'string' ? (
          <p>{content}</p>
        ) : (
          content
        )}
      </div>
    </div>
  ) : null;

  // In controlled mode, don't render trigger element
  if (isControlled) {
    return typeof document !== 'undefined' ? createPortal(popoverElement, document.body) : null;
  }

  // Uncontrolled mode - render with trigger element
  const triggerProps = {
    ref: triggerRef,
    onMouseEnter: trigger === 'hover' ? showPopover : undefined,
    onMouseLeave: trigger === 'hover' ? hidePopover : undefined,
    onClick: handleTriggerClick,
  };

  return (
    <>
      {children && React.cloneElement(children, triggerProps)}
      {typeof document !== 'undefined' && createPortal(popoverElement, document.body)}
    </>
  );
};

export default Popover;
