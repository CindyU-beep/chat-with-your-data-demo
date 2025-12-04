# 🏪 Contoso Retail Real-Time Sales Dashboard


A modern, enterprise-grade real-time sales dashboard showcasing AI-powered analytics and Microsoft Fabric integration. Experience the transformation from traditional "next-day" reporting to instant, real-time business intelligence.

![Demo Preview](src/assets/images/contoso-retail.png)

##  Overview

The Contoso Retail Live Sales Demo demonstrates how modern electronics retail can leverage real-time data streaming to enable:

- **Live Sales Streaming**: Real-time POS data visualization instead of waiting for next-day reports
- **Autonomous AI Agents**: Intelligent reordering and customer service based on live data
- **Interactive Analytics**: Natural language queries against live sales data
- **Microsoft Fabric Integration**: Direct connection to Event House and OneLake for enterprise-grade data processing

## ✨ Key Features

### 🔄 Real-Time Sales Stream
- Live POS transaction simulation with authentic electronics retail products
- Configurable streaming speed and data generation
- Visual indicators for new transactions and trends
- Persistent sales history with session continuity

### 🤖 AI-Powered Agents
- **Reordering Agent**: Monitors inventory levels and triggers automatic restocking recommendations
- **Chat Agent**: Natural language interface for querying sales data and generating insights
- **Real-time Response**: Agents react immediately to sales patterns and threshold breaches

### 📊 Live Dashboard
- Real-time metrics: sales volume, revenue, top products, store performance
- Interactive charts powered by Recharts
- Executive-friendly KPI visualization
- Historical trend analysis

### ☁️ Microsoft Fabric Integration
- **Event House**: Direct KQL queries for real-time data streaming
- **OneLake**: Batch CSV export for advanced analytics
- **Dual Mode**: Seamless switching between live Fabric data and local simulation
- **Authentication**: Secure bearer token support

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ and npm
- **Git**
- **Microsoft Fabric** workspace with Event House (required for data)
- **Azure subscription** (for authentication and AI features)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/CindyU-beep/contoso-retail-real-time-s.git
cd contoso-retail-real-time-s
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
```bash
# Copy the example environment file
cp .env.example .env

# Edit .env with your Azure and Fabric credentials
# See Configuration section below for details
```

4. **Start the application**
```bash
# Start both backend and frontend
npm start

# Or start them separately:
npm run server  # Backend (port 3001)
npm run dev     # Frontend (port 5173)
```

