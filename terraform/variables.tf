# ==================== General Configuration ====================

variable "app_name" {
  description = "Application name used for resource naming (lowercase, no spaces)"
  type        = string
  default     = "salesapp"
  
  validation {
    condition     = can(regex("^[a-z0-9]+$", var.app_name))
    error_message = "App name must contain only lowercase letters and numbers."
  }
}

variable "resource_group_name" {
  description = "Name of the resource group"
  type        = string
  default     = "sales-dashboard-rg"
}

variable "location" {
  description = "Azure region for resources"
  type        = string
  default     = "eastus"
}

variable "tags" {
  description = "Tags to apply to all resources"
  type        = map(string)
  default = {
    Environment = "Development"
    ManagedBy   = "Terraform"
  }
}

# ==================== Microsoft Fabric Configuration ====================

variable "fabric_endpoint" {
  description = "Microsoft Fabric Kusto endpoint URL"
  type        = string
}

variable "fabric_database" {
  description = "Microsoft Fabric database name"
  type        = string
  default     = "SalesDB"
}

# ==================== Azure OpenAI / AI Foundry Configuration ====================

variable "openai_location" {
  description = "Azure region for OpenAI service (limited availability)"
  type        = string
  default     = "eastus"
  
  validation {
    condition = contains([
      "eastus", "eastus2", "southcentralus", "westus", "westus3",
      "northcentralus", "swedencentral", "switzerlandnorth",
      "australiaeast", "japaneast", "canadaeast", "francecentral",
      "uksouth", "westeurope", "northeurope"
    ], var.openai_location)
    error_message = "OpenAI location must be a region where Azure OpenAI is available."
  }
}

variable "openai_sku" {
  description = "SKU for Azure OpenAI service"
  type        = string
  default     = "S0"
}

variable "openai_model_name" {
  description = "OpenAI model to deploy"
  type        = string
  default     = "gpt-4o"
  
  validation {
    condition     = contains(["gpt-4", "gpt-4o", "gpt-4-turbo", "gpt-35-turbo", "gpt-4o-mini"], var.openai_model_name)
    error_message = "Model must be a valid OpenAI model name."
  }
}

variable "openai_model_version" {
  description = "Version of the OpenAI model"
  type        = string
  default     = "2024-08-06"
}

variable "openai_model_deployment_name" {
  description = "Name for the model deployment"
  type        = string
  default     = "gpt-4o"
}

variable "openai_capacity" {
  description = "Capacity (TPM in thousands) for OpenAI deployment"
  type        = number
  default     = 10
}

variable "openai_api_version" {
  description = "Azure OpenAI API version"
  type        = string
  default     = "2024-02-15-preview"
}

# ==================== Optional Features ====================

variable "create_key_vault" {
  description = "Whether to create Key Vault for storing secrets"
  type        = bool
  default     = true
}

variable "create_env_file" {
  description = "Whether to automatically create .env file with credentials"
  type        = bool
  default     = true
}

variable "container_port" {
  description = "Port the application runs on (for .env file)"
  type        = number
  default     = 3001
}
