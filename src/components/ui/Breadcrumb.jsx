import React from 'react';
import Icon from '../AppIcon';

const Breadcrumb = ({ items = [] }) => {
  const defaultItems = [
    { label: 'Dashboard', path: '/', icon: 'Home' },
    { label: 'Deal Analysis', path: '/deal-analysis' },
    { label: 'Current Deal', path: '/deal-valuation-workbench', active: true }
  ];

  const breadcrumbItems = items?.length > 0 ? items : defaultItems;

  const handleNavigation = (path) => {
    if (path && !breadcrumbItems?.find(item => item?.path === path)?.active) {
      window.location.href = path;
    }
  };

  return (
    <nav className="flex items-center space-x-2 text-sm text-muted-foreground py-3" aria-label="Breadcrumb">
      {breadcrumbItems?.map((item, index) => (
        <div key={index} className="flex items-center space-x-2">
          {index > 0 && (
            <Icon name="ChevronRight" size={14} className="text-muted-foreground" />
          )}
          
          <div className="flex items-center space-x-1">
            {item?.icon && index === 0 && (
              <Icon name={item?.icon} size={14} className="text-muted-foreground" />
            )}
            
            {item?.active ? (
              <span className="text-foreground font-medium" aria-current="page">
                {item?.label}
              </span>
            ) : (
              <button
                onClick={() => handleNavigation(item?.path)}
                className="hover:text-foreground transition-smooth cursor-pointer"
                disabled={!item?.path}
              >
                {item?.label}
              </button>
            )}
          </div>
        </div>
      ))}
    </nav>
  );
};

export default Breadcrumb;