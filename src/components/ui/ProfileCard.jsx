import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './Card';
import AppImage from '../AppImage';
import { cn } from '../../utils/cn';
import {
  User as UserIcon,
  Mail,
  Phone,
  MapPin,
  Building,
  ExternalLink,
  Calendar,
  Activity
} from 'lucide-react';

/**
 * ProfileCard component for displaying user profile information
 * @param {Object} props
 * @param {Object} props.user - User object with profile data
 * @param {string} props.variant - Card variant ('default', 'compact', 'detailed')
 * @param {boolean} props.showActions - Whether to show action buttons
 * @param {Function} props.onEdit - Edit callback function
 * @param {Function} props.onView - View callback function
 * @param {string} props.className - Additional CSS classes
 */
const ProfileCard = ({
  user,
  variant = 'default',
  showActions = false,
  onEdit,
  onView,
  className,
  ...props
}) => {
  const {
    firstName = '',
    lastName = '',
    email = '',
    phone = '',
    title = '',
    company = '',
    location = '',
    bio = '',
    website = '',
    linkedin = '',
    profilePicture = '/assets/images/no_image.png',
    lastActive,
    joinDate
  } = user || {};

  const fullName = `${firstName} ${lastName}`.trim();
  const isCompact = variant === 'compact';
  const isDetailed = variant === 'detailed';

  return (
    <Card className={cn("bg-card border border-border", className)} {...props}>
      <CardHeader className={cn(isCompact && "pb-3")}>
        <CardTitle className={cn(
          "flex items-center gap-2",
          isCompact && "text-lg"
        )}>
          <UserIcon className="w-5 h-5" />
          <span>{isCompact ? fullName : 'Profile'}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className={cn(isCompact && "pt-0")}>
        <div className={cn(
          "flex gap-4",
          isCompact && "flex-col items-center text-center"
        )}>
          {/* Profile Picture */}
          <div className={cn(
            "flex-shrink-0",
            isCompact && "mb-2"
          )}>
            <AppImage
              src={profilePicture}
              alt={fullName || 'Profile'}
              className={cn(
                "rounded-full border border-border object-cover",
                isCompact ? "w-16 h-16" : "w-20 h-20"
              )}
            />
          </div>

          {/* Profile Information */}
          <div className={cn(
            "flex-1 min-w-0",
            isCompact && "w-full"
          )}>
            {/* Basic Info */}
            <div className={cn(
              "space-y-1",
              isCompact && "text-center"
            )}>
              <div className={cn(
                "font-semibold text-foreground",
                isCompact ? "text-lg" : "text-xl"
              )}>
                {fullName || 'Unnamed User'}
              </div>
              
              {title && (
                <div className="text-sm text-muted-foreground flex items-center gap-1">
                  <Building className="w-3 h-3" />
                  {title}
                  {company && ` at ${company}`}
                </div>
              )}

              {location && (
                <div className="text-sm text-muted-foreground flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {location}
                </div>
              )}
            </div>

            {/* Contact Information */}
            {isDetailed && (
              <div className="mt-4 space-y-2">
                {email && (
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <a 
                      href={`mailto:${email}`}
                      className="text-primary hover:underline"
                    >
                      {email}
                    </a>
                  </div>
                )}
                
                {phone && (
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <a 
                      href={`tel:${phone}`}
                      className="text-primary hover:underline"
                    >
                      {phone}
                    </a>
                  </div>
                )}

                {website && (
                  <div className="flex items-center gap-2 text-sm">
                    <ExternalLink className="w-4 h-4 text-muted-foreground" />
                    <a 
                      href={website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      {website.replace(/^https?:\/\//, '')}
                    </a>
                  </div>
                )}

                {linkedin && (
                  <div className="flex items-center gap-2 text-sm">
                    <ExternalLink className="w-4 h-4 text-muted-foreground" />
                    <a 
                      href={linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      LinkedIn Profile
                    </a>
                  </div>
                )}
              </div>
            )}

            {/* Bio */}
            {bio && isDetailed && (
              <div className="mt-4">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {bio}
                </p>
              </div>
            )}

            {/* Activity Info */}
            {isDetailed && (lastActive || joinDate) && (
              <div className="mt-4 pt-4 border-t border-border">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  {lastActive && (
                    <div className="flex items-center gap-1">
                      <Activity className="w-3 h-3" />
                      Last active: {new Date(lastActive).toLocaleDateString()}
                    </div>
                  )}
                  {joinDate && (
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      Joined: {new Date(joinDate).toLocaleDateString()}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            {showActions && (
              <div className={cn(
                "mt-4 flex gap-2",
                isCompact && "justify-center"
              )}>
                {onView && (
                  <button
                    onClick={onView}
                    className="px-3 py-1.5 text-xs bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
                  >
                    View Profile
                  </button>
                )}
                {onEdit && (
                  <button
                    onClick={onEdit}
                    className="px-3 py-1.5 text-xs bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/80 transition-colors"
                  >
                    Edit
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProfileCard; 