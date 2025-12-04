import { useState, useEffect, useCallback } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Bot, TrendingUp, Package, AlertTriangle, RefreshCw } from 'lucide-react';
import { Sale, InventoryStatus, ReorderRequest, PurchaseOrder } from '../lib/types';
import { getReorderingService } from '../services/reorderingService';
import { getOrderManagementService } from '../services/orderManagementService';

interface ReorderingAgentProps {
  sales: Sale[];
}

/**
 * Reordering Agent Component
 * 
 * Simplified Architecture:
 * - Receives sales from useFabricStream (single polling source)
 * - Processes new sales through reorderingService.processSale()
 * - Monitors inventory and triggers reorders when CurrentStock ≤ MinStock
 * - No internal polling - driven entirely by sales stream updates
 */
export function ReorderingAgent({ sales }: ReorderingAgentProps) {
  const reorderingService = getReorderingService();
  
  const [inventoryStatuses, setInventoryStatuses] = useState<InventoryStatus[]>([]);
  const [reorderHistory, setReorderHistory] = useState<ReorderRequest[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastSaleCount, setLastSaleCount] = useState(0);

  // Refresh inventory data from the reordering service
  const refreshInventoryData = useCallback(async (showLoading = false) => {
    try {
      if (showLoading) {
        setIsProcessing(true);
      }
      
      console.log('🔄 ReorderingAgent: Refreshing inventory data...');
      
      // Get current inventory statuses and reorder history (local, no API calls)
      const statuses = reorderingService.getAllInventoryStatuses();
      const history = reorderingService.getReorderHistory();
      
      console.log(`📊 ReorderingAgent: Got ${statuses.length} statuses, ${history.length} history items`);
      
      // Get recent purchase orders with error handling (cached)
      let orders: PurchaseOrder[] = [];
      try {
        orders = await reorderingService.getRecentPurchaseOrders();
        console.log(`📋 ReorderingAgent: Got ${orders.length} purchase orders`);
      } catch (error: any) {
        console.warn('⚠️ Failed to get recent purchase orders:', error.message);
      }
      
      setInventoryStatuses(statuses);
      setReorderHistory(history);
      setPurchaseOrders(orders);
      
      console.log('✅ ReorderingAgent: State updated');
    } catch (error) {
      console.error('❌ Error refreshing inventory data:', error);
    } finally {
      if (showLoading) {
        setIsProcessing(false);
      }
    }
  }, [reorderingService]);

  // Refresh UI when new sales arrive (processing happens in stream)
  useEffect(() => {
    console.log(`🎯 ReorderingAgent useEffect triggered - sales.length: ${sales.length}, lastSaleCount: ${lastSaleCount}`);
    
    if (sales.length > lastSaleCount) {
      const newSalesCount = sales.length - lastSaleCount;
      console.log(`🆕 ${newSalesCount} new sales detected, refreshing UI`);
      
      setLastSaleCount(sales.length);
      
      // Refresh UI immediately (no processing needed, stream already handled it)
      refreshInventoryData(false);
    } else {
      console.log(`⏸️ No new sales to process (${sales.length} <= ${lastSaleCount})`);
    }
  }, [sales.length, lastSaleCount, refreshInventoryData]);

  // Initialize on mount
  useEffect(() => {
    const initializeAgent = async () => {
      console.log('🤖 ReorderingAgent component: Initializing...');
      
      // Initialize order management service inventory data
      const orderManagementService = getOrderManagementService();
      orderManagementService.initializeInventoryData().catch(error => 
        console.warn('⚠️ Failed to initialize inventory master data:', error)
      );
      
      // Initialize from existing sales
      if (sales.length > 0) {
        console.log(`📦 Initializing with ${sales.length} existing sales`);
        await reorderingService.initializeFromSales(sales);
        setLastSaleCount(sales.length);
      }
      
      // Initial data load
      await refreshInventoryData(true);
    };
    
    initializeAgent();
  }, []);
  const manualRefresh = () => {
    refreshInventoryData(true);
  };
  
  // Simple reorder logic: Trigger when currentStock <= minStock
  const needsReorderItems = inventoryStatuses.filter(item => item.needsReorder);
  const healthyItems = inventoryStatuses.filter(item => !item.needsReorder);

  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="flex items-center gap-2">
          <Bot className={`h-5 w-5 ${isProcessing ? 'text-accent animate-pulse' : 'text-primary'}`} />
          Reordering Agent
          <div className="flex items-center gap-1 ml-2">
            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-xs text-muted-foreground">Live</span>
          </div>
        </CardTitle>
        <div className="flex items-center gap-2">
          {isProcessing && (
            <Badge variant="outline" className="text-accent border-accent">
              Processing...
            </Badge>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={manualRefresh}
            disabled={isProcessing}
            className="h-8 px-2"
          >
            <RefreshCw className={`h-4 w-4 ${isProcessing ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        
        {/* Inventory Status */}
        <div className="space-y-3">
          <h4 className="font-medium flex items-center gap-2">
            <Package className="h-4 w-4" />
            Inventory Status
          </h4>
          <div className="text-xs text-muted-foreground mb-2">
            Reorder Threshold: Current Stock ≤ Min Stock
          </div>
          
          {needsReorderItems.length > 0 && (
            <div className="space-y-2">
              <div className="text-sm font-medium text-destructive flex items-center gap-1">
                <AlertTriangle className="h-4 w-4" />
                Needs Reorder ({needsReorderItems.length} items)
              </div>
              {needsReorderItems.slice(0, 5).map(item => (
                <div 
                  key={item.productName} 
                  className="space-y-1 transition-all duration-500 animate-in slide-in-from-left-2"
                >
                  <div className="flex justify-between text-sm">
                    <span className="truncate">{item.productName}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-destructive font-medium">{item.currentStock}</span>
                      <span className="text-xs text-muted-foreground">/ {item.minStock} min</span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Progress 
                      value={(item.currentStock / item.minStock) * 100} 
                      className="h-2 transition-all duration-300"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>At/Below Reorder Threshold</span>
                      <span>{Math.round((item.currentStock / item.minStock) * 100)}% of min</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {needsReorderItems.length === 0 && inventoryStatuses.length > 0 && (
            <div className="space-y-2">
              <div className="text-sm font-medium text-green-600 flex items-center gap-1">
                <TrendingUp className="h-4 w-4" />
                All Items Healthy ({healthyItems.length} items)
              </div>
              <div className="text-xs text-muted-foreground">
                All products are above minimum stock levels
              </div>
            </div>
          )}
        </div>

        {/* Recent Reorder Actions */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-medium">Recent Reorder Actions</h4>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => refreshInventoryData(true)}
              disabled={isProcessing}
              className="h-8 px-2"
            >
              <RefreshCw className={`h-4 w-4 ${isProcessing ? 'animate-spin' : ''}`} />
            </Button>
          </div>
          
          {reorderHistory.length === 0 ? (
            <div className="text-sm text-muted-foreground py-4 text-center">
              No reorders yet. Agent triggers when Current Stock ≤ Min Stock.
            </div>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {reorderHistory.map((reorder, index) => (
                <div 
                  key={reorder.id} 
                  className={`p-3 rounded-lg border text-sm transition-all duration-300 ${
                    index === 0 ? 'bg-accent/10 border-accent' : 'bg-muted/50'
                  }`}
                >
                  <div className="font-medium mb-1">
                    Reordered {reorder.requestedQuantity} units of {reorder.productName}
                  </div>
                  <div className="text-xs text-muted-foreground mb-2">
                    {reorder.reasoning}
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs">
                      {typeof reorder.timestamp === 'string' 
                        ? new Date(reorder.timestamp).toLocaleTimeString('de-DE')
                        : reorder.timestamp.toLocaleTimeString('de-DE')
                      }
                    </span>
                    <Badge 
                      variant={reorder.status === 'completed' ? 'default' : 
                              reorder.status === 'pending' ? 'outline' : 'destructive'} 
                      className="text-xs"
                    >
                      {reorder.status.toUpperCase()}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Status Summary */}
        <div className="mt-auto pt-4 border-t">
          <div className="flex flex-col gap-1 text-xs text-muted-foreground">
            <div className="flex items-center justify-between">
              <span>
                {inventoryStatuses.length} products monitored • 
                {needsReorderItems.length} need reorder
              </span>
              <span className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                Active
              </span>
            </div>
            {purchaseOrders.length > 0 && (
              <div className="text-xs">
                {purchaseOrders.length} purchase orders created
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

