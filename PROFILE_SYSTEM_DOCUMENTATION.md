# Profile System Documentation

## Overview

The mad lab profile system provides a comprehensive user profile management solution with multiple components for displaying, editing, and managing user information. The system includes profile settings, public profile views, reusable components, and avatar management.

## Components

### 1. Profile Settings Page (`src/pages/settings/profile.jsx`)

**Purpose**: Main profile management interface with tabbed navigation for different aspects of user profile management.

**Features**:
- **Tabbed Interface**: Four main sections (Profile, Security, Preferences, Activity)
- **Profile Picture Management**: Upload and crop profile images
- **Comprehensive Form Fields**: Personal info, contact details, professional links
- **Security Settings**: Two-factor auth, password management, session controls
- **Theme & Preferences**: Appearance customization, privacy settings
- **Activity Tracking**: Recent activity and statistics
- **Real-time Save Status**: Visual feedback for save operations

**Key Sections**:

#### Profile Tab
- Profile picture with upload functionality
- Basic information (name, email, phone, title, company)
- Location and professional links
- Bio and personal description
- Notification preferences
- Quick statistics overview

#### Security Tab
- Two-factor authentication toggle
- Password change interface with visibility toggle
- Session timeout configuration
- Sign-in alerts
- Security history and status indicators
- Danger zone (account deletion, data export)

#### Preferences Tab
- Theme selection (Light/Dark/System)
- Compact mode toggle
- Auto-save preferences
- Privacy settings (profile visibility, activity visibility)
- Notification channel preferences

#### Activity Tab
- Recent activity feed with icons
- Professional statistics
- Activity summary cards

### 2. ProfileCard Component (`src/components/ui/ProfileCard.jsx`)

**Purpose**: Reusable component for displaying user profile information in various contexts.

**Variants**:
- `default`: Standard profile display
- `compact`: Condensed layout for lists/grids
- `detailed`: Full profile with contact info and bio

**Features**:
- Responsive design with different layouts per variant
- Contact information with clickable links
- Professional information display
- Activity and join date information
- Optional action buttons (View, Edit)
- Fallback handling for missing data

**Usage**:
```jsx
<ProfileCard 
  user={userData}
  variant="detailed"
  showActions={true}
  onEdit={() => navigate('/settings/profile')}
  onView={() => navigate(`/profile/${userData.id}`)}
/>
```

### 3. ProfileAvatar Component (`src/components/ui/ProfileAvatar.jsx`)

**Purpose**: Displays user avatars with fallback initials and optional status indicators.

**Features**:
- Multiple size options (sm, md, lg, xl, 2xl, 3xl)
- Automatic initials generation from name
- Online status indicator
- Click handler support
- Fallback to email initial if no name available

**Usage**:
```jsx
<ProfileAvatar 
  user={userData}
  size="lg"
  showStatus={true}
  online={true}
  onClick={() => navigate(`/profile/${userData.id}`)}
/>
```

### 4. Public Profile Page (`src/pages/profile/[id].jsx`)

**Purpose**: Read-only profile view for displaying user profiles publicly.

**Features**:
- Comprehensive profile display
- Professional statistics and achievements
- Recent activity feed
- Contact information with clickable links
- Expertise areas display
- Responsive layout with sticky sidebar
- Edit button for own profile
- Contact button for external communication

## Data Structure

### User Profile Object
```javascript
{
  id: string,
  firstName: string,
  lastName: string,
  email: string,
  phone: string,
  title: string,
  company: string,
  location: string,
  bio: string,
  website: string,
  linkedin: string,
  profilePicture: string,
  joinDate: string,
  lastActive: string,
  timezone: string,
  language: string,
  expertise: string[],
  stats: {
    dealsAnalyzed: number,
    valuationsCompleted: number,
    reportsGenerated: number,
    portfolioCompanies: number,
    yearsExperience: number,
    teamMembers: number
  },
  recentActivity: Array<{
    id: number,
    type: string,
    description: string,
    timestamp: string,
    ip?: string
  }>,
  achievements: Array<{
    id: number,
    title: string,
    description: string,
    date: string
  }>
}
```

## Integration with Auth System

The profile system integrates with the existing authentication context:

```javascript
import { useAuth } from "../../contexts/AuthContext";

const { user, userProfile, updateProfile } = useAuth();
```

### Key Integration Points:
- **User Data**: Profile components use data from `AuthContext`
- **Profile Updates**: Changes are saved through `updateProfile` function
- **Real-time Sync**: Profile changes are reflected across the application
- **Session Management**: Profile data persists across sessions

## Styling and Theming

### Design System Integration
- Uses existing UI components (Card, Button, Checkbox)
- Follows established color scheme and spacing
- Responsive design with Tailwind CSS
- Dark/light theme support
- Consistent with overall application design

### CSS Classes
- Uses utility classes from Tailwind CSS
- Custom CSS variables for theming
- Responsive breakpoints for mobile/desktop
- Consistent spacing and typography

## Security Features

### Profile Security
- **Two-factor Authentication**: Toggle for enhanced security
- **Password Management**: Secure password change interface
- **Session Controls**: Configurable session timeout
- **Privacy Settings**: Control over profile visibility
- **Data Export**: User can export their data
- **Account Deletion**: Secure account removal process

