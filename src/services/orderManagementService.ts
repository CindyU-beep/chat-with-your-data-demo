import { getFabricService } from '../lib/fabric';
import { PurchaseOrder, InventoryMaster, Supplier } from '../lib/types';

// Demo suppliers for the system
const DEMO_SUPPLIERS: Supplier[] = [
  {
    id: 'SUP001',
    name: 'Valio Oy',
    contactEmail: 'orders@valio.fi',
    contactPhone: '+358-10-381-3000',
    leadTimeDays: 2,
    reliabilityScore: 98,
    categories: ['Dairy', 'Beverages', 'Groceries']
  },
  {
    id: 'SUP002',
    name: 'Fazer Group',
    contactEmail: 'sales@fazer.com',
    contactPhone: '+358-10-661-1000',
    leadTimeDays: 2,
    reliabilityScore: 97,
    categories: ['Bakery', 'Confectionery', 'Groceries']
  },
  {
    id: 'SUP003',
    name: 'Paulig Group',
    contactEmail: 'procurement@paulig.com',
    contactPhone: '+358-9-176-71',
    leadTimeDays: 3,
    reliabilityScore: 95,
    categories: ['Coffee', 'Beverages', 'Groceries']
  },
  {
    id: 'SUP004',
    name: 'Atria Finland',
    contactEmail: 'orders@atria.fi',
    contactPhone: '+358-3-3844-300',
    leadTimeDays: 3,
    reliabilityScore: 93,
    categories: ['Meat', 'Groceries']
  }
];

export class OrderManagementService {
  private suppliers: Supplier[] = DEMO_SUPPLIERS;

  constructor() {
    console.log('📦 Order Management Service initialized');
  }

  /**
   * Create a new purchase order and store it in Fabric
   */
  async createPurchaseOrder(params: {
    productName: string;
    productCode?: string;
    quantity: number;
    reasonCode: string;
    priority?: 'low' | 'medium' | 'high' | 'critical';
    notes?: string;
  }): Promise<PurchaseOrder> {
    const { productName, productCode, quantity, reasonCode, priority = 'medium', notes = '' } = params;
    
    // Find appropriate supplier (for demo, just use the first one that matches categories)
    const supplier = this.findSupplierForProduct(productName);
    
    // Generate order details
    const orderId = `PO-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    const unitCost = await this.estimateUnitCost(productName);
    const totalCost = Math.round(unitCost * quantity * 100) / 100;
    const orderDate = new Date();
    const expectedDeliveryDate = new Date();
    expectedDeliveryDate.setDate(orderDate.getDate() + supplier.leadTimeDays);

    const purchaseOrder: PurchaseOrder = {
      orderId,
      productName,
      productCode: productCode || this.generateProductCode(productName),
      quantity,
      unitCost,
      totalCost,
      supplierId: supplier.id,
      supplierName: supplier.name,
      orderDate,
      expectedDeliveryDate,
      status: 'pending',
      priority,
      reasonCode,
      createdBy: 'ReorderingAgent',
      notes
    };

    // Store in Fabric PurchaseOrders table
    await this.storePurchaseOrderInFabric(purchaseOrder);
    
    console.log(`✅ Purchase order created: ${orderId} for ${quantity}x ${productName}`);
    
    // Process order immediately (removed artificial delay)
    this.processOrder(orderId);

    return purchaseOrder;
  }

  /**
   * Store purchase order in Fabric PurchaseOrders table
   */
  private async storePurchaseOrderInFabric(order: PurchaseOrder): Promise<void> {
    try {
      console.log(`📝 Storing purchase order ${order.orderId} in Fabric...`);
      
      // Use relative URL - proxy will be handled by Vite dev server
      const response = await fetch('/api/fabric/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          table: 'PurchaseOrders',
          rows: [{
            OrderId: order.orderId,
            ProductName: order.productName,
            ProductCode: order.productCode,
            Quantity: order.quantity,
            UnitCost: order.unitCost,
            TotalCost: order.totalCost,
            SupplierId: order.supplierId,
            SupplierName: order.supplierName,
            OrderDate: order.orderDate instanceof Date ? order.orderDate.toISOString() : order.orderDate,
            ExpectedDeliveryDate: order.expectedDeliveryDate instanceof Date ? order.expectedDeliveryDate.toISOString() : order.expectedDeliveryDate,
            ActualDeliveryDate: order.actualDeliveryDate ? (order.actualDeliveryDate instanceof Date ? order.actualDeliveryDate.toISOString() : order.actualDeliveryDate) : null,
            Status: order.status,
            Priority: order.priority,
            ReasonCode: order.reasonCode,
            CreatedBy: order.createdBy,
            Notes: order.notes || ''
          }]
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`❌ Failed to store purchase order - Status: ${response.status}`, errorText);
        throw new Error(`Failed to store purchase order: ${response.status} - ${errorText}`);
      }

      const result = await response.json();
      console.log(`✅ Purchase order ${order.orderId} stored in Fabric successfully:`, result);
    } catch (error) {
      console.error('❌ Failed to store purchase order in Fabric:', error);
      // Don't throw - allow the order to exist locally even if Fabric storage fails
      console.warn('⚠️ Purchase order will only exist locally, not in Fabric');
    }
  }

  /**
   * Process an order (simulate order lifecycle)
   */
  private async processOrder(orderId: string): Promise<void> {
    try {
      console.log(`🔄 Processing order ${orderId}...`);
      
      // Update order status to processing (removed artificial delay)
      await this.updateOrderStatus(orderId, 'processing');
      
      // Simulate shipping delay
      setTimeout(async () => {
        await this.updateOrderStatus(orderId, 'shipped');
        
        // Simulate delivery delay
        setTimeout(async () => {
          await this.deliverOrder(orderId);
        }, 5000);
      }, 4000);
      
    } catch (error) {
      console.error(`❌ Failed to process order ${orderId}:`, error);
      await this.updateOrderStatus(orderId, 'cancelled');
    }
  }

  /**
   * Mark order as delivered and update inventory
   */
  private async deliverOrder(orderId: string): Promise<void> {
    try {
      // Get order details
      const order = await this.getOrderById(orderId);
      if (!order) {
        throw new Error(`Order ${orderId} not found`);
      }

      // Update order status
      await this.updateOrderStatus(orderId, 'delivered', new Date());
      
      // Inventory adjustment is tracked through the reordering service snapshot
      console.log(`✅ Order ${orderId} delivered - ${order.quantity}x ${order.productName} added to inventory`);
    } catch (error) {
      console.error(`❌ Failed to deliver order ${orderId}:`, error);
    }
  }

  /**
   * Update order status in Fabric
   */
  private async updateOrderStatus(
    orderId: string, 
    status: PurchaseOrder['status'], 
    deliveryDate?: Date
  ): Promise<void> {
    try {
      // In a real system, you'd update the record in place
      // For this demo, we'll just log the status change
      console.log(`📋 Order ${orderId} status updated to: ${status.toUpperCase()}`);
      
      if (deliveryDate) {
        console.log(`📅 Delivery date recorded: ${deliveryDate.toISOString()}`);
      }
    } catch (error) {
      console.error('❌ Failed to update order status:', error);
    }
  }

  /**
   * Get order by ID from Fabric
   */
  private async getOrderById(orderId: string): Promise<PurchaseOrder | null> {
    try {
      const fabricService = getFabricService();
      
      const query = `
        PurchaseOrders
        | where OrderId == "${orderId}"
        | take 1
      `;
      
      const results = await fabricService.executeKQLQuery(query);
      
      if (results.length === 0) {
        return null;
      }

      const row = results[0];
      return {
        orderId: row.OrderId,
        productName: row.ProductName,
        productCode: row.ProductCode,
        quantity: row.Quantity,
        unitCost: row.UnitCost,
        totalCost: row.TotalCost,
        supplierId: row.SupplierId,
        supplierName: row.SupplierName,
        orderDate: row.OrderDate,
        expectedDeliveryDate: row.ExpectedDeliveryDate,
        actualDeliveryDate: row.ActualDeliveryDate || undefined,
        status: row.Status,
        priority: row.Priority,
        reasonCode: row.ReasonCode,
        createdBy: row.CreatedBy,
        notes: row.Notes
      };
    } catch (error) {
      console.error('❌ Failed to get order by ID:', error);
      return null;
    }
  }

  /**
   * Get recent purchase orders
   */
  async getRecentOrders(hours: number = 24): Promise<PurchaseOrder[]> {
    try {
      const fabricService = getFabricService();
      
      const query = `
      PurchaseOrders
      | extend _OrderDate = column_ifexists('OrderDate', datetime(null))
      | where isnotnull(_OrderDate) and _OrderDate >= ago(${hours}h)
      | order by _OrderDate desc
      `;
      const results = await fabricService.executeKQLQuery(query);
      
      return results.map(row => ({
        orderId: row.OrderId,
        productName: row.ProductName,
        productCode: row.ProductCode,
        quantity: row.Quantity,
        unitCost: row.UnitCost,
        totalCost: row.TotalCost,
        supplierId: row.SupplierId,
        supplierName: row.SupplierName,
        orderDate: row.OrderDate,
        expectedDeliveryDate: row.ExpectedDeliveryDate,
        actualDeliveryDate: row.ActualDeliveryDate || undefined,
        status: row.Status,
        priority: row.Priority,
        reasonCode: row.ReasonCode,
        createdBy: row.CreatedBy,
        notes: row.Notes
      }));
    } catch (error) {
      console.error('❌ Failed to get recent orders:', error);
      // If table doesn't exist, return empty array instead of failing
      if (error.message && error.message.includes('Failed to resolve table')) {
        console.warn('⚠️ PurchaseOrders table does not exist yet - returning empty results');
        return [];
      }
      return [];
    }
  }

  /**
   * Initialize inventory master data for common products
   */
  async initializeInventoryData(): Promise<void> {
    const commonProducts = [
      { name: 'Valio Lactose-Free Milk 1L', category: 'Dairy', minStock: 25, maxStock: 150, unitCost: 1.49 },
      { name: 'Fazer Rye Bread', category: 'Bakery', minStock: 15, maxStock: 100, unitCost: 2.99 },
      { name: 'Paulig Presidentti Coffee 500g', category: 'Beverages', minStock: 20, maxStock: 120, unitCost: 4.99 },
      { name: 'Apples 1kg', category: 'Produce', minStock: 30, maxStock: 180, unitCost: 2.49 },
      { name: 'Coca-Cola 1.5L', category: 'Beverages', minStock: 30, maxStock: 200, unitCost: 1.79 },
      { name: 'Fazer Blue Chocolate 200g', category: 'Confectionery', minStock: 18, maxStock: 110, unitCost: 3.49 },
      { name: 'Atria Chicken Fillet 1kg', category: 'Meat', minStock: 12, maxStock: 80, unitCost: 8.99 },
      { name: 'Rainbow Salmon Fillet 500g', category: 'Fish', minStock: 12, maxStock: 80, unitCost: 9.99 }
    ];

    for (const product of commonProducts) {
      await this.ensureProductInInventory(product);
    }
  }

  /**
   * Ensure a product exists in the inventory master table
   */
  private async ensureProductInInventory(product: {
    name: string;
    category: string;
    minStock: number;
    maxStock: number;
    unitCost: number;
  }): Promise<void> {
    try {
      const supplier = this.findSupplierForProduct(product.name);
      const productId = `PROD-${product.name.replace(/\s+/g, '-').toUpperCase()}`;
      const productCode = this.generateProductCode(product.name);

      // For demo purposes, we'll assume starting stock is somewhere between min and max
      const currentStock = Math.floor(product.minStock + (product.maxStock - product.minStock) * 0.6);

      const inventoryItem: InventoryMaster = {
        productId,
        productName: product.name,
        productCode,
        category: product.category,
        currentStock,
        minStock: product.minStock,
        maxStock: product.maxStock,
        unitCost: product.unitCost,
        supplierId: supplier.id,
        supplierName: supplier.name,
        leadTimeDays: supplier.leadTimeDays,
        lastUpdated: new Date(),
        createdDate: new Date(),
        isActive: true
      };

      console.log(`📋 Initialized inventory master for: ${product.name}`);
    } catch (error) {
      console.error(`❌ Failed to initialize inventory master for ${product.name}:`, error);
    }
  }

  /**
   * Find supplier for a product (demo logic)
   */
  private findSupplierForProduct(productName: string): Supplier {
    const productLower = productName.toLowerCase();
    
    if (productLower.includes('milk') || productLower.includes('valio') || productLower.includes('dairy') || productLower.includes('butter')) {
      return this.suppliers.find(s => s.categories.includes('Dairy')) || this.suppliers[0];
    } else if (productLower.includes('fazer') || productLower.includes('bread') || productLower.includes('chocolate') || productLower.includes('roll')) {
      return this.suppliers.find(s => s.categories.includes('Bakery')) || this.suppliers[1];
    } else if (productLower.includes('coffee') || productLower.includes('paulig')) {
      return this.suppliers.find(s => s.categories.includes('Coffee')) || this.suppliers[2];
    } else if (productLower.includes('chicken') || productLower.includes('meat') || productLower.includes('atria')) {
      return this.suppliers.find(s => s.categories.includes('Meat')) || this.suppliers[3];
    } else {
      return this.suppliers[0];
    }
  }

  /**
   * Estimate unit cost for a product (demo logic)
   */
  private async estimateUnitCost(productName: string): Promise<number> {
    const fabricService = getFabricService();
    
    try {
      // Try to get average unit price from recent sales
      const query = `
        SalesStream
        | where ProductName == "${productName}"
        | where TimeGenerated > ago(30d)
        | summarize AvgPrice = avg(UnitPrice)
      `;
      
      const result = await fabricService.executeKQLQuery(query);
      if (result.length > 0 && result[0].AvgPrice) {
        return Math.round(result[0].AvgPrice * 100) / 100;
      }
    } catch (error) {
      console.warn(`⚠️ Could not fetch unit cost for ${productName}:`, error);
    }
    
    // If not found in sales data, return default wholesale estimate
    console.log(`💰 Using default unit cost (€5.00) for ${productName}`);
    return 5.00;
  }

  /**
   * Generate product code from product name
   */
  private generateProductCode(productName: string): string {
    return productName
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .substring(0, 8)
      .padEnd(6, '0');
  }

  /**
   * Get suppliers
   */
  getSuppliers(): Supplier[] {
    return [...this.suppliers];
  }
}

// Singleton instance
let orderManagementServiceInstance: OrderManagementService | null = null;

export function getOrderManagementService(): OrderManagementService {
  if (!orderManagementServiceInstance) {
    orderManagementServiceInstance = new OrderManagementService();
  }
  return orderManagementServiceInstance;
}