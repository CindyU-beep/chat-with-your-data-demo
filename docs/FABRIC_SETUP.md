# Microsoft Fabric Setup Guide

This guide walks you through setting up Microsoft Fabric Event House for the chat-with-your-data demo application.

## Prerequisites

- Microsoft Fabric account with appropriate permissions
- Access to create workspaces and Event Houses

## Step 1: Access Microsoft Fabric Portal

1. Navigate to [Microsoft Fabric Portal](https://app.fabric.microsoft.com/)
2. Sign in with your Microsoft account
3. Ensure you have the necessary permissions to create resources

![Fabric Portal Home](images/fabric-portal-home.png)
*Screenshot: Microsoft Fabric Portal homepage after signing in*

## Step 2: Create a Workspace

1. In the left navigation panel, click on **Workspaces**
2. Click **+ New workspace**

![Create Workspace Button](images/create-workspace-button.png)
*Screenshot: Workspaces navigation with "+ New workspace" button highlighted*

3. Provide a name for your workspace (e.g., "SalesDemo")
4. Configure workspace settings as needed
5. Click **Apply** to create the workspace


![Create Eventhouse Menu](images/create-eventhouse-menu.png)
*Screenshot: "+ New" menu with Eventhouse option highlighted*

3. Provide a name for your Eventhouse (e.g., "SalesDemoEventhouse")
4. Click **Create**

![Eventhouse Creation Dialog](images/eventhouse-creation-dialog.png)
*Screenshot: New Eventhouse dialog with name field*

5. Wait for the Eventhouse to be provisioned (this may take a few moments)

![Eventhouse Provisioning](images/eventhouse-provisioning.png)
*Screenshot: Eventhouse provisioning in progress*
## Step 3: Create an Event House

![Eventhouse View](images/eventhouse-view.png)
*Screenshot: Eventhouse interface with "+ New KQL Database" button*

3. Provide a name for your database (e.g., "SalesDB")
4. Click **Create**

![KQL Database Creation](images/kql-database-creation.png)
*Screenshot: New KQL Database dialog*

5. The KQL Database will be created and ready for use

![KQL Database Ready](images/kql-database-ready.png)
*Screenshot: KQL Database successfully created and displayed*tems
3. Provide a name for your Eventhouse (e.g., "SalesDemoEventhouse")
4. Click **Create**
5. Wait for the Eventhouse to be provisioned (this may take a few moments)

## Step 4: Create a KQL Database

1. Once the Eventhouse is created, you'll be automatically directed to it
2. In the Eventhouse view, click **+ New KQL Database**
3. Provide a name for your database (e.g., "SalesDB")
4. Click **Create**
5. The KQL Database will be created and ready for use

## Next Steps

After creating your KQL Database, you'll need to:
- Create the required tables (SalesStream, Inventory, InventoryAdjustments, PurchaseOrders)
- Configure table schemas
- Set up data ingestion
- Configure authentication and connection strings

*(Additional setup instructions will be provided)*

---

**Note:** Keep track of your Fabric endpoint URL and database name - you'll need these for configuring the application's environment variables.
