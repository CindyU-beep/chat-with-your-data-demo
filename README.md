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

## 🚀 Getting Started

Follow these steps in order to set up and run the Contoso Retail Sales Dashboard:

### Step 1: Clone the Repository

```bash
git clone https://github.com/CindyU-beep/chat-with-your-data-demo.git
cd chat-with-your-data-demo
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Provision Azure Infrastructure with Terraform

Use Terraform to automatically provision the required Azure resources (Service Principal, OpenAI, Key Vault):

**📖 See [terraform/README.md](terraform/README.md) for complete Terraform deployment guide**

```bash
# Quick Terraform setup
cd terraform

# Copy and configure variables
cp terraform.tfvars.example terraform.tfvars
# Edit terraform.tfvars with your Fabric endpoint (you'll get this in Step 4)

# Deploy infrastructure
terraform init
terraform apply

# Return to project root
cd ..
```

**What Terraform Creates:**
- ✅ Azure AD Service Principal with credentials
- ✅ Azure OpenAI Service (GPT-4o deployment)
- ✅ Azure Key Vault for secret management
- ✅ Auto-generated `.env` file with all credentials

**Note:** Terraform will create the `.env` file automatically. If you need to update the Fabric endpoint after Fabric setup, you can edit it manually.

### Step 4: Set Up Microsoft Fabric Eventhouse

Create and configure your Fabric Eventhouse with tables and sample data:

**📖 See [docs/FABRIC_SETUP.md](docs/FABRIC_SETUP.md) for complete step-by-step Fabric setup guide**

**What You'll Do:**
1. Create a Fabric workspace
2. Create an Eventhouse and KQL Database
3. Create required tables (Inventory, SalesStream, PurchaseOrders, InventoryAdjustments)
4. Ingest sample data
5. Grant database permissions to your Service Principal

**After completing Fabric setup**, update your `.env` file with the Fabric endpoint if not already set:

```bash
# Update these values from your Fabric workspace
FABRIC_CLUSTER_URI=https://yourcluster.kusto.windows.net
FABRIC_DATABASE_NAME=SalesDemoEventhouse
```

### Step 5: Run the Application

```bash
# Start both backend and frontend
npm start

# Or start them separately:
npm run server  # Backend (port 3001)
npm run dev     # Frontend (port 5173)
```

**Open your browser** to [http://localhost:5173](http://localhost:5173)

---

## 🎯 Quick Start Summary

| Step | Command | Documentation |
|------|---------|---------------|
| 1. Clone repo | `git clone <repo-url>` | - |
| 2. Install deps | `npm install` | - |
| 3. Terraform setup | `cd terraform && terraform apply` | [terraform/README.md](terraform/README.md) |
| 4. Fabric setup | Follow manual steps in Fabric Portal | [docs/FABRIC_SETUP.md](docs/FABRIC_SETUP.md) |
| 5. Run app | `npm start` | - |

---

## 📋 Prerequisites

Before you begin, ensure you have:

- **Node.js** 18+ and npm
- **Git**
- **Terraform** >= 1.5.0
- **Azure CLI** installed and authenticated (`az login`)
- **Microsoft Fabric** account with workspace creation permissions
- **Azure subscription** with Contributor access

---

## 🛠️ Development Commands

| Command | Description |
|---------|-------------|
| `npm start` | Start both frontend and backend concurrently |
| `npm run dev` | Start Vite development server only |
| `npm run server` | Start backend server only |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run type-check` | Run TypeScript type checking |
| `npm run lint` | Run ESLint |

---

## 🔌 Using the Application

### Microsoft Fabric Integration

Once your application is running with Fabric configured (from Step 4), the app automatically connects to your Eventhouse.

**Connection Status:**
- **Badge: "Live"** - Successfully connected to Fabric Eventhouse
- **Badge: "Simulation"** - Using local simulated data (if Fabric connection fails)

