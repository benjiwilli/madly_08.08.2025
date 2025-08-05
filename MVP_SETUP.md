# CPP DealLab - MVP Setup Guide

## Overview
CPP DealLab is a comprehensive deal management and financial modeling platform for private equity and M&A professionals. This guide will help you set up the MVP version.

## Prerequisites
- Node.js 18+ 
- npm or yarn
- Supabase account
- Git

## Quick Start (5 minutes)

### 1. Environment Setup
```bash
# Clone the repository
git clone <your-repo-url>
cd cpp-deallab

# Install dependencies
npm install

# Copy environment template
cp .env.example .env
```

### 2. Supabase Setup
1. Create a new Supabase project at https://supabase.com
2. Get your project URL and anon key from Settings > API
3. Update `.env` file with your Supabase credentials:
   ```
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

### 3. Database Setup
```bash
# Run the database migration
npx supabase db push
```

### 4. Start Development
```bash
npm start
```

## MVP Features

### ✅ Core Functionality
- **Authentication**: Complete user registration/login with role-based access
- **Deal Management**: Create, view, and manage deals with full CRUD operations
- **Dashboard**: Real-time deal statistics and portfolio overview
- **Deal Intake Wizard**: Guided process for new deal creation with file upload
- **Valuation Workbench**: Financial modeling with sensitivity analysis
- **Financial Model Builder**: Spreadsheet-like interface for custom models
- **Integration Tracking**: Milestone tracking for post-acquisition integration
- **Reporting**: Analytics and reporting dashboard
- **Audit Trail**: Complete version control and change tracking

### 🔧 Technical Stack
- **Frontend**: React 18 + Vite + Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Auth + Storage)
- **State Management**: React Context + Custom Hooks
- **UI Components**: Custom component library with Radix UI primitives
- **Data Visualization**: D3.js + Recharts
- **Forms**: React Hook Form
- **File Handling**: React Dropzone + Supabase Storage

## User Roles & Permissions

### Admin
- Full system access
- User management
- System configuration

### Partner
- Create and manage all deals
- Access to all deal data
- Team management

### VP/Director
- Manage assigned deals
- Review and approve valuations
- Access to portfolio analytics

### Analyst
- Create and edit deals
- Build financial models
- Generate reports

### Integration Lead
- Manage integration plans
- Track milestones
- Update progress

## Database Schema

### Core Tables
- `user_profiles`: User information and roles
- `deals`: Deal metadata and status
- `financial_data`: Historical financial data
- `valuations`: Valuation models and assumptions
- `scenarios`: Sensitivity analysis scenarios
- `integration_plans`: Post-acquisition integration plans
- `integration_tasks`: Individual integration tasks
- `documents`: File storage and management
- `audit_logs`: Change tracking and version control

## API Endpoints

### Authentication
- `POST /auth/signup` - User registration
- `POST /auth/signin` - User login
- `POST /auth/signout` - User logout

### Deals
- `GET /deals` - List all deals
- `POST /deals` - Create new deal
- `GET /deals/:id` - Get deal details
- `PUT /deals/:id` - Update deal
- `DELETE /deals/:id` - Delete deal

### Financial Data
- `GET /deals/:id/financial-data` - Get financial data
- `POST /deals/:id/financial-data` - Add financial data
- `PUT /financial-data/:id` - Update financial data

### Valuations
- `GET /deals/:id/valuations` - Get valuations
- `POST /deals/:id/valuations` - Create valuation
- `PUT /valuations/:id` - Update valuation

## Development Workflow

### Adding New Features
1. Create feature branch: `git checkout -b feature/new-feature`
2. Implement feature with tests
3. Update documentation
4. Create pull request
5. Code review and merge

### Database Changes
1. Create new migration: `npx supabase migration new migration-name`
2. Add SQL changes to migration file
3. Test locally: `npx supabase db reset`
4. Deploy: `npx supabase db push`

## Deployment

### Production Build
```bash
npm run build
```

### Environment Variables for Production
- Set `VITE_APP_ENV=production`
- Configure production Supabase project
- Set up monitoring and analytics

## Troubleshooting

### Common Issues

**Build Errors**
- Ensure all dependencies are installed: `npm install`
- Check for missing environment variables
- Verify import paths are correct

**Database Connection Issues**
- Verify Supabase credentials in `.env`
- Check network connectivity
- Ensure database is accessible

**Authentication Issues**
- Clear browser cache and cookies
- Verify Supabase Auth is enabled
- Check user permissions in database

## Support

For technical support or feature requests:
- Create an issue in the repository
- Contact the development team
- Check the documentation

## Roadmap

### Phase 2 (Post-MVP)
- Advanced analytics and reporting
- Real-time collaboration features
- Mobile application
- API integrations with external systems
- Advanced financial modeling tools
- Automated deal pipeline management

### Phase 3 (Enterprise)
- Multi-tenant architecture
- Advanced security features
- Custom workflows and automation
- Advanced data visualization
- Machine learning insights
- Enterprise integrations