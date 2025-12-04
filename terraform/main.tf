terraform {
  required_version = ">= 1.0"
  
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 3.80"
    }
    azuread = {
      source  = "hashicorp/azuread"
      version = "~> 2.45"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.5"
    }
    time = {
      source  = "hashicorp/time"
      version = "~> 0.9"
    }
    local = {
      source  = "hashicorp/local"
      version = "~> 2.4"
    }
  }
}

provider "azurerm" {
  features {
    resource_group {
      prevent_deletion_if_contains_resources = false
    }
    key_vault {
      purge_soft_delete_on_destroy    = true
      recover_soft_deleted_key_vaults = true
    }
    cognitive_account {
      purge_soft_delete_on_destroy = true
    }
  }
}

provider "azuread" {}

# Get current client config
data "azurerm_client_config" "current" {}

# Random suffix for unique naming
resource "random_string" "suffix" {
  length  = 6
  special = false
  upper   = false
}

# Random password for service principal
resource "random_password" "sp_password" {
  length  = 32
  special = true
}

# Resource Group
resource "azurerm_resource_group" "main" {
  name     = var.resource_group_name
  location = var.location
  
  tags = var.tags
}

# Azure AD Application for Service Principal
resource "azuread_application" "main" {
  display_name = "${var.app_name}-sp-${random_string.suffix.result}"
  owners       = [data.azurerm_client_config.current.object_id]
}

# Service Principal
resource "azuread_service_principal" "main" {
  client_id = azuread_application.main.client_id
  owners    = [data.azurerm_client_config.current.object_id]
}

# Service Principal Password
resource "azuread_service_principal_password" "main" {
  service_principal_id = azuread_service_principal.main.id
  end_date_relative    = "8760h" # 1 year
}

# Wait for service principal to propagate
resource "time_sleep" "wait_for_sp" {
  depends_on      = [azuread_service_principal.main]
  create_duration = "30s"
}

# Azure AI Services (AI Foundry) Account
resource "azurerm_cognitive_account" "openai" {
  name                = "${var.app_name}-openai-${random_string.suffix.result}"
  resource_group_name = azurerm_resource_group.main.name
  location            = var.openai_location
  kind                = "OpenAI"
  sku_name            = var.openai_sku
  
  tags = var.tags
}

# OpenAI Model Deployment
resource "azurerm_cognitive_deployment" "gpt" {
  name                 = var.openai_model_deployment_name
  cognitive_account_id = azurerm_cognitive_account.openai.id
  
  model {
    format  = "OpenAI"
    name    = var.openai_model_name
    version = var.openai_model_version
  }
  
  sku {
    name     = "Standard"
    capacity = var.openai_capacity
  }
}

# Grant Service Principal access to Cognitive Services
resource "azurerm_role_assignment" "sp_cognitive" {
  scope                = azurerm_cognitive_account.openai.id
  role_definition_name = "Cognitive Services OpenAI User"
  principal_id         = azuread_service_principal.main.object_id
  
  depends_on = [time_sleep.wait_for_sp]
}

# Key Vault for secrets (optional but recommended)
resource "azurerm_key_vault" "main" {
  count                      = var.create_key_vault ? 1 : 0
  name                       = "${var.app_name}-kv-${random_string.suffix.result}"
  resource_group_name        = azurerm_resource_group.main.name
  location                   = azurerm_resource_group.main.location
  tenant_id                  = data.azurerm_client_config.current.tenant_id
  sku_name                   = "standard"
  soft_delete_retention_days = 7
  purge_protection_enabled   = false
  
  tags = var.tags
}

# Key Vault Access Policy for deployer
resource "azurerm_key_vault_access_policy" "deployer" {
  count        = var.create_key_vault ? 1 : 0
  key_vault_id = azurerm_key_vault.main[0].id
  tenant_id    = data.azurerm_client_config.current.tenant_id
  object_id    = data.azurerm_client_config.current.object_id
  
  secret_permissions = [
    "Get", "List", "Set", "Delete", "Purge", "Recover"
  ]
}

# Store credentials in Key Vault (optional)
resource "azurerm_key_vault_secret" "sp_client_id" {
  count        = var.create_key_vault ? 1 : 0
  name         = "sp-client-id"
  value        = azuread_application.main.client_id
  key_vault_id = azurerm_key_vault.main[0].id
  
  depends_on = [azurerm_key_vault_access_policy.deployer]
}

resource "azurerm_key_vault_secret" "sp_client_secret" {
  count        = var.create_key_vault ? 1 : 0
  name         = "sp-client-secret"
  value        = azuread_service_principal_password.main.value
  key_vault_id = azurerm_key_vault.main[0].id
  
  depends_on = [azurerm_key_vault_access_policy.deployer]
}

resource "azurerm_key_vault_secret" "openai_endpoint" {
  count        = var.create_key_vault ? 1 : 0
  name         = "openai-endpoint"
  value        = azurerm_cognitive_account.openai.endpoint
  key_vault_id = azurerm_key_vault.main[0].id
  
  depends_on = [azurerm_key_vault_access_policy.deployer]
}

resource "azurerm_key_vault_secret" "openai_api_key" {
  count        = var.create_key_vault ? 1 : 0
  name         = "openai-api-key"
  value        = azurerm_cognitive_account.openai.primary_access_key
  key_vault_id = azurerm_key_vault.main[0].id
  
  depends_on = [azurerm_key_vault_access_policy.deployer]
}

# Generate .env file content as output
locals {
  env_file_content = <<-EOT
# Generated by Terraform on ${timestamp()}
# Microsoft Fabric Configuration
VITE_FABRIC_ENDPOINT=${var.fabric_endpoint}
VITE_FABRIC_DATABASE=${var.fabric_database}

# Azure AD Authentication (Service Principal created by Terraform)
AZURE_TENANT_ID="${data.azurerm_client_config.current.tenant_id}"
AZURE_CLIENT_ID="${azuread_application.main.client_id}"
AZURE_CLIENT_SECRET="${azuread_service_principal_password.main.value}"

# Azure AI Foundry / OpenAI Configuration (created by Terraform)
AZURE_OPENAI_ENDPOINT="${azurerm_cognitive_account.openai.endpoint}"
AZURE_OPENAI_API_KEY="${azurerm_cognitive_account.openai.primary_access_key}"
AZURE_OPENAI_DEPLOYMENT_NAME="${var.openai_model_deployment_name}"
AZURE_OPENAI_API_VERSION="${var.openai_api_version}"

# Server Configuration
PROXY_PORT="${var.container_port}"
EOT
}

# Write .env file to local directory
resource "local_file" "env_file" {
  count    = var.create_env_file ? 1 : 0
  content  = local.env_file_content
  filename = "${path.root}/../.env"
}