### Key Features Available

1. **Real-Time Sales Stream**: Live POS transaction visualization
2. **AI-Powered Reordering Agent**: Automatic inventory monitoring and purchase order generation
3. **Chat Agent**: Natural language queries against your sales data
4. **Live Dashboard**: Real-time KPIs and metrics

### Sample Chat Queries

Try these natural language questions with the Chat Agent:

- "What are our top selling products today?"
- "Which stores have the highest revenue?"
- "Show me inventory levels for low-stock items"
- "What's the sales trend for the past week?"

---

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

---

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

---

## 🚀 Optional: Production Deployment

Once you have the application running locally, you can optionally deploy it to Azure for production use.

### Deploy to Azure Container Apps

Azure Container Apps provides a simple, managed way to deploy containerized applications with automatic scaling and HTTPS.

**Prerequisites:**
- Azure CLI installed and authenticated (`az login`)
- Docker installed (for building container images)
- Resource group created in Azure

**Quick Deploy Steps:**

1. **Build the Docker image:**
```bash
docker build -t chat-with-your-data-demo .
```

2. **Push to Azure Container Registry:**
```bash
# Create ACR (one time)
az acr create --name myregistry --resource-group myResourceGroup --sku Basic

# Login to ACR
az acr login --name myregistry

# Tag and push image
docker tag chat-with-your-data-demo myregistry.azurecr.io/chat-with-your-data-demo:latest
docker push myregistry.azurecr.io/chat-with-your-data-demo:latest
```

3. **Deploy to Container Apps:**
```bash
# Create Container Apps environment (one time)
az containerapp env create --name my-environment --resource-group myResourceGroup --location eastus

# Deploy the app
az containerapp create \
  --name chat-with-your-data-demo \
  --resource-group myResourceGroup \
  --environment my-environment \
  --image myregistry.azurecr.io/chat-with-your-data-demo:latest \
  --registry-server myregistry.azurecr.io \
  --target-port 3001 \
  --ingress external \
  --env-vars \
    AZURE_TENANT_ID=secretref:azure-tenant-id \
    AZURE_CLIENT_ID=secretref:azure-client-id \
    AZURE_CLIENT_SECRET=secretref:azure-client-secret \
    FABRIC_CLUSTER_URI=secretref:fabric-cluster-uri \
    FABRIC_DATABASE_NAME=secretref:fabric-database-name \
    AZURE_OPENAI_ENDPOINT=secretref:openai-endpoint \
    AZURE_OPENAI_API_KEY=secretref:openai-api-key \
    AZURE_OPENAI_DEPLOYMENT_NAME=gpt-4o
```

4. **Set secrets:**
```bash
az containerapp secret set \
  --name chat-with-your-data-demo \
  --resource-group myResourceGroup \
  --secrets \
    azure-tenant-id="your-tenant-id" \
    azure-client-id="your-client-id" \
    azure-client-secret="your-client-secret" \
    fabric-cluster-uri="your-fabric-uri" \
    fabric-database-name="your-database-name" \
    openai-endpoint="your-openai-endpoint" \
    openai-api-key="your-openai-key"
```

**What You Get:**
- ✅ Production-ready hosting with HTTPS
- ✅ Automatic scaling based on load
- ✅ Built-in monitoring and logging
- ✅ Secure secret management
- ✅ Custom domain support (optional)

**Access Your App:**
```bash
# Get the app URL
az containerapp show --name chat-with-your-data-demo --resource-group myResourceGroup --query properties.configuration.ingress.fqdn -o tsv
```

---

## 🤝 Contributing

This is a demo project was built by Cindy Um, Solution Engineer for AI and Apps, Microsoft Germany Retail Industry team.

1. Check existing [issues](../../issues)
2. Create detailed bug reports with reproduction steps
3. Include environment details (Node version, OS, browser)

## 📄 License

See [LICENSE](LICENSE) for details.
