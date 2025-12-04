# Contoso Retail Sales Dashboard - Terraform Infrastructure

This Terraform configuration provisions all Azure resources needed to run the Contoso Retail Sales Dashboard locally.

## ÌæØ What Gets Created

This Terraform configuration creates:

1. **Azure Resource Group** - Container for all resources
2. **Azure AD Service Principal** - Authentication credentials with auto-generated secret
3. **Azure OpenAI Service** (from AI Foundry) - GPT model deployment for chat capabilities
4. **Azure Key Vault** _(optional)_ - Secure storage for secrets
5. **.env File** _(optional)_ - Auto-generated environment configuration

## ÔøΩÔøΩ Quick Start

### Prerequisites

- [Terraform](https://www.terraform.io/downloads) >= 1.5.0
- [Azure CLI](https://docs.microsoft.com/en-us/cli/azure/install-azure-cli) installed and authenticated
- Microsoft Fabric Kusto endpoint URL (from your Fabric workspace)

### Step 1: Authenticate with Azure

```bash
az login
az account set --subscription "Your-Subscription-Name-or-ID"
```

### Step 2: Configure Variables

```bash
# Copy the example file
cp terraform.tfvars.example terraform.tfvars

# Edit with your values
nano terraform.tfvars  # or use any text editor
```

**Required Configuration:**
- `fabric_endpoint` - Your Microsoft Fabric Kusto endpoint URL

**Optional Configuration:**
- `app_name` - Application name (default: "salesapp")
- `location` - Azure region (default: "eastus")
- `openai_model_name` - OpenAI model (default: "gpt-4o")
- `create_key_vault` - Create Key Vault (default: true)
- `create_env_file` - Auto-generate .env (default: true)

### Step 3: Deploy Infrastructure

```bash
# Initialize Terraform
terraform init

# Preview changes
terraform plan

# Deploy resources
terraform apply
```

Deployment typically takes 3-5 minutes.

### Step 4: Start the Application

```bash
# Return to project root
cd ..

# Install dependencies
npm install

# Start backend server (port 3001)
npm run server

# In a new terminal, start frontend (port 5173)
npm run dev

# Open browser
open http://localhost:5173
```

## Ì≥ã Configuration Options

### Core Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `app_name` | Application name (lowercase, no spaces) | `salesapp` | No |
| `resource_group_name` | Resource group name | `sales-dashboard-rg` | No |
| `location` | Azure region for resources | `eastus` | No |
| `fabric_endpoint` | Microsoft Fabric Kusto endpoint | - | **Yes** |
| `fabric_database` | Fabric database name | `SalesDB` | No |

### Azure OpenAI Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `openai_location` | Azure OpenAI region | `eastus` | No |
| `openai_model_name` | OpenAI model to deploy | `gpt-4o` | No |
| `openai_model_version` | Model version | `2024-08-06` | No |
| `openai_model_deployment_name` | Deployment name | `gpt-4o` | No |
| `openai_capacity` | TPM capacity (thousands) | `10` | No |
| `openai_api_version` | API version | `2024-02-15-preview` | No |

### Feature Flags

| Variable | Description | Default |
|----------|-------------|---------|
| `create_key_vault` | Create Key Vault for secrets | `true` |
| `create_env_file` | Auto-generate .env file | `true` |
| `container_port` | Application port | `3001` |

## Ì¥ê Security & Secrets

### Generated .env File

When `create_env_file = true`, Terraform automatically creates a `.env` file in your project root with:

```env
AZURE_TENANT_ID=...
AZURE_CLIENT_ID=...
AZURE_CLIENT_SECRET=...
FABRIC_ENDPOINT=...
FABRIC_DATABASE=...
AZURE_OPENAI_ENDPOINT=...
AZURE_OPENAI_API_KEY=...
AZURE_OPENAI_API_VERSION=...
AZURE_OPENAI_DEPLOYMENT_NAME=...
PORT=3001
```

‚ö†Ô∏è **Important:** Never commit `.env` to version control! It's already in `.gitignore`.

### Retrieving Secrets

To view sensitive outputs after deployment:

```bash
# View Service Principal secret
terraform output -raw service_principal_client_secret

# View OpenAI API key
terraform output -raw openai_api_key

# View full .env content
terraform output -raw env_file_content
```

### Key Vault Storage

When `create_key_vault = true`, all secrets are also stored in Azure Key Vault:
- `sp-client-id` - Service Principal Client ID
- `sp-client-secret` - Service Principal Secret
- `openai-api-key` - Azure OpenAI API Key
- `fabric-endpoint` - Microsoft Fabric Endpoint

## Ì≥¶ Outputs

After successful deployment, Terraform outputs:

- **Service Principal Credentials** - Client ID, Object ID, Secret
- **Azure OpenAI Details** - Endpoint, API Key, Deployment Name
- **Key Vault Info** - Vault ID and URI (if created)
- **Resource Group Info** - Name and Location
- **Next Steps** - Commands to run your application

View all outputs:

```bash
terraform output
```

## Ì∑π Cleanup

To destroy all created resources:

```bash
terraform destroy
```

‚ö†Ô∏è This will permanently delete:
- Service Principal and credentials
- Azure OpenAI service
- Key Vault and stored secrets
- Resource Group and all contained resources

## Ìª†Ô∏è Troubleshooting

### Azure CLI Authentication Issues

```bash
# Re-authenticate
az login

# Verify subscription
az account show

# List available subscriptions
az account list --output table
```

### OpenAI Region Availability

If you get an error about Azure OpenAI not being available:

1. Check [Azure OpenAI region availability](https://learn.microsoft.com/azure/ai-services/openai/concepts/models#model-summary-table-and-region-availability)
2. Update `openai_location` in `terraform.tfvars`
3. Common working regions: `eastus`, `eastus2`, `westus`, `swedencentral`

### Service Principal Permission Errors

If deployment fails with permission errors:

```bash
# Verify you have required roles
az role assignment list --assignee $(az account show --query user.name -o tsv)

# Required roles:
# - Contributor (to create resources)
# - User Access Administrator (to assign roles)
```

### Fabric Endpoint Format

Ensure your `fabric_endpoint` follows this format:

```
https://your-workspace.kusto.windows.net
```

Find it in Azure Fabric:
1. Open your Fabric workspace
2. Go to Settings > Connection Strings
3. Copy the Kusto Query endpoint

### .env File Not Created

If the .env file isn't created automatically:

```bash
# Manually create from Terraform output
terraform output -raw env_file_content > ../.env

# Verify it exists
cat ../.env
```

## Ì≥ö Additional Resources

- [Azure OpenAI Service](https://learn.microsoft.com/azure/ai-services/openai/)
- [Microsoft Fabric](https://learn.microsoft.com/fabric/)
- [Terraform Azure Provider](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs)
- [Terraform AzureAD Provider](https://registry.terraform.io/providers/hashicorp/azuread/latest/docs)

## Ì∂ò Support

For issues specific to this Terraform configuration, check:

1. Terraform logs: `terraform apply` output
2. Azure Portal: Verify resources were created
3. .env file: Ensure all variables are populated
4. Application logs: Check `server.log` in project root

## Ì≥ù Notes

- **State Management:** Terraform state is stored locally in `terraform.tfstate`. For production, use [remote state](https://www.terraform.io/docs/language/state/remote.html).
- **Cost:** Azure OpenAI and Key Vault incur charges. Review [Azure pricing](https://azure.microsoft.com/pricing/).
- **Security:** Service Principal secrets are sensitive. Use Key Vault for production deployments.
- **Updates:** To update resources, modify `terraform.tfvars` and run `terraform apply` again.