5. **Open the application**
Navigate to [http://localhost:5173](http://localhost:5173) in your browser.

### Development Commands

| Command | Description |
|---------|-------------|
| `npm start` | Start both frontend and backend concurrently |
| `npm run dev` | Start Vite development server only |
| `npm run server` | Start backend server only |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run type-check` | Run TypeScript type checking |
| `npm run lint` | Run ESLint |

## ☁️ Deployment Options

### Option 1: Infrastructure as Code with Terraform (Recommended)

Use Terraform to automatically provision all required Azure resources:

- Azure AD Service Principal with authentication
- Azure OpenAI Service for AI features
- Azure Key Vault for secret management
- Auto-generated `.env` configuration file

**📖 See [terraform/README.md](terraform/README.md) for complete Terraform deployment guide**

```bash
# Quick Terraform deployment
cd terraform
terraform init
terraform apply
cd ..
npm start
```

### Option 2: Azure Container Apps Deployment

Deploy this application to Azure Container Apps for production hosting:

**Quick Deploy (Windows)**
```powershell
.\deployment\scripts\deploy-azure.ps1
```

**Quick Deploy (Linux/Mac)**
```bash
chmod +x deployment/scripts/deploy-azure.sh
./deployment/scripts/deploy-azure.sh
```

**What You Get:**
- ✅ Fully containerized application
- ✅ Auto-scaling (1-3 replicas)
- ✅ Secure HTTPS with automatic certificates
- ✅ Built-in monitoring and logging
- ✅ Production-ready configuration

**📖 See [deployment/docs/DEPLOYMENT.md](deployment/docs/DEPLOYMENT.md) for detailed container deployment instructions**

## 🏗️ Project Architecture

### Frontend Stack
- **React 19** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** for styling with custom theme
- **Radix UI** for accessible UI components
- **Lucide React** for icons
- **Sonner** for toast notifications

### Data Layer
- **Local Storage**: Configuration and sales data persistence via `useKV`
- **Fabric Service**: Abstracted service layer for Event House and OneLake
- **Simulation Engine**: Realistic sales data generation for demo purposes

### Project Structure
```
contoso-retail-real-time-s/
├── src/                      # Frontend React application
│   ├── components/           # React components
│   ├── features/             # Feature-based modules
│   ├── lib/                  # Core libraries & services
│   ├── hooks/                # Custom React hooks
│   ├── services/             # Business logic & API calls
│   ├── types/                # TypeScript type definitions
│   └── utils/                # Utility functions
├── server/                   # Backend Express API
│   ├── index.js              # Server entry point
│   └── src/
│       ├── config/           # Server configuration
│       ├── middleware/       # Express middleware
│       ├── routes/           # API routes
│       ├── services/         # Backend services
│       └── utils/            # Server utilities
├── deployment/               # Deployment configuration
│   ├── docker/              # Container definitions
│   │   ├── Dockerfile       # Multi-stage build
│   │   └── .dockerignore    # Build exclusions
│   ├── scripts/             # Deployment automation
│   │   ├── deploy-azure.*   # Initial deployment
│   │   └── update-container-app.*  # Update scripts
│   └── docs/                # Deployment documentation
│       └── DEPLOYMENT.md    # Complete guide
├── demo/                     # Demo assets
│   └── contoso-retail-demo-recording.mp4  # Video walkthrough
├── .env.example             # Environment template
├── package.json             # Dependencies & scripts
└── vite.config.ts           # Vite configuration
```

## 🔌 Microsoft Fabric Integration

### Setting Up Microsoft Fabric

**📖 See [docs/FABRIC_SETUP.md](docs/FABRIC_SETUP.md) for complete step-by-step Fabric Event House setup guide**

This includes:
- Creating a Fabric workspace
- Setting up an Event House
- Creating a KQL Database
- Configuring tables and schemas

### Quick Setup (After Fabric is Ready)

1. **Enable Fabric Integration**
   - Open the "Microsoft Fabric Integration" card in the app
   - Toggle "Enable Fabric Integration" to ON

2. **Configure Connection**
   - **Event House Endpoint**: `https://your-cluster.kusto.windows.net`
   - **Database**: `SKaupatPOS` (or your database name)
   - **Access Token**: Your Fabric authentication token

3. **Test Connection**
   - Click "Test Connection" to verify setup
   - Run sample KQL queries in the "KQL Testing" tab

4. **OneLake Export** (Optional)
   - Configure OneLake account and container
   - Export sales data as CSV for batch analytics

### Data Schema

The app expects these Event House tables:

- **SalesStream**: Real-time sales transactions
- **Inventory**: Product catalog with inventory levels  
- **InventoryAdjustments**: Stock level changes
- **PurchaseOrders**: Reordering history

### Operational Modes

| Mode | Description | Indicator |
|------|-------------|-----------|
| **Simulation** | Generates realistic sales data locally | Badge: "Simulation" |
| **Live Fabric** | Queries real Event House data | Badge: "Live" |

## 🎮 Demo Walkthrough

### For Presenters

1. **Initial Setup** (30 seconds)
   - Show app in simulation mode
   - Explain the traditional "next-day data" problem

2. **Live Streaming Demo** (2 minutes)
   - Start sales stream
   - Show real-time updates across all components
   - Highlight immediate data visibility

3. **AI Agent Showcase** (2 minutes)
   - Trigger reordering agent by low inventory
   - Demonstrate chat agent with natural language queries
   - Show autonomous decision-making

4. **Fabric Integration** (2 minutes)
   - Switch to live Fabric data (if configured)
   - Show KQL query execution
   - Demonstrate OneLake export

5. **Business Impact** (1 minute)
   - Compare real-time vs. next-day scenarios
   - Highlight cost savings and efficiency gains

### Sample Chat Queries

Try these natural language questions with the Chat Agent:

- "What are our top selling products today?"
- "Which stores have the highest revenue?"
- "Show me inventory levels for gaming consoles"
- "What's the trend for smartphone sales this week?"

## 🛠️ Development

### Key Components

- **[`FabricService`](src/lib/fabric.ts)**: Handles Event House queries and OneLake exports
- **[`SalesStream`](src/components/SalesStream.tsx)**: Real-time sales feed with controls
- **[`ReorderingAgent`](src/components/ReorderingAgent.tsx)**: AI-powered inventory management
- **[`ChatAgent`](src/components/ChatAgent.tsx)**: Natural language data queries

### Adding Custom KQL Queries

Modify [`SAMPLE_KQL_QUERIES`](src/lib/fabric.ts) to add your own:

```typescript
export const SAMPLE_KQL_QUERIES = {
  customQuery: `
    SalesStream
    | where TimeGenerated > ago(1h)
    | summarize Revenue = sum(TotalAmount) by StoreId
    | order by Revenue desc
  `
};
```

### Styling and Theming

The app uses a custom Tailwind configuration with:
- **Professional color scheme**: Deep blues with orange accents
- **Inter font family**: Clean, modern typography
- **Responsive design**: Mobile-first approach
- **CSS custom properties**: Defined in [`theme.css`](src/styles/theme.css)

## 🔧 Configuration

### Environment Variables

This application requires both frontend and backend configuration. All sensitive credentials are managed server-side.

#### Required Backend Variables

```env
# Azure AD Authentication (Required)
AZURE_TENANT_ID=your-tenant-id
AZURE_CLIENT_ID=your-client-id
AZURE_CLIENT_SECRET=your-client-secret

# Microsoft Fabric (Required)
FABRIC_ENDPOINT=https://your-cluster.kusto.fabric.microsoft.com
FABRIC_DATABASE=YourDatabaseName

# Azure OpenAI (Required for AI features)
AZURE_OPENAI_ENDPOINT=https://your-resource.openai.azure.com/
AZURE_OPENAI_API_KEY=your-api-key
AZURE_OPENAI_DEPLOYMENT_NAME=gpt-4o
AZURE_OPENAI_API_VERSION=2024-02-15-preview
```

#### Required Frontend Variables

```env
# Microsoft Fabric (Frontend display only)
VITE_FABRIC_ENDPOINT=https://your-cluster.kusto.fabric.microsoft.com
VITE_FABRIC_DATABASE=YourDatabaseName
```

#### Optional Configuration

```env
# Server
PORT=3001
NODE_ENV=development
LOG_LEVEL=debug

# CORS
FRONTEND_URLS=http://localhost:5173,http://localhost:4173

# Fabric Tables
FABRIC_ALLOWED_TABLES=InventoryAdjustments,PurchaseOrders,Inventory
```

**📄 See [.env.example](.env.example) for a complete configuration template**

### Getting Azure Credentials

1. **Azure AD Service Principal:**
   - Use [Terraform deployment](terraform/README.md) for automatic setup, OR
   - Create manually in [Azure Portal](https://portal.azure.com) → App Registrations

2. **Microsoft Fabric:**
   - Open your Fabric workspace
   - Navigate to Settings → Connection Strings
   - Copy the Kusto Query endpoint

3. **Azure OpenAI:**
   - Create an Azure OpenAI resource in Azure Portal
   - Deploy a GPT-4o model
   - Copy endpoint URL and API key

### Security Notes

✅ **This application uses proper security practices:**
- All authentication handled server-side
- No secrets exposed to browser
- Backend proxy for all Fabric API calls
- Secure token management with Azure AD

⚠️ **For production deployments:**
- Use Azure Key Vault for secret management
- Enable Azure AD authentication for users
- Implement proper RBAC (Role-Based Access Control)
- Use managed identities where possible

## 📚 Documentation

### Deployment & Infrastructure
- **[Terraform Guide](terraform/README.md)**: Infrastructure as Code deployment with automatic Azure resource provisioning
- **[Container Deployment](deployment/docs/DEPLOYMENT.md)**: Azure Container Apps setup for production hosting
- **[Configuration Guide](.env.example)**: Complete environment variable reference

### Development
- **[Component Code](src/components/)**: React component implementations
- **[API Routes](server/src/routes/)**: Backend API endpoint documentation
#### Port Already in Use
```bash
# Use different port for frontend
npm run dev -- --port 3000

# Or kill the process using port 3001/5173
# Windows
netstat -ano | findstr :3001
taskkill /PID <process_id> /F

# Linux/Mac
lsof -ti:3001 | xargs kill -9
```

#### Configuration Validation Failed
```bash
# Backend config validation fails on startup
❌ Configuration validation failed:
   - Missing Azure AD configuration

# Solution: Check your .env file
1. Ensure .env exists in project root
2. Verify all required variables are set
3. Check for typos in variable names
4. Ensure no extra quotes around values
```

#### Fabric Connection Fails
**Symptoms:** "Fabric API Error" or "401 Unauthorized"

**Solutions:**
- Verify endpoint format: `https://your-cluster.kusto.fabric.microsoft.com`
- Check Azure AD credentials are correct
- Ensure Service Principal has access to Fabric workspace
- Confirm database name matches exactly
- Test connection with Azure CLI:
  ```bash
  az login
  az account show
  ```

#### Azure OpenAI Errors
**Symptoms:** Chat agent doesn't respond

**Solutions:**
- Verify OpenAI endpoint and API key
- Ensure GPT-4o model is deployed
- Check deployment name matches configuration
- Verify API version is supported

#### Blank Page or Styling Issues
- Clear browser cache and hard refresh (Ctrl+Shift+R / Cmd+Shift+R)
- Check browser console (F12) for JavaScript errors
- Verify all dependencies installed: `npm install`
- Ensure Tailwind content paths in [`tailwind.config.js`](tailwind.config.js) are correct
- Restart dev server after config changes

#### Module Resolution Errors
```bash
# Error: Cannot find module '@/components/...'
# Solution: The @ alias maps to src/ directory
1. Check vite.config.ts alias configuration
2. Restart dev server after changes
3. Clear Vite cache: rm -rf node_modules/.vite
```

#### TypeScript Errors
```bash
# Run type checking
npm run type-check

# Common fixes
1. Delete node_modules and reinstall: rm -rf node_modules && npm install
2. Ensure TypeScript version matches: npm list typescript
3. Check tsconfig.json is not corrupted
```

### Getting Help

1. **Check Logs:**
   - Frontend: Browser console (F12)
   - Backend: Terminal output or `server.log`

2. **Verify Setup:**
   ```bash
   # Check Node.js version (need 18+)
   node --version
   
   # Check if .env exists
   cat .env | head -n 5
   
   # Test backend is running
   curl http://localhost:3001/health
   ```

3. **Common Environment Issues:**
   - **Windows:** Use Git Bash or WSL for better compatibility
   - **Linux/Mac:** Ensure execute permissions on scripts
   - **Corporate Networks:** Proxy settings may block connections

4. **Report Issues:**
   - Include Node.js version (`node --version`)
   - Include OS and environment details
   - Provide error messages and stack traces
   - Check [existing issues](../../issues) first
- Configure environment variables in `.env` file

**Blank page or styling issues**
- Verify Tailwind content paths in [`tailwind.config.js`](tailwind.config.js)
- Check browser console for JavaScript errors
- Ensure all dependencies are installed with `npm install`

**Module resolution errors**
- The `@` alias maps to `src/` directory
- Restart the dev server after configuration changes

## 🤝 Contributing

This is a demo project for Microsoft Fabric integration showcases. For issues or improvements:

1. Check existing [issues](../../issues)
2. Create detailed bug reports with reproduction steps
3. Include environment details (Node version, OS, browser)

## 📄 License

See [LICENSE](LICENSE) for details.

## 🏢 About

Built by the Microsoft Fabric team to demonstrate real-time data streaming capabilities in modern electronics retail environments. This project showcases the transformation from traditional batch processing to live, actionable business intelligence.

---

**Experience the future of retail analytics** - where decisions happen in real-time, not tomorrow. 🚀