### Data Protection
- **Input Validation**: All form inputs are validated
- **XSS Prevention**: Proper escaping of user content
- **CSRF Protection**: Form submission protection
- **Access Control**: Profile visibility controls

## Performance Considerations

### Optimization Strategies
- **Lazy Loading**: Profile images load on demand
- **Component Memoization**: React.memo for expensive components
- **Debounced Saves**: Save operations are debounced
- **Efficient Re-renders**: Minimal re-renders with proper state management

### Caching
- **Profile Data**: Cached in AuthContext
- **Images**: Browser caching for profile pictures
- **Activity Data**: Cached with appropriate TTL

## Accessibility Features

### WCAG Compliance
- **Keyboard Navigation**: Full keyboard support
- **Screen Reader Support**: Proper ARIA labels
- **Color Contrast**: Meets WCAG contrast requirements
- **Focus Management**: Clear focus indicators
- **Alt Text**: Descriptive alt text for images

### Inclusive Design
- **Multiple Input Methods**: Mouse, keyboard, touch support
- **Clear Labels**: Descriptive form labels
- **Error Messages**: Clear error communication
- **Loading States**: Visual feedback for async operations

## API Integration

### Profile Endpoints (Mock Implementation)
```javascript
// Get user profile
GET /api/profiles/:id

// Update profile
PUT /api/profiles/:id

// Upload profile picture
POST /api/profiles/:id/avatar

// Get activity feed
GET /api/profiles/:id/activity

// Update preferences
PUT /api/profiles/:id/preferences
```

### Error Handling
- **Network Errors**: Graceful fallback with retry options
- **Validation Errors**: Clear error messages for form validation
- **Permission Errors**: Appropriate access denied messages
- **Loading States**: Visual feedback during operations

## Testing Strategy

### Unit Tests
- Component rendering tests
- Form validation tests
- State management tests
- Utility function tests

### Integration Tests
- Profile update flow
- Image upload process
- Navigation between profile sections
- Data persistence tests

### E2E Tests
- Complete profile setup flow
- Profile editing workflow
- Public profile viewing
- Cross-browser compatibility

## Future Enhancements

### Planned Features
- **Profile Verification**: Email/phone verification badges
- **Social Integration**: Import from LinkedIn/other platforms
- **Advanced Privacy**: Granular privacy controls
- **Profile Analytics**: View tracking and insights
- **Custom Fields**: User-defined profile fields
- **Profile Templates**: Pre-built profile layouts

### Technical Improvements
- **Image Optimization**: Automatic image compression
- **Real-time Updates**: WebSocket integration for live updates
- **Offline Support**: PWA capabilities for offline editing
- **Internationalization**: Multi-language support
- **Advanced Search**: Profile search and filtering

## Usage Examples

### Basic Profile Display
```jsx
import ProfileCard from '../components/ui/ProfileCard';

function UserList() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {users.map(user => (
        <ProfileCard 
          key={user.id}
          user={user}
          variant="compact"
          showActions={true}
          onView={() => navigate(`/profile/${user.id}`)}
        />
      ))}
    </div>
  );
}
```

### Profile Avatar in Header
```jsx
import ProfileAvatar from '../components/ui/ProfileAvatar';

function Header() {
  const { user } = useAuth();
  
  return (
    <header className="flex items-center justify-between p-4">
      <div className="flex items-center gap-3">
        <ProfileAvatar 
          user={user}
          size="md"
          showStatus={true}
          online={true}
          onClick={() => navigate('/settings/profile')}
        />
        <span>{user.firstName} {user.lastName}</span>
      </div>
    </header>
  );
}
```

### Profile Settings Integration
```jsx
import { useAuth } from '../contexts/AuthContext';

function ProfileSettings() {
  const { user, userProfile, updateProfile } = useAuth();
  
  const handleSave = async (updates) => {
    const result = await updateProfile(updates);
    if (result.success) {
      // Show success message
    } else {
      // Show error message
    }
  };
  
  return (
    <ProfileSettingsPage 
      user={user}
      profile={userProfile}
      onSave={handleSave}
    />
  );
}
```

## Troubleshooting

### Common Issues

1. **Profile Picture Not Loading**
   - Check image URL validity
   - Verify CORS settings
   - Ensure proper fallback handling

2. **Save Operations Failing**
   - Validate form data
   - Check network connectivity
   - Verify authentication status

3. **Theme Not Persisting**
   - Check localStorage permissions
   - Verify theme context implementation
   - Ensure proper state management

### Debug Tools
- **React DevTools**: Component state inspection
- **Network Tab**: API call monitoring
- **Console Logs**: Error tracking
- **Theme Debugger**: Built-in theme inspection

## Conclusion

The profile system provides a comprehensive, accessible, and performant solution for user profile management in the mad lab application. It follows modern React patterns, integrates seamlessly with the existing codebase, and provides a solid foundation for future enhancements.

The modular component architecture allows for easy reuse across the application, while the comprehensive feature set meets the needs of both basic and advanced users. The system is designed to scale with the application and can be extended with additional features as needed. 