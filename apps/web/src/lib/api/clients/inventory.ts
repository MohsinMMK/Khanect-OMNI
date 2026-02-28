/**
 * Inventory API Client
 * 
 * Generated from OpenAPI spec (Phase 05 contracts)
 * Base path: /api/v1/inventory
 * 
 * @module lib/api/clients/inventory
 */

import type { ApiClient } from '../client';
import type { PaginationParams, PaginatedResponse } from '../types';

// ============================================================================
// Inventory Types
// ============================================================================

/** Inventory item status */
export type InventoryItemStatus = 'active' | 'inactive' | 'discontinued';

/** Inventory item category */
export type InventoryCategory = 
  | 'medicine' 
  | 'medical_supply' 
  | 'equipment' 
  | 'surgical' 
  | 'diagnostic' 
  | 'general';

/** Inventory item entity */
export interface InventoryItem {
  id: string;
  tenantId: string;
  sku: string;
  name: string;
  description?: string;
  category: InventoryCategory;
  unitOfMeasure: string;
  currentStock: number;
  reorderLevel: number;
  maxStock: number;
  unitCost: number;
  sellingPrice?: number;
  supplierId?: string;
  supplierName?: string;
  expiryDate?: string;
  batchNumber?: string;
  location?: string;
  status: InventoryItemStatus;
  createdAt: string;
  updatedAt: string;
}

/** Inventory item with full details */
export interface InventoryItemDetail extends InventoryItem {
  stockHistory: StockMovement[];
  suppliers: SupplierSummary[];
}

/** Stock movement record */
export interface StockMovement {
  id: string;
  itemId: string;
  type: 'in' | 'out' | 'adjustment';
  quantity: number;
  previousStock: number;
  newStock: number;
  reference?: string;
  reason?: string;
  performedBy: string;
  performedAt: string;
}

/** Supplier summary */
export interface SupplierSummary {
  id: string;
  name: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
}

