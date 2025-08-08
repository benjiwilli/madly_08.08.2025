# mad lab

A comprehensive deal management and financial modeling platform for private equity and M&A professionals. Built with modern React technologies and Supabase backend.

## 🚀 MVP Status: Ready for Production

This platform is now at MVP status with all core features implemented and ready for deployment.

### ✅ Recent Improvements (January 2025)
- **Security**: Fixed all dependency vulnerabilities
- **Performance**: Implemented code splitting for faster loading
- **Monitoring**: Added error tracking and analytics support
- **Documentation**: Comprehensive user guide and deployment scripts
- **Testing**: Complete test setup and utilities

## 🚀 Features

### Core Platform Features
- **Deal Management** - Complete deal lifecycle management with status tracking
- **Financial Modeling** - Advanced valuation workbench with sensitivity analysis
- **Deal Intake Wizard** - Guided process for new deal creation with file upload
- **Integration Tracking** - Post-acquisition milestone tracking and management
- **Reporting & Analytics** - Comprehensive dashboard with portfolio insights
- **Audit Trail** - Complete version control and change tracking
- **Role-Based Access** - Multi-level user permissions and security

### 🤖 AI-Powered Features
- **Smart Deal Analysis** - AI-driven insights for deal evaluation and risk assessment
- **Financial Pattern Recognition** - Automated detection of trends and anomalies
- **Workflow Optimization** - AI recommendations for process improvement
- **Contextual Assistance** - Intelligent help system that understands your current context
- **Predictive Analytics** - Advanced forecasting and trend analysis

### Technical Features
- **React 18** - React version with improved rendering and concurrent features
- **Vite** - Lightning-fast build tool and development server
- **Supabase** - Backend-as-a-Service with PostgreSQL, Auth, and Storage
- **OpenRouter AI** - Advanced AI capabilities with multiple model support
- **TailwindCSS** - Utility-first CSS framework with extensive customization
- **React Router v6** - Declarative routing for React applications
- **Data Visualization** - Integrated D3.js and Recharts for powerful data visualization
- **Form Management** - React Hook Form for efficient form handling
- **Animation** - Framer Motion for smooth UI animations
- **File Upload** - Drag-and-drop file handling with Supabase Storage

## 📋 Prerequisites

- Node.js (v18.x or higher)
- npm or yarn
- OpenRouter API key (free tier available at https://openrouter.ai/keys)
- Supabase account (free tier available, optional for full features)

## 🛠️ Installation

### Quick Start (5 minutes)
```bash
# Clone the repository
git clone <your-repo-url>
cd madlab

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Update .env (or create one) with:
# VITE_DEMO_MODE=true, VITE_USE_MOCKS=1 for mock data in dev
# Optional: VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, VITE_OPENROUTER_API_KEY

# Start development server (Vite on port 3001)
npm run dev
```

### Manual Setup
1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment:
   ```bash
   cp .env.example .env
   # Edit .env with the keys you need; see Quick Start
   ```

3. (Optional) Set up Supabase database:
   ```bash
   npx supabase db push
   ```

4. Start development server:
   ```bash
   npm start
   ```

### 🤖 AI Setup
1. Get your free OpenRouter API key:
   - Visit [OpenRouter.ai/keys](https://openrouter.ai/keys)
   - Sign up for a free account
   - Generate an API key

2. Add to your `.env` file:
   ```env
   VITE_OPENROUTER_API_KEY=your-openrouter-api-key-here
   VITE_OPENROUTER_DEFAULT_MODEL=openrouter/horizon-beta
   ```

3. Available AI models:
   - **Horizon Beta** (default) - Latest OpenRouter model, excellent performance
   - **Claude 3.5 Sonnet** - Best for complex analysis
   - **GPT-4** - Excellent for creative tasks
   - **Llama 3.1** - Fast and cost-effective
   - **Gemini Pro** - Good for technical content

## 📁 Project Structure

```
madlab/
├── public/                    # Static assets
├── src/
│   ├── components/           # Reusable UI components
│   │   ├── ui/              # Base UI components
│   │   └── auth/            # Authentication components
│   ├── pages/               # Page components
│   │   ├── dashboard/       # Main dashboard
│   │   ├── deal-intake-wizard/ # Deal creation wizard
│   │   ├── deal-valuation-workbench/ # Financial modeling
│   │   ├── financial-model-builder/ # Spreadsheet interface
│   │   └── ...              # Other feature pages
│   ├── contexts/            # React contexts (Auth, etc.)
│   ├── hooks/               # Custom React hooks
│   ├── utils/               # Utility functions and services
│   ├── styles/              # Global styles
│   ├── App.jsx              # Main application component
│   ├── Routes.jsx           # Application routes
│   └── index.jsx            # Application entry point
├── supabase/                # Database migrations and config
├── scripts/                 # Setup and deployment scripts
├── .env.example             # Environment template
├── MVP_SETUP.md             # MVP setup guide
├── DEPLOYMENT.md            # Production deployment guide
├── index.html               # HTML template
├── package.json             # Project dependencies
└── tailwind.config.js       # Tailwind CSS configuration
```

## 🧩 Core Features

### Deal Management
- Create and manage deals through the intuitive intake wizard
- Track deal status from prospecting to closing
- Upload and manage deal-related documents
- Assign team members and track responsibilities

### Financial Modeling
- Build sophisticated financial models with the spreadsheet interface
- Perform sensitivity analysis and scenario planning
- Generate valuation reports with multiple methodologies
- Export models to Excel/PDF formats

### Integration Tracking
- Plan and track post-acquisition integration milestones
- Assign tasks and monitor progress
- Generate integration status reports
- Collaborate with team members in real-time

### Analytics & Reporting
- Real-time dashboard with key performance indicators
- Portfolio-level analytics and insights
- Custom report generation
- Data visualization with charts and graphs

## 🚀 Deployment

### Quick Deployment
```bash
# Automated deployment (recommended)
./scripts/deploy-production.sh

# Manual deployment to Vercel
npm install -g vercel
vercel --prod

# Manual deployment to Netlify
npm run build
# Drag dist/ folder to Netlify
```

For detailed deployment instructions, see [DEPLOYMENT.md](./DEPLOYMENT.md)

## 🎨 Styling

This project uses Tailwind CSS for styling. The configuration includes:

- Forms plugin for form styling
- Typography plugin for text styling
- Aspect ratio plugin for responsive elements
- Container queries for component-specific responsive design
- Fluid typography for responsive text
- Animation utilities

## 📱 Responsive Design

The app is built with responsive design using Tailwind CSS breakpoints.


## 📦 Deployment

Build the application for production:

```bash
npm run build
```

## 📚 Documentation

- [MVP Setup Guide](./MVP_SETUP.md) - Complete setup instructions
- [Deployment Guide](./DEPLOYMENT.md) - Production deployment options
- [User Guide](./docs/USER_GUIDE.md) - Comprehensive end-user documentation
- [API Documentation](./docs/API.md) - Backend API reference (coming soon)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit your changes: `git commit -am 'Add new feature'`
4. Push to the branch: `git push origin feature/new-feature`
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with React 18 and Vite
- Backend powered by Supabase
- Styled with Tailwind CSS
- Icons by Lucide React

Built with ❤️ for the private equity community
