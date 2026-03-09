/**
 * Features Library
 * 
 * Centralized feature utilities for the application.
 */

// Feature Flags
export {
  useFeatureFlag,
  useFeatureFlagToggle,
  useFeatureFlags,
  FeatureGate,
  getFeatureFlags,
  isFeatureEnabled,
  setFeatureOverride,
  clearFeatureOverrides,
  type FeatureFlag,
} from './feature-flags'

// Component Registry
export {
  registerComponent,
  getComponent,
  getComponentWithDefaults,
  hasComponent,
  getRegisteredComponents,
  getComponentConfig,
  unregisterComponent,
  clearRegistry,
  renderFromSpec,
  registerWidget,
  getWidget,
  getWidgetsByPermission,
  getAllWidgets,
  registerFormField,
  getFormField,
  getFormFields,
  registerColumn,
  getColumn,
  getColumns,
  type WidgetConfig,
  type FormFieldConfig,
  type ColumnConfig,
  type ComponentSpec,
} from './component-registry'

// Internationalization
export {
  useTranslation,
  t,
  setLanguage,
  getCurrentLanguage,
  registerTranslations,
  pluralize,
  formatNumber,
  formatCurrency,
  formatDate,
  formatRelativeTime,
  SUPPORTED_LANGUAGES,
  type Language,
} from './i18n'
