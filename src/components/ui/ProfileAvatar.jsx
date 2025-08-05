import React from 'react';
import AppImage from '../AppImage';
import { cn } from '../../utils/cn';

/**
 * ProfileAvatar component for displaying user avatars
 * @param {Object} props
 * @param {Object} props.user - User object with profile data
 * @param {string} props.size - Avatar size ('sm', 'md', 'lg', 'xl')
 * @param {boolean} props.showStatus - Whether to show online status indicator
 * @param {boolean} props.online - Online status (if showStatus is true)
 * @param {string} props.className - Additional CSS classes
 * @param {Function} props.onClick - Click handler
 */
const ProfileAvatar = ({
  user,
  size = 'md',
  showStatus = false,
  online = false,
  className,
  onClick,
  ...props
}) => {
  const {
    firstName = '',
    lastName = '',
    profilePicture = '/assets/images/no_image.png',
    email = ''
  } = user || {};

  const fullName = `${firstName} ${lastName}`.trim();
  const initials = fullName 
    ? fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : email ? email[0].toUpperCase() : '?';

  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-16 h-16 text-lg',
    '2xl': 'w-20 h-20 text-xl',
    '3xl': 'w-24 h-24 text-2xl'
  };

  const statusSizeClasses = {
    sm: 'w-2 h-2',
    md: 'w-2.5 h-2.5',
    lg: 'w-3 h-3',
    xl: 'w-3.5 h-3.5',
    '2xl': 'w-4 h-4',
    '3xl': 'w-5 h-5'
  };

  const hasImage = profilePicture && profilePicture !== '/assets/images/no_image.png';

  return (
    <div 
      className={cn(
        "relative inline-block",
        onClick && "cursor-pointer",
        className
      )}
      onClick={onClick}
      {...props}
    >
      {hasImage ? (
        <AppImage
          src={profilePicture}
          alt={fullName || 'Profile'}
          className={cn(
            "rounded-full border border-border object-cover",
            sizeClasses[size]
          )}
        />
      ) : (
        <div
          className={cn(
            "rounded-full border border-border bg-primary/10 text-primary font-medium flex items-center justify-center",
            sizeClasses[size]
          )}
        >
          {initials}
        </div>
      )}
      
      {showStatus && (
        <div
          className={cn(
            "absolute bottom-0 right-0 rounded-full border-2 border-background",
            statusSizeClasses[size],
            online ? "bg-green-500" : "bg-gray-400"
          )}
        />
      )}
    </div>
  );
};

export default ProfileAvatar; 