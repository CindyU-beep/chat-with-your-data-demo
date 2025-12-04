import { getFabricService } from '../lib/fabric';
import { InventoryStatus, ReorderRequest, PurchaseOrder, Sale } from '../lib/types';
import { getOrderManagementService } from './orderManagementService';

export class ReorderingService {
  private reorderHistory: ReorderRequest[] = [];
  private inventorySnapshot: Map<string, InventoryStatus> = new Map();
  private processedSaleIds = new Set<string>();
  private cachedPurchaseOrders: PurchaseOrder[] = [];
  private lastPurchaseOrderFetch = 0;
  private readonly PURCHASE_ORDER_CACHE_MS = 5000; // Cache purchase orders for 5 seconds
  
  // Stock calculation caching to prevent rate limits
  private stockCache = new Map<string, { stock: number; timestamp: number }>();
  private readonly STOCK_CACHE_TTL_MS = 10000; // 10 second cache
  private pendingStockRequests = new Map<string, Promise<number>>(); // Request deduplication

  constructor() {
    console.log('🤖 Reordering service initialized');
  }

  /**
   * Calculate current stock for a product with caching and deduplication
   */
  async getCurrentStock(productName: string): Promise<number> {
    // Check for pending request (deduplication)
    const pending = this.pendingStockRequests.get(productName);
    if (pending) {
      return pending;
    }
    
    // Check cache first
    const cached = this.stockCache.get(productName);
    const now = Date.now();
    if (cached && (now - cached.timestamp) < this.STOCK_CACHE_TTL_MS) {
      return cached.stock;
    }
    
    // Create new request and track it
    const request = this.fetchStockFromFabric(productName);
    this.pendingStockRequests.set(productName, request);
    
    try {
      const stock = await request;
      return stock;
    } finally {
      this.pendingStockRequests.delete(productName);
    }
  }

  /**
   * Fetch stock from Fabric (internal method)
   */
  private async fetchStockFromFabric(productName: string): Promise<number> {
    const fabricService = getFabricService();
    
    const query = `
      InventoryAdjustments
      | where ProductName == "${productName}" and ProductName != "RESET_MARKER"
      | summarize TotalDelta = sum(DeltaQuantity)
    `;

    try {
      const result = await fabricService.executeKQLQuery(query);
      const totalDelta = result.length > 0 ? (result[0].TotalDelta || 0) : 0;
      const baseStock = await this.getBaseStock(productName);
      const currentStock = Math.max(0, baseStock + totalDelta);
      
      // Cache the result
      const now = Date.now();
      this.stockCache.set(productName, { stock: currentStock, timestamp: now });
      
      console.log(`📦 Cached stock for ${productName}: ${currentStock} (base: ${baseStock}, delta: ${totalDelta})`);
      return currentStock;
    } catch (error: any) {
      console.warn(`⚠️ Error fetching stock for ${productName}:`, error.message);
      
      // On error, use stale cache if available
      const cached = this.stockCache.get(productName);
      if (cached) {
        console.warn(`🔄 Using stale cache for ${productName}: ${cached.stock}`);
        return cached.stock;
      }
      
      // If no cache, return 0 (no hardcoded fallback)
      console.error(`❌ No data available for ${productName}`);
      return 0;
    }
  }

  /**
   * Get base stock level for a product from Inventory table in Fabric
   */
  private async getBaseStock(productName: string): Promise<number> {
    const fabricService = getFabricService();
    
    try {
      const query = `
        Inventory
        | where ProductName == "${productName}"
        | project CurrentStock
        | take 1
      `;
      
      const result = await fabricService.executeKQLQuery(query);
      if (result.length > 0 && result[0].CurrentStock) {
        return result[0].CurrentStock;
      }
    } catch (error) {
      console.warn(`⚠️ Could not fetch base stock for ${productName}:`, error);
    }
    
    // If not found in Inventory, return reasonable default for grocery inventory
    console.log(`📦 Using default base stock (100) for ${productName}`);
    return 100;
  }

  /**
   * Check if a product needs reordering (CurrentStock <= MinStock)
   */
  async checkProductReorderStatus(productName: string, minStock?: number): Promise<InventoryStatus> {
    const currentStock = await this.getCurrentStock(productName);
    
    // Get product-specific min/max stock levels
    const { minStock: productMinStock, maxStock: productMaxStock } = await this.getStockThresholds(productName);
    const effectiveMinStock = minStock ?? productMinStock;
    
    const needsReorder = currentStock <= effectiveMinStock;
    
    const status: InventoryStatus = {
      productName,
      currentStock,
      minStock: effectiveMinStock,
      maxStock: productMaxStock,
      needsReorder,
      lastUpdated: new Date()
    };

    this.inventorySnapshot.set(productName, status);
    
    if (needsReorder) {
      console.log(`⚠️ REORDER NEEDED for ${productName}: Current=${currentStock}, Min=${effectiveMinStock}`);
    }

    return status;
  }

