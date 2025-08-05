import React from 'react';
import PropTypes from 'prop-types';
import { cn } from '../../utils/cn';

/**
 * PageScaffold
 * Standard wrapper for non-embedded pages, enforcing page background, container gutters,
 * and vertical rhythm via .rhythm-section utility.
 *
 * Usage:
 * <PageScaffold header={<Header />} className="space-y-6">...</PageScaffold>
 */
export default function PageScaffold({ header, children, className }) {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {header ? header : null}
      <div className={cn("p-6 rhythm-section", className)}>
        {children}
      </div>
    </div>
  );
}

PageScaffold.propTypes = {
  header: PropTypes.node,
  children: PropTypes.node,
  className: PropTypes.string,
};
