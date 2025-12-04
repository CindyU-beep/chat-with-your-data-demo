output "service_principal_client_id" {
  description = "Client ID (Application ID) of the Service Principal"
  value       = azuread_service_principal.app_sp.client_id
}

output "service_principal_object_id" {
  description = "Object ID of the Service Principal"
  value       = azuread_service_principal.app_sp.object_id
}

output "service_principal_client_secret" {
  description = "Client Secret for the Service Principal (sensitive)"
  value       = azuread_service_principal_password.app_sp_password.value
  sensitive   = true
}

output "tenant_id" {
  description = "Azure Tenant ID"
  value       = data.azurerm_client_config.current.tenant_id
}

output "openai_endpoint" {
  description = "Azure OpenAI endpoint URL"
  value       = azurerm_cognitive_account.openai.endpoint
}

output "openai_api_key" {
  description = "Azure OpenAI API key (sensitive)"
  value       = azurerm_cognitive_account.openai.primary_access_key
  sensitive   = true
}

output "openai_deployment_name" {
  description = "Name of the deployed OpenAI model"
  value       = azurerm_cognitive_deployment.openai_deployment.name
}

output "openai_model" {
  description = "OpenAI model name and version"
  value       = "${var.openai_model_name} (${var.openai_model_version})"
}

output "key_vault_id" {
  description = "ID of the Key Vault (if created)"
  value       = var.create_key_vault ? azurerm_key_vault.kv[0].id : null
}

output "key_vault_uri" {
  description = "URI of the Key Vault (if created)"
  value       = var.create_key_vault ? azurerm_key_vault.kv[0].vault_uri : null
}

output "resource_group_name" {
  description = "Name of the resource group"
  value       = azurerm_resource_group.rg.name
}

output "resource_group_location" {
  description = "Location of the resource group"
  value       = azurerm_resource_group.rg.location
}

output "env_file_content" {
  description = "Content for .env file (sensitive - for local development only)"
  value       = local.env_content
  sensitive   = true
}