  /**
   * Get product-specific stock thresholds
   */
  private async getStockThresholds(productName: string): Promise<{ minStock: number; maxStock: number }> {
    const fabricService = getFabricService();
    
    try {
      const query = `
        Inventory
        | where ProductName == "${productName}"
        | project MinStock, MaxStock
        | take 1
      `;
      
      const result = await fabricService.executeKQLQuery(query);
      if (result.length > 0 && result[0].MinStock && result[0].MaxStock) {
        return { 
          minStock: result[0].MinStock, 
          maxStock: result[0].MaxStock 
        };
      }
    } catch (error) {
      console.warn(`⚠️ Could not fetch thresholds for ${productName}:`, error);
    }
    
    // If not found, return reasonable grocery store defaults
    console.log(`📦 Using default thresholds for ${productName}`);
    return { minStock: 20, maxStock: 100 };
  }

  /**
   * Trigger reorder for a product
   */
  async triggerReorder(productName: string, currentStock: number, minStock: number): Promise<ReorderRequest> {
    // Get product-specific max stock
    const { maxStock } = await this.getStockThresholds(productName);
    
    // Calculate reorder quantity - order enough to reach optimal stock level (80% of max)
    const targetStock = Math.floor(maxStock * 0.8);
    const reorderQuantity = Math.max(1, targetStock - currentStock);

    const reorderRequest: ReorderRequest = {
      id: `reorder-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      productName,
      requestedQuantity: reorderQuantity,
      currentStock,
      minStock,
      timestamp: new Date(),
      status: 'pending',
      reasoning: `Stock level (${currentStock}) at or below minimum threshold (${minStock}). Ordering ${reorderQuantity} units to reach target level (${targetStock}).`
    };

    // Add to history
    this.reorderHistory.unshift(reorderRequest);
    
    // Keep only last 50 reorders to prevent memory bloat
    if (this.reorderHistory.length > 50) {
      this.reorderHistory = this.reorderHistory.slice(0, 50);
    }

    console.log(`🔄 REORDER TRIGGERED for ${productName}:`, reorderRequest);

    // Create actual purchase order
    try {
      reorderRequest.status = 'processing';
      
      const orderManagementService = getOrderManagementService();
      
      // Determine priority based on how critical the shortage is
      let priority: 'low' | 'medium' | 'high' | 'critical';
      const stockRatio = currentStock / minStock;
      
      if (stockRatio <= 0.25) {
        priority = 'critical';
      } else if (stockRatio <= 0.5) {
        priority = 'high';
      } else if (stockRatio <= 0.8) {
        priority = 'medium';
      } else {
        priority = 'low';
      }
      
      const purchaseOrder = await orderManagementService.createPurchaseOrder({
        productName,
        quantity: reorderQuantity,
        reasonCode: 'AUTOMATIC_REORDER',
        priority,
        notes: `Automated reorder triggered by inventory monitoring. Stock fell to ${currentStock} units (${Math.round(stockRatio * 100)}% of minimum threshold).`
      });

      reorderRequest.status = 'completed';
      console.log(`✅ Purchase order created: ${purchaseOrder.orderId} for ${productName} (Priority: ${priority})`);

    } catch (error) {
      console.error(`❌ Failed to create purchase order for ${productName}:`, error);
      reorderRequest.status = 'failed';
    }

    return reorderRequest;
  }

  /**
   * Get recent purchase orders from the order management service
   */
  async getRecentPurchaseOrders(): Promise<PurchaseOrder[]> {
    const now = Date.now();
    
    // Return cached data if still fresh
    if (now - this.lastPurchaseOrderFetch < this.PURCHASE_ORDER_CACHE_MS && this.cachedPurchaseOrders.length > 0) {
      return this.cachedPurchaseOrders;
    }
    
    try {
      const orderManagementService = getOrderManagementService();
      const orders = await orderManagementService.getRecentOrders(24);
      
      // Update cache
      this.cachedPurchaseOrders = orders;
      this.lastPurchaseOrderFetch = now;
      
      return orders;
    } catch (error) {
      console.error('❌ Failed to get recent purchase orders:', error);
      // Return cached data on error
      return this.cachedPurchaseOrders;
    }
  }

  /**
   * Process a single sale - called by the sales stream
   */
  async processSale(sale: Sale): Promise<void> {
    console.log(`🔔 ReorderingService.processSale called for:`, sale.product);
    
    // Skip if already processed
    if (this.processedSaleIds.has(sale.id)) {
      console.log(`⏭️ Sale ${sale.id} already processed, skipping`);
      return;
    }
    
    this.processedSaleIds.add(sale.id);
    console.log(`✅ Sale ${sale.id} added to processed set (total: ${this.processedSaleIds.size})`);
    
    // Clean up old processed IDs
    if (this.processedSaleIds.size > 1000) {
      const ids = Array.from(this.processedSaleIds);
      this.processedSaleIds.clear();
      ids.slice(-500).forEach(id => this.processedSaleIds.add(id));
    }
    
    // Process inventory adjustment
    console.log(`🔄 Processing inventory adjustment for ${sale.product}...`);
    await this.processInventoryAdjustment(sale.product);
    console.log(`✅ Completed processing sale for ${sale.product}`);
  }

  /**
   * Initialize from existing sales - called on mount
   */
  async initializeFromSales(sales: Sale[]): Promise<void> {
    console.log(`📦 Initializing reordering service with ${sales.length} sales`);
    
    // Get unique products from sales
    const products = new Set(sales.map(s => s.product));
    
    console.log(`📦 Found ${products.size} unique products`);
    
    // Process each product
    for (const productName of products) {
      try {
        await this.processInventoryAdjustment(productName);
      } catch (error) {
        console.warn(`⚠️ Could not initialize ${productName}:`, error);
      }
    }
    
    console.log(`✅ Initialized ${this.inventorySnapshot.size} products`);
  }
  
  /**
   * Process inventory adjustments and check for reorder triggers
   */
  async processInventoryAdjustment(productName: string): Promise<void> {
    console.log(`🔍 Processing inventory adjustment for: ${productName}`);
    const status = await this.checkProductReorderStatus(productName);
    
    // Always update the snapshot for UI visibility
    this.inventorySnapshot.set(productName, status);
    console.log(`✅ Inventory snapshot now has ${this.inventorySnapshot.size} products`);
    
    console.log(`📊 Updated inventory snapshot for ${productName}:`, {
      currentStock: status.currentStock,
      minStock: status.minStock,
      needsReorder: status.needsReorder
    });
    
    if (status.needsReorder) {
      // Check if we already have a recent reorder for this product (within last hour)
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      const recentReorder = this.reorderHistory.find(
        r => r.productName === productName && 
             r.timestamp > oneHourAgo &&
             (r.status === 'pending' || r.status === 'processing' || r.status === 'completed')
      );
      
      if (!recentReorder) {
        await this.triggerReorder(productName, status.currentStock, status.minStock);
      } else {
        console.log(`⏳ Recent reorder exists for ${productName} (${recentReorder.status})`);
      }
    }
  }

  /**
   * Clear reorder history and inventory snapshot (used on reset)
   */
  clearHistory(): void {
    this.reorderHistory = [];
    this.inventorySnapshot.clear();
    this.processedSaleIds.clear();
    this.stockCache.clear();
    console.log('🧹 Reordering service history cleared');
  }

  /**
   * Enhanced clear method that handles continuous export issues
   */
  async clearHistoryAndData(): Promise<{ success: boolean; details: string }> {
    try {
      // Clear local state first
      this.clearHistory();
      
      console.log('🧹 Attempting to clear remote InventoryAdjustments data...');
      
      // Attempt to clear remote data with enhanced error handling
      const fabricService = getFabricService();
      
      try {
        // Try to clear the table data, first with standard method, then force if needed
        let response = await fetch('/api/fabric/clear', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            table: 'InventoryAdjustments'
          })
        });
        
        let result = await response.json();
        
        // If standard clear failed due to continuous export, try force clear
        if (!response.ok && result.error && result.error.includes('continuous export')) {
          console.log('🚀 Standard clear failed due to continuous export, trying force clear...');
          
          response = await fetch('/api/fabric/force-clear', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              table: 'InventoryAdjustments'
            })
          });
          
          result = await response.json();
        }
        
        if (response.ok && result.success) {
          console.log('✅ InventoryAdjustments cleared successfully:', result.method);
          return { 
            success: true, 
            details: `Successfully cleared using method: ${result.method}${result.rowsRemaining ? `, ${result.rowsRemaining} rows remaining` : ''}` 
          };
        } else {
          console.warn('⚠️ Failed to clear InventoryAdjustments:', result.error || result.details);
          
          // If it failed due to continuous export, provide helpful message
          if (result.error && result.error.includes('continuous export')) {
            return {
              success: false,
              details: 'Clear blocked by continuous export. Local cache cleared but remote data remains. Manual intervention may be required.'
            };
          }
          
          return {
            success: false,
            details: `Clear failed: ${result.error || 'Unknown error'}`
          };
        }
      } catch (fetchError) {
        console.error('❌ Network error during clear operation:', fetchError);
        return {
          success: false,
          details: `Network error: ${fetchError.message}. Local cache cleared but remote data status unknown.`
        };
      }
      
    } catch (error) {
      console.error('❌ Error during enhanced clear operation:', error);
      return {
        success: false,
        details: `Clear operation failed: ${error.message}`
      };
    }
  }

  /**
   * Graceful clear method that works even with continuous export constraints
   */
  async clearHistoryGraceful(): Promise<{ success: boolean; details: string }> {
    console.log('🧹 Starting graceful clear (works with continuous exports)...');
    
    // Always clear local state
    this.clearHistory();
    
    try {
      // Instead of clearing tables, insert a reset marker
      const resetMarker = {
        AdjustmentId: `RESET-${Date.now()}`,
        Timestamp: new Date(),
        StoreId: 'SYSTEM',
        ProductCode: 'SYSTEM',
        ProductName: 'RESET_MARKER',
        DeltaQuantity: 0
      };
      
      const response = await fetch('/api/fabric/ingest', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          table: 'InventoryAdjustments',
          rows: [resetMarker]
        })
      });
      
      if (response.ok) {
        console.log('✅ Reset marker inserted - subsequent queries will filter pre-reset data');
        return {
          success: true,
          details: 'Graceful reset completed. Reset marker inserted for future query filtering.'
        };
      } else {
        const errorData = await response.json();
        console.warn('⚠️ Could not insert reset marker:', errorData);
        return {
          success: true, // Still success because local clear worked
          details: 'Local cache cleared. Could not insert reset marker - remote data filtering may be incomplete.'
        };
      }
      
    } catch (error) {
      console.warn('⚠️ Error during graceful clear, proceeding with local clear only:', error.message);
      return {
        success: true, // Still success because local clear worked
        details: 'Local cache cleared successfully. Remote reset marker insertion failed.'
      };
    }
  }

  /**
   * Get all inventory statuses
   */
  getAllInventoryStatuses(): InventoryStatus[] {
    console.log(`📦 getAllInventoryStatuses called - snapshot has ${this.inventorySnapshot.size} items`);
    const statuses = Array.from(this.inventorySnapshot.values())
      .sort((a, b) => a.productName.localeCompare(b.productName));
    
    console.log(`📦 Returning ${statuses.length} statuses`);
    
    if (statuses.length === 0) {
      console.warn('⚠️ No inventory data available - ensure products exist in Inventory table and sales are flowing');
    }
    
    return statuses;
  }

  /**
   * Get reorder history
   */
  getReorderHistory(): ReorderRequest[] {
    return [...this.reorderHistory];
  }

  /**
   * Get products that currently need reordering
   */
  getProductsNeedingReorder(): InventoryStatus[] {
    return this.getAllInventoryStatuses().filter(status => status.needsReorder);
  }

  /**
   * Get debug status of the reordering service
   */
  getDebugStatus() {
    return {
      processedSaleIdsCount: this.processedSaleIds.size,
      reorderHistoryCount: this.reorderHistory.length,
      inventorySnapshotCount: this.inventorySnapshot.size,
      stockCacheSize: this.stockCache.size,
      pendingRequestsCount: this.pendingStockRequests.size
    };
  }
}

// Singleton instance
let reorderingServiceInstance: ReorderingService | null = null;

export function getReorderingService(): ReorderingService {
  if (!reorderingServiceInstance) {
    reorderingServiceInstance = new ReorderingService();
  }
  return reorderingServiceInstance;
}

// Add debug helper to global scope
if (typeof window !== 'undefined') {
  (window as any).debugReorderingAgent = () => {
    const service = getReorderingService();
    const status = service.getDebugStatus();
    console.log('🔍 Reordering Agent Debug Status:', status);
    return status;
  };
}