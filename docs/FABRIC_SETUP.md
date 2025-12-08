# Microsoft Fabric Setup Guide

This guide walks you through setting up Microsoft Fabric Event House for the chat-with-your-data demo application.

## Prerequisites

- Microsoft Fabric account with appropriate permissions
- Access to create workspaces and Event Houses

## Step 1: Access Microsoft Fabric Portal

1. Navigate to [Microsoft Fabric Portal](https://app.fabric.microsoft.com/)
2. Sign in with your Microsoft account
3. Ensure you have the necessary permissions to create resources

![Fabric Portal Home](images/fabric-step-1.png)

## Step 2: Create a Workspace

1. In the left navigation panel, click on **Workspaces**
2. Click **+ New workspace**

![Create Workspace Button](images/fabric-step-2.png)

3. Provide a name for your workspace (e.g., "SalesDemo")
4. Configure workspace settings as needed
5. Click **Apply** to create the workspace


![Create Eventhouse Menu](images/fabric-step-3.png)

3. Provide a name for your Eventhouse (e.g., "SalesDemoEventhouse")
4. Click **Create**

5. Wait for the Eventhouse to be provisioned (this may take a few moments)

## Step 5: Create Tables in Your KQL Database

After your Eventhouse is created, you need to set up the database schema by creating the required tables.

### 5.1 Access the KQL Query Editor

1. In your Eventhouse, locate and click on your KQL Database
2. Click on the **Query** button or navigate to the query editor
3. You should see a query interface where you can execute KQL commands

![Eventhouse Query Editor](images/fabric-step-4.png)

### 5.2 Create the Required Tables

Copy and paste the following KQL script into the query editor. This will create all four required tables: Inventory, SalesStream, PurchaseOrders, and InventoryAdjustments.

```kql
// Create Inventory table
.create table Inventory (
    StoreId: string,
    ProductCode: string,
    ProductName: string,
    Category: string,
    CurrentStock: int,
    MinStock: int,
    MaxStock: int,
    UnitPrice: decimal,
    LastUpdated: datetime
)

// Create SalesStream table
.create table SalesStream (
    TransactionId: string,
    ProductCode: string,
    ProductName: string,
    UnitPrice: decimal,
    Quantity: int,
    TotalAmount: decimal,
    StoreId: string,
    Category: string,
    TimeGenerated: datetime
)

// Create PurchaseOrders table
.create table PurchaseOrders (
    orderId: string,
    productName: string,
    productCode: string,
    quantity: int,
    unitCost: real,
    totalCost: real,
    supplierId: string,
    supplierName: string,
    orderDate: datetime,
    expectedDeliveryDate: datetime,
    actualDeliveryDate: datetime,
    status: string,
    priority: string,
    reasonCode: string,
    createdBy: string,
    notes: string
)

// Create InventoryAdjustments table
.create table InventoryAdjustments (
    AdjustmentId: string,        // idempotency key (e.g., sale )TransactionId)
    Timestamp: datetime,         // when the sale happened
    StoreId: string,             // e.g., MUN-GER
    ProductCode: string,         // matches Inventory.ProductCode
    ProductName: string,         // optional convenience for joins/inspection
    DeltaQuantity: int          // negative for sales (e.g., -1)
)

// Create materialized view for deduplication
.create-or-alter materialized-view InventoryAdjustments_Dedup on table InventoryAdjustments
{
    InventoryAdjustments
    | summarize arg_max(Timestamp, *) by AdjustmentId
}
```

### 5.3 Execute the Script

1. Click the **Run** button to execute the script
2. Wait for all commands to complete successfully
3. Verify that you see success messages for each `.create table` command
4. You should now see all four tables listed in your database schema

![Eventhouse Create Tables](images/fabric-step-5.png)

### 5.4 Verify Table Creation

To verify that all tables were created successfully, run this query:

```kql
.show tables
```

You should see the following tables in the output:
- Inventory
- SalesStream
- PurchaseOrders
- InventoryAdjustments
- InventoryAdjustments_Dedup (materialized view)

## Step 6: Ingest Sample Data into Tables

Now that your tables are created, you need to populate them with initial data. This step uses sample data based on a hardware store retail scenario, but you can customize this for your own retail brand.

### 6.1 Customize for Your Brand (Optional)

**💡 Pro Tip:** You can use GitHub Copilot or other AI assistants to generate synthetic data tailored to your specific retail business. Simply modify the KQL `.ingest inline` statements below to match your brand:

- **For a clothing store:** Generate product names like "Designer Jeans", "Cotton T-Shirt", "Leather Jacket"
- **For a grocery store:** Use items like "Organic Apples", "Whole Wheat Bread", "Almond Milk"
- **For an electronics store:** Create products like "Wireless Headphones", "4K Monitor", "Gaming Mouse"

When customizing, provide your AI assistant with:
- Your store brand name, url and locations
- Product categories relevant to your business
- Typical price ranges for your products
- Store identifiers (e.g., "STORENAME-CITY" format)

### 6.2 Ingest Inventory Data

Copy and paste the following KQL script to populate the Inventory table with initial stock data:

```kql
.ingest inline into table Inventory <|
HB-HAM,WZ001,Bosch Akkuschrauber PSR 18,Werkzeuge,45,10,100,89.99,2025-08-11T08:00:00Z
HB-MUC,BF001,Holzschrauben 4x40mm (100 Stk),Befestigung,200,50,400,12.99,2025-08-11T08:00:00Z
HB-BER,MB002,Dispersionsfarbe weiß 10L,Malerbedarf,30,10,80,39.99,2025-08-11T08:00:00Z
HB-KOL,EL003,Kabeltrommel 25m,Elektro,15,6,40,45.99,2025-08-11T08:00:00Z
HB-STU,WZ002,Makita Schlagbohrmaschine,Werkzeuge,10,2,20,149.99,2025-08-11T08:00:00Z
HB-DUS,BF003,Dübel Fischer S8,Befestigung,300,80,500,8.99,2025-08-11T08:00:00Z
HB-HAM,MB001,Farbrolle 18cm,Malerbedarf,100,20,200,7.49,2025-08-11T08:00:00Z
HB-MUC,WZ003,Hammer 500g,Werkzeuge,40,10,120,24.99,2025-08-11T08:00:00Z
HB-BER,EL001,Isolierband schwarz,Elektro,150,40,300,4.99,2025-08-11T08:00:00Z
HB-KOL,BF002,Spax Universalschrauben,Befestigung,120,30,250,18.49,2025-08-11T08:00:00Z
```

**Note:** This sample data represents a hardware store chain with locations in Hamburg (HB-HAM), Munich (HB-MUC), Berlin (HB-BER), Cologne (HB-KOL), Stuttgart (HB-STU), and Düsseldorf (HB-DUS).

### 6.3 Ingest Sales Stream Data

Copy and paste the following KQL script to populate the SalesStream table with transaction history:

```kql
.ingest inline into table SalesStream <|
TXN001,WZ001,Bosch Akkuschrauber PSR 18,89.99,35,3149.65,HB-HAM,Werkzeuge,2025-08-11T09:15:00Z
TXN002,BF001,Holzschrauben 4x40mm (100 Stk),12.99,150,1948.50,HB-MUC,Befestigung,2025-08-11T09:22:00Z
TXN003,MB002,Dispersionsfarbe weiß 10L,39.99,20,799.80,HB-BER,Malerbedarf,2025-08-11T09:28:00Z
TXN004,EL003,Kabeltrommel 25m,45.99,9,413.91,HB-KOL,Elektro,2025-08-11T09:35:00Z
TXN005,WZ002,Makita Schlagbohrmaschine,149.99,8,1199.92,HB-STU,Werkzeuge,2025-08-11T09:41:00Z
TXN006,BF003,Dübel Fischer S8,8.99,220,1977.80,HB-DUS,Befestigung,2025-08-11T09:47:00Z
TXN007,MB001,Farbrolle 18cm,7.49,80,599.20,HB-HAM,Malerbedarf,2025-08-11T09:53:00Z
TXN008,WZ003,Hammer 500g,24.99,30,749.70,HB-MUC,Werkzeuge,2025-08-11T10:02:00Z
TXN009,EL001,Isolierband schwarz,4.99,110,548.90,HB-BER,Elektro,2025-08-11T10:08:00Z
TXN010,BF002,Spax Universalschrauben,18.49,90,1664.10,HB-KOL,Befestigung,2025-08-11T10:15:00Z
TXN011,WZ001,Bosch Akkuschrauber PSR 18,89.99,5,449.95,HB-HAM,Werkzeuge,2025-08-11T10:20:00Z
TXN012,BF001,Holzschrauben 4x40mm (100 Stk),12.99,10,129.90,HB-MUC,Befestigung,2025-08-11T10:25:00Z
TXN013,MB002,Dispersionsfarbe weiß 10L,39.99,5,199.95,HB-BER,Malerbedarf,2025-08-11T10:30:00Z
TXN014,EL003,Kabeltrommel 25m,45.99,3,137.97,HB-KOL,Elektro,2025-08-11T10:35:00Z
TXN015,WZ002,Makita Schlagbohrmaschine,149.99,2,299.98,HB-STU,Werkzeuge,2025-08-11T10:40:00Z
TXN016,BF003,Dübel Fischer S8,8.99,30,269.70,HB-DUS,Befestigung,2025-08-11T10:45:00Z
TXN017,MB001,Farbrolle 18cm,7.49,10,74.90,HB-HAM,Malerbedarf,2025-08-11T10:50:00Z
TXN018,WZ003,Hammer 500g,24.99,5,124.95,HB-MUC,Werkzeuge,2025-08-11T10:55:00Z
TXN019,EL001,Isolierband schwarz,4.99,20,99.80,HB-BER,Elektro,2025-08-11T11:00:00Z
TXN020,BF002,Spax Universalschrauben,18.49,10,184.90,HB-KOL,Befestigung,2025-08-11T11:05:00Z
```
![Eventhouse Ingest Data](images/fabric-step-6.png)


**Note:** These transactions represent sales across different store locations with realistic timestamps and quantities. The sales volumes are designed to reduce inventory levels below minimum stock thresholds (CurrentStock - MinStock), which will trigger the reordering agent to automatically generate purchase orders.

### 6.4 Execute the Ingestion Scripts

1. Run the Inventory ingestion script first by clicking **Run**
2. Wait for confirmation that the data was ingested successfully
3. Run the SalesStream ingestion script and wait for confirmation
4. You should see messages indicating the number of records ingested

### 6.5 Verify Data Ingestion

To verify that your data was ingested correctly, run these queries:

**Check Inventory data:**
```kql
Inventory
| take 10
```

**Check SalesStream data:**
```kql
SalesStream
| take 10
```

**Count records in each table:**
```kql
Inventory | count
```

```kql
SalesStream | count
```

You should see:
- 10 records in the Inventory table
- 20 records in the SalesStream table

### 6.6 Understanding the Data Schema

**Inventory Table Fields:**
- `StoreId`: Store location identifier (e.g., HB-HAM for Hamburg)
- `ProductCode`: Unique product identifier
- `ProductName`: Display name of the product
- `Category`: Product category (Werkzeuge, Befestigung, Malerbedarf, Elektro)
- `CurrentStock`: Current quantity in stock
- `MinStock`: Minimum stock level before reordering
- `MaxStock`: Maximum stock capacity
- `UnitPrice`: Price per unit in decimal format
- `LastUpdated`: Last inventory update timestamp

![Eventhouse Ingest Data](images/fabric-step-7.png)


**SalesStream Table Fields:**
- `TransactionId`: Unique transaction identifier
- `ProductCode`: Product purchased (matches Inventory.ProductCode)
- `ProductName`: Name of the product
- `UnitPrice`: Price per unit at time of sale
- `Quantity`: Number of units sold
- `TotalAmount`: Total transaction value
- `StoreId`: Store where sale occurred
- `Category`: Product category
- `TimeGenerated`: Transaction timestamp

## Step 7: Connect Your Application to Fabric Eventhouse

Now that your tables are created and populated with data, you need to configure your application to connect to the Fabric Eventhouse using connection strings.

### 7.1 Retrieve Your Eventhouse Connection Details

1. In the Microsoft Fabric Portal, navigate to your Eventhouse
2. Click on your KQL Database
3. In the database overview page, locate the **Query URI** or **Connection strings** section
4. You'll need the following information:
   - **Cluster URI**: The endpoint URL for your Eventhouse (e.g., `https://yourcluster.kusto.windows.net`)
   - **Database Name**: Your KQL Database name (e.g., `SalesDemoEventhouse`)
   - **Tenant ID**: Your Microsoft Entra ID tenant ID

![Eventhouse Query URI](images/fabric-step-8.png)

### 7.2 Set Up Authentication

Microsoft Fabric Eventhouse supports several authentication methods:

**Option 1: Azure Active Directory (Entra ID) Authentication (Recommended)**
- Uses service principal or managed identity
- Best for production environments
- Requires app registration in Azure Portal

**Option 2: User Authentication**
- Uses your personal Microsoft account
- Good for development and testing
- Requires interactive login

### 7.3 Configure Environment Variables

Create or update your `.env` file in the root of your project with the following configuration:

```bash
# Fabric Eventhouse Configuration
FABRIC_CLUSTER_URI=https://yourcluster.kusto.windows.net
FABRIC_DATABASE_NAME=SalesDemoEventhouse
FABRIC_TENANT_ID=your-tenant-id-here

# Authentication (Choose one method)

# Option 1: Service Principal Authentication (Production)
FABRIC_CLIENT_ID=your-app-client-id
FABRIC_CLIENT_SECRET=your-app-client-secret

# Option 2: User Authentication (Development)
# Leave CLIENT_ID and CLIENT_SECRET empty for interactive login
```

**Important:** Never commit the `.env` file with real credentials to version control. Add it to your `.gitignore` file.

### 7.4 Update Your Application Configuration

The application uses the Fabric connection details configured in your environment variables. The configuration is handled in:

- **Server-side**: [`server/src/config/index.js`](../server/src/config/index.js)
- **Client-side**: [`src/lib/config.ts`](../src/lib/config.ts)

Example configuration structure:

```javascript
// server/src/config/index.js
export const fabricConfig = {
  clusterUri: process.env.FABRIC_CLUSTER_URI,
  databaseName: process.env.FABRIC_DATABASE_NAME,
  tenantId: process.env.FABRIC_TENANT_ID,
  clientId: process.env.FABRIC_CLIENT_ID,
  clientSecret: process.env.FABRIC_CLIENT_SECRET
};
```

### 7.5 Create an Azure App Registration (For Service Principal Auth)

**💡 Note:** If you used Terraform to deploy your infrastructure (see [`terraform/README.md`](../terraform/README.md)), the Service Principal and credentials are already created and available in your `.env` file. Skip to Step 7.6 to grant database permissions.

If creating manually, follow these steps:

1. Navigate to [Azure Portal](https://portal.azure.com)
2. Go to **Azure Active Directory** > **App registrations**
3. Click **+ New registration**
4. Provide a name (e.g., "SalesDemoApp")
5. Select supported account types
6. Click **Register**
7. Copy the **Application (client) ID** and **Directory (tenant) ID**
8. Go to **Certificates & secrets** > **+ New client secret**
9. Add a description and expiration period
10. Click **Add** and copy the secret value immediately

### 7.6 Grant Database Permissions (Required)

**⚠️ Important:** This step is **required** even if you used Terraform. Database permissions cannot be set via Terraform and must be granted manually using KQL commands.

After creating the app registration (or using Terraform), you need to grant it access to your Fabric database:

1. In the Fabric Portal, go to your KQL Database
2. Open the Query editor
3. Run the following KQL command to grant viewer permissions:

```kql
.add database YourDatabaseName viewers ('aadapp=YOUR_CLIENT_ID;YOUR_TENANT_ID')
```

For write permissions (if needed for ingestion):

```kql
.add database YourDatabaseName ingestors ('aadapp=YOUR_CLIENT_ID;YOUR_TENANT_ID')
```

Replace:
- `YourDatabaseName` with your actual database name
- `YOUR_CLIENT_ID` with the Application (client) ID from Step 7.5
- `YOUR_TENANT_ID` with your Directory (tenant) ID

### 7.7 Test Your Connection

After configuring the connection strings, test the connection:

**Using the application:**

1. Start your development server:
```bash
npm run dev
```

2. Navigate to the application in your browser
3. Try fetching sales data or inventory information
4. Check the browser console and server logs for any connection errors

**Using KQL Query:**

You can also test the connection directly from your Fabric Query editor:

```kql
// Test query to verify connection and data
SalesStream
| summarize TotalSales = sum(TotalAmount), TransactionCount = count() by StoreId
| order by TotalSales desc
```

### 7.8 Troubleshooting Connection Issues

If you encounter connection problems:

1. **Verify credentials**: Double-check all environment variables are set correctly
2. **Check permissions**: Ensure your app/user has proper database access
3. **Validate URI**: Confirm the cluster URI is correct and accessible
4. **Review logs**: Check application logs for detailed error messages
5. **Network access**: Ensure your network allows connections to Azure Fabric endpoints
6. **Token expiration**: If using service principal, verify the client secret hasn't expired

**Common Error Messages:**

- `Authentication failed`: Check client ID, secret, and tenant ID
- `Database not found`: Verify database name spelling and case sensitivity
- `Insufficient permissions`: Grant appropriate roles in Step 7.6
- `Network timeout`: Check firewall rules and network connectivity

### 7.9 Connection String Format Reference

For manual connections or alternative tools, here's the connection string format:

```
Data Source=https://yourcluster.kusto.windows.net;Initial Catalog=YourDatabaseName;AAD Federated Security=True
```

With service principal:
```
Data Source=https://yourcluster.kusto.windows.net;Initial Catalog=YourDatabaseName;AAD Federated Security=True;Application Client Id=YOUR_CLIENT_ID;Application Key=YOUR_CLIENT_SECRET;Authority Id=YOUR_TENANT_ID
```

---

## ✅ Setup Complete!

Your Microsoft Fabric Eventhouse is now fully configured and connected to your application. You have:

- ✓ Created your Workspace and Eventhouse
- ✓ Set up KQL Database with all required tables
- ✓ Ingested sample inventory and sales data
- ✓ Configured application connection strings
- ✓ Granted necessary database permissions

**You're ready to start using the chat-with-your-data demo!** Run `npm run dev` to launch the application and start exploring your data.

---

## Next Steps

After successfully connecting your application to Fabric Eventhouse:
- Test all CRUD operations (Create, Read, Update, Delete)
- Set up monitoring and logging for database queries
- Configure rate limiting and query optimization
- Implement error handling for connection failures
- Set up continuous data ingestion pipelines
- Monitor query performance and optimize as needed
- Deploy your application to production environment