/** Supplier entity */
export interface Supplier {
  id: string;
  tenantId: string;
  name: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  address?: string;
  gstNumber?: string;
  paymentTerms?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Request to create inventory item */
export interface CreateInventoryItemRequest {
  sku: string;
  name: string;
  description?: string;
  category: InventoryCategory;
  unitOfMeasure: string;
  initialStock?: number;
  reorderLevel: number;
  maxStock: number;
  unitCost: number;
  sellingPrice?: number;
  supplierId?: string;
  location?: string;
}

/** Request to update inventory item */
export interface UpdateInventoryItemRequest {
  name?: string;
  description?: string;
  category?: InventoryCategory;
  unitOfMeasure?: string;
  reorderLevel?: number;
  maxStock?: number;
  unitCost?: number;
  sellingPrice?: number;
  supplierId?: string;
  location?: string;
  status?: InventoryItemStatus;
}

/** Request to adjust stock */
export interface AdjustStockRequest {
  quantity: number;
  reason: string;
  reference?: string;
}

/** Request to create supplier */
export interface CreateSupplierRequest {
  name: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  address?: string;
  gstNumber?: string;
  paymentTerms?: string;
}

/** Request to update supplier */
export interface UpdateSupplierRequest {
  name?: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  address?: string;
  gstNumber?: string;
  paymentTerms?: string;
  isActive?: boolean;
}

/** Query parameters for listing inventory items */
export interface ListInventoryParams extends PaginationParams {
  q?: string;
  category?: InventoryCategory;
  status?: InventoryItemStatus;
  supplierId?: string;
  lowStock?: boolean;
}

/** Query parameters for listing suppliers */
export interface ListSuppliersParams extends PaginationParams {
  q?: string;
  isActive?: boolean;
}

/** Inventory report */
export interface InventoryReport {
  totalItems: number;
  totalValue: number;
  lowStockItems: number;
  outOfStockItems: number;
  categoryBreakdown: Array<{
    category: InventoryCategory;
    itemCount: number;
    totalValue: number;
  }>;
}

// ============================================================================
// Inventory API Client
// ============================================================================

/**
 * Inventory API client factory
 * 
 * @param client - The base API client instance
 * @returns Inventory API methods
 * 
 * @example
 * ```typescript
 * const api = createApiClient(supabase);
 * const inventoryApi = createInventoryApi(api);
 * 
 * // List inventory items
 * const { data } = await inventoryApi.items.list({ category: 'medicine' });
 * ```
 */
export function createInventoryApi(client: ApiClient) {
  const BASE_PATH = '/inventory';
  const ITEMS_PATH = `${BASE_PATH}/items`;
  const SUPPLIERS_PATH = `${BASE_PATH}/suppliers`;

  return {
    // ========================================================================
    // Item Operations
    // ========================================================================
    
    items: {
      /**
       * List inventory items with pagination and filtering
       * 
       * @param params - Query parameters for filtering and pagination
       * @returns Paginated list of items
       * 
       * @example
       * ```typescript
       * const { data } = await inventoryApi.items.list({
       *   category: 'medicine',
       *   lowStock: true
       * });
       * ```
       */
      async list(params?: ListInventoryParams) {
        return client.get<PaginatedResponse<InventoryItem>>(ITEMS_PATH, { params: params as unknown as Record<string, string | number | boolean | null | undefined> });
      },

      /**
       * Get a single inventory item by ID
       * 
       * @param itemId - The item ID
       * @returns Item details
       * 
       * @example
       * ```typescript
       * const { data } = await inventoryApi.items.get('inv_123');
       * ```
       */
      async get(itemId: string) {
        return client.get<InventoryItemDetail>(`${ITEMS_PATH}/${itemId}`);
      },

      /**
       * Create a new inventory item
       * 
       * @param data - Item data
       * @returns Created item
       * 
       * @example
       * ```typescript
       * const { data } = await inventoryApi.items.create({
       *   sku: 'MED-001',
       *   name: 'Paracetamol 500mg',
       *   category: 'medicine',
       *   unitOfMeasure: 'tablet',
       *   reorderLevel: 100,
       *   maxStock: 1000,
       *   unitCost: 2.50
       * });
       * ```
       */
      async create(data: CreateInventoryItemRequest) {
        return client.post<InventoryItem>(ITEMS_PATH, data);
      },

      /**
       * Update an inventory item
       * 
       * @param itemId - The item ID
       * @param data - Updated item data
       * @returns Updated item
       * 
       * @example
       * ```typescript
       * await inventoryApi.items.update('inv_123', {
       *   unitCost: 3.00,
       *   reorderLevel: 150
       * });
       * ```
       */
      async update(itemId: string, data: UpdateInventoryItemRequest) {
        return client.patch<InventoryItem>(`${ITEMS_PATH}/${itemId}`, data);
      },

      /**
       * Delete an inventory item
       * 
       * @param itemId - The item ID
       * @returns void
       * 
       * @example
       * ```typescript
       * await inventoryApi.items.delete('inv_123');
       * ```
       */
      async delete(itemId: string) {
        return client.delete<void>(`${ITEMS_PATH}/${itemId}`);
      },

      /**
       * Adjust stock for an item
       * 
       * @param itemId - The item ID
       * @param data - Stock adjustment data
       * @returns Stock movement record
       * 
       * @example
       * ```typescript
       * // Add stock
       * await inventoryApi.items.adjustStock('inv_123', {
       *   quantity: 100,
       *   reason: 'New shipment received'
       * });
       * 
       * // Remove stock
       * await inventoryApi.items.adjustStock('inv_123', {
       *   quantity: -10,
       *   reason: 'Damaged goods'
       * });
       * ```
       */
      async adjustStock(itemId: string, data: AdjustStockRequest) {
        return client.post<StockMovement>(`${ITEMS_PATH}/${itemId}/stock-adjustment`, data);
      },

      /**
       * Get stock history for an item
       * 
       * @param itemId - The item ID
       * @param params - Pagination params
       * @returns Paginated stock movements
       * 
       * @example
       * ```typescript
       * const { data } = await inventoryApi.items.getStockHistory('inv_123');
       * ```
       */
      async getStockHistory(itemId: string, params?: PaginationParams) {
        return client.get<PaginatedResponse<StockMovement>>(
          `${ITEMS_PATH}/${itemId}/stock-history`,
          { params }
        );
      },
    },

    // ========================================================================
    // Supplier Operations
    // ========================================================================
    
    suppliers: {
      /**
       * List suppliers with pagination and filtering
       * 
       * @param params - Query parameters for filtering and pagination
       * @returns Paginated list of suppliers
       * 
       * @example
       * ```typescript
       * const { data } = await inventoryApi.suppliers.list({ q: 'Medico' });
       * ```
       */
      async list(params?: ListSuppliersParams) {
        return client.get<PaginatedResponse<Supplier>>(SUPPLIERS_PATH, { params: params as unknown as Record<string, string | number | boolean | null | undefined> });
      },

      /**
       * Get a single supplier by ID
       * 
       * @param supplierId - The supplier ID
       * @returns Supplier details
       * 
       * @example
       * ```typescript
       * const { data } = await inventoryApi.suppliers.get('sup_123');
       * ```
       */
      async get(supplierId: string) {
        return client.get<Supplier>(`${SUPPLIERS_PATH}/${supplierId}`);
      },

      /**
       * Create a new supplier
       * 
       * @param data - Supplier data
       * @returns Created supplier
       * 
       * @example
       * ```typescript
       * const { data } = await inventoryApi.suppliers.create({
       *   name: 'Medico Supplies Ltd',
       *   contactPerson: 'John Doe',
       *   phone: '+91-98765-43210',
       *   email: 'contact@medico.com'
       * });
       * ```
       */
      async create(data: CreateSupplierRequest) {
        return client.post<Supplier>(SUPPLIERS_PATH, data);
      },

      /**
       * Update a supplier
       * 
       * @param supplierId - The supplier ID
       * @param data - Updated supplier data
       * @returns Updated supplier
       * 
       * @example
       * ```typescript
       * await inventoryApi.suppliers.update('sup_123', {
       *   phone: '+91-98765-43211'
       * });
       * ```
       */
      async update(supplierId: string, data: UpdateSupplierRequest) {
        return client.patch<Supplier>(`${SUPPLIERS_PATH}/${supplierId}`, data);
      },

      /**
       * Delete a supplier
       * 
       * @param supplierId - The supplier ID
       * @returns void
       * 
       * @example
       * ```typescript
       * await inventoryApi.suppliers.delete('sup_123');
       * ```
       */
      async delete(supplierId: string) {
        return client.delete<void>(`${SUPPLIERS_PATH}/${supplierId}`);
      },
    },

    // ========================================================================
    // Report Operations
    // ========================================================================
    
    reports: {
      /**
       * Get inventory report
       * 
       * @returns Inventory summary report
       * 
       * @example
       * ```typescript
       * const { data } = await inventoryApi.reports.summary();
       * if (data) {
       *   console.log(`Total items: ${data.totalItems}`);
       *   console.log(`Low stock items: ${data.lowStockItems}`);
       * }
       * ```
       */
      async summary() {
        return client.get<InventoryReport>(`${BASE_PATH}/reports/summary`);
      },
    },
  };
}

/** Type for the Inventory API client */
export type InventoryApi = ReturnType<typeof createInventoryApi>;
