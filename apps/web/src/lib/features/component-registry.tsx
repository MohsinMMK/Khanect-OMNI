"use client"

/**
 * Component Registry
 * 
 * Centralized component configuration for dynamic rendering.
 * Enables configuration-driven UI without code changes.
 */

import React, { type ComponentType, type ReactElement } from 'react'

// Component configuration
interface ComponentConfig {
  displayName: string
  description?: string
  category: 'data-display' | 'input' | 'layout' | 'navigation' | 'feedback' | 'overlay'
  props?: PropConfig[]
  features?: string[]
}

interface PropConfig {
  name: string
  type: 'string' | 'number' | 'boolean' | 'array' | 'object' | 'function'
  required: boolean
  default?: unknown
  description?: string
}

interface RegistryEntry {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  component: React.ComponentType<any>
  defaultProps?: Record<string, unknown>
  config?: ComponentConfig
}

// The registry store
const registry = new Map<string, RegistryEntry>()

/**
 * Register a component
 */
export function registerComponent(
  name: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  component: React.ComponentType<any>,
  options?: {
    defaultProps?: Record<string, unknown>
    config?: ComponentConfig
  }
): void {
  registry.set(name, {
    component,
    defaultProps: options?.defaultProps,
    config: options?.config,
  })
}

/**
 * Get a registered component
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getComponent(name: string): React.ComponentType<any> | null {
  const entry = registry.get(name)
  return entry?.component || null
}

/**
 * Get component with default props merged
 */
export function getComponentWithDefaults<P = Record<string, unknown>>(
  name: string,
  props?: Partial<P>
): {
  Component: ComponentType<P>
  props: P
} | null {
  const entry = registry.get(name)
  if (!entry) return null

  return {
    Component: entry.component as ComponentType<P>,
    props: { ...entry.defaultProps, ...props } as P,
  }
}

/**
 * Check if component is registered
 */
export function hasComponent(name: string): boolean {
  return registry.has(name)
}

/**
 * Get all registered component names
 */
export function getRegisteredComponents(): string[] {
  return Array.from(registry.keys())
}

/**
 * Get component configuration
 */
export function getComponentConfig(name: string): ComponentConfig | null {
  return registry.get(name)?.config || null
}

/**
 * Unregister a component
 */
export function unregisterComponent(name: string): boolean {
  return registry.delete(name)
}

/**
 * Clear all registrations (useful for testing)
 */
export function clearRegistry(): void {
  registry.clear()
}

// =============================================================================
// DYNAMIC COMPONENT RENDERER
// =============================================================================

interface ComponentSpec {
  component: string
  props?: Record<string, unknown>
  children?: ComponentSpec[]
  key?: string
}

/**
 * Render a component from registry by specification
 */
export function renderFromSpec(spec: ComponentSpec): ReactElement | null {
  const entry = registry.get(spec.component)
  if (!entry) {
    console.warn(`Component "${spec.component}" not found in registry`)
    return null
  }

  const Component = entry.component
  const props = { ...entry.defaultProps, ...spec.props, key: spec.key }

  if (spec.children && spec.children.length > 0) {
    const children = spec.children.map((child, index) => 
      renderFromSpec({ ...child, key: child.key || `${spec.component}-child-${index}` })
    )
    return <Component {...props}>{children}</Component>
  }

  return <Component {...props} />
}

// =============================================================================
// DASHBOARD WIDGET REGISTRY
// =============================================================================

export interface WidgetConfig {
  id: string
  type: string
  title: string
  component: string
  props?: Record<string, unknown>
  colSpan?: number
  rowSpan?: number
  permissions?: string[]
  featureFlag?: string
  refreshInterval?: number // seconds, 0 for no auto-refresh
}

const widgetRegistry = new Map<string, WidgetConfig>()

export function registerWidget(config: WidgetConfig): void {
  widgetRegistry.set(config.id, config)
}

export function getWidget(id: string): WidgetConfig | null {
  return widgetRegistry.get(id) || null
}

export function getWidgetsByPermission(permissions: string[]): WidgetConfig[] {
  return Array.from(widgetRegistry.values()).filter(
    (widget) =>
      !widget.permissions ||
      widget.permissions.some((p) => permissions.includes(p))
  )
}

export function getAllWidgets(): WidgetConfig[] {
  return Array.from(widgetRegistry.values())
}

// =============================================================================
// FORM FIELD REGISTRY
// =============================================================================

export interface FormFieldConfig {
  name: string
  type: 'text' | 'email' | 'password' | 'number' | 'date' | 'select' | 'textarea' | 'checkbox' | 'radio'
  label: string
  placeholder?: string
  required?: boolean
  validation?: {
    pattern?: string
    min?: number
    max?: number
    minLength?: number
    maxLength?: number
    custom?: string // Custom validation rule name
  }
  options?: { label: string; value: string }[] // For select/radio
  component?: string // Custom component from registry
  props?: Record<string, unknown>
}

const formFieldRegistry = new Map<string, FormFieldConfig>()

export function registerFormField(config: FormFieldConfig): void {
  formFieldRegistry.set(config.name, config)
}

export function getFormField(name: string): FormFieldConfig | null {
  return formFieldRegistry.get(name) || null
}

export function getFormFields(): FormFieldConfig[] {
  return Array.from(formFieldRegistry.values())
}

// =============================================================================
// TABLE COLUMN REGISTRY
// =============================================================================

export interface ColumnConfig<T = unknown> {
  key: string
  header: string
  accessor: string | ((row: T) => unknown)
  sortable?: boolean
  filterable?: boolean
  width?: string | number
  align?: 'left' | 'center' | 'right'
  cellComponent?: string // Custom cell component from registry
  format?: 'date' | 'datetime' | 'currency' | 'number' | 'percentage' | 'custom'
  formatOptions?: Record<string, unknown>
}

const columnRegistry = new Map<string, ColumnConfig>()

export function registerColumn<T>(config: ColumnConfig<T>): void {
  columnRegistry.set(config.key, config as ColumnConfig)
}

export function getColumn(key: string): ColumnConfig | null {
  return columnRegistry.get(key) || null
}

export function getColumns(): ColumnConfig[] {
  return Array.from(columnRegistry.values())
}

// =============================================================================
// EXPORTS
// =============================================================================

export type {
  RegistryEntry,
  ComponentConfig,
  ComponentSpec,
}
