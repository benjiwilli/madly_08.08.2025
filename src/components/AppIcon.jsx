import React from 'react';
import * as LucideIcons from '../lib/iconsSafe';
import { HelpCircle, Workflow as Pipeline } from '../lib/iconsSafe';

function Icon({
    name,
    size = 24,
    color = "currentColor",
    className = "",
    strokeWidth = 2,
    ...props
}) {
    // Provide fallback for legacy/non-existent names (e.g., "Pipeline")
    const normalizedName = name === 'Pipeline' ? 'Pipeline' : name;
    const IconComponent = LucideIcons?.[normalizedName];

    if (!IconComponent) {
        return <HelpCircle size={size} color="gray" strokeWidth={strokeWidth} className={className} {...props} />;
    }

    return <IconComponent
        size={size}
        color={color}
        strokeWidth={strokeWidth}
        className={className}
        {...props}
    />;
}
export default Icon;
