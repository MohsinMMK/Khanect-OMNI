import React, { Suspense } from 'react';
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CreditCard, ChevronLeft, Receipt } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../stores/authStore';
import { useBillingSummaryQuery, type BillingInvoice, type BillingSummary } from '@khanect/data-layer';
import { createMobilePatientRuntime } from '../lib/data-layer/runtime';

const cardShadowStyle =
  Platform.OS === 'web'
    ? { boxShadow: '0px 1px 2px rgba(0, 0, 0, 0.05)' }
    : {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
      };

const runtime = createMobilePatientRuntime();

function formatCurrency(amount: number, currency: string = 'INR') {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
  }).format(amount / 100);
}

function getStatusColor(status: string) {
  switch (status) {
    case 'paid':
    case 'completed':
      return '#22c55e';
    case 'pending':
    case 'partial':
    case 'sent':
      return '#f59e0b';
    case 'overdue':
    case 'failed':
      return '#ef4444';
    case 'draft':
    case 'cancelled':
    case 'refunded':
    default:
      return '#6b7280';
  }
}

function BillingHeader({ onBack }: { onBack: () => void }) {
  return (
    <View style={styles.header}>
      <TouchableOpacity onPress={onBack} style={styles.backButton}>
        <ChevronLeft color="#374151" size={24} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>Billing & Payments</Text>
      <View style={{ width: 24 }} />
    </View>
  );
}

function BillingContent({
  patientId,
  onRefresh,
  refreshing,
}: {
  patientId: string;
  onRefresh: () => void;
  refreshing: boolean;
}) {
  const { data: summary, refetch } = useBillingSummaryQuery(runtime, patientId);

  const handleRefresh = () => {
    onRefresh();
    void refetch();
  };

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
    >
      {/* Balance Card */}
      <View style={[styles.card, styles.balanceCard]}>
        <View style={styles.balanceHeader}>
          <CreditCard color="#ffffff" size={24} />
          <Text style={styles.balanceTitle}>Current Balance</Text>
        </View>
        <Text style={styles.balanceAmount}>
          {formatCurrency(summary.current_balance, summary.invoices[0]?.currency || 'INR')}
        </Text>
        <View style={styles.balanceStats}>
          <View style={styles.balanceStat}>
            <Text style={styles.balanceStatLabel}>Total Invoiced</Text>
            <Text style={styles.balanceStatValue}>{formatCurrency(summary.total_invoiced)}</Text>
          </View>
          <View style={styles.balanceStatDivider} />
          <View style={styles.balanceStat}>
            <Text style={styles.balanceStatLabel}>Total Paid</Text>
            <Text style={styles.balanceStatValue}>{formatCurrency(summary.total_paid)}</Text>
          </View>
        </View>
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.infoText}>{summary.summary}</Text>
      </View>

      {/* Invoices List */}
      <Text style={styles.sectionTitle}>Recent Invoices</Text>
      {summary.invoices.length === 0 ? (
        <Text style={styles.emptyText}>No invoices found</Text>
      ) : (
        summary.invoices.map((invoice: BillingInvoice) => (
          <View key={invoice.id} style={styles.invoiceCard}>
            <View style={styles.invoiceHeader}>
              <View style={styles.invoiceTitleContainer}>
                <Receipt color="#4b5563" size={20} />
                <Text style={styles.invoiceNumber}>{invoice.invoice_number}</Text>
              </View>
              <View style={[styles.badge, { backgroundColor: getStatusColor(invoice.status) }]}>
                <Text style={styles.badgeText}>{invoice.status}</Text>
              </View>
            </View>
            <View style={styles.invoiceBody}>
              <View style={styles.invoiceRow}>
                <Text style={styles.invoiceLabel}>Date</Text>
                <Text style={styles.invoiceValue}>{new Date(invoice.invoice_date).toLocaleDateString()}</Text>
              </View>
              <View style={styles.invoiceRow}>
                <Text style={styles.invoiceLabel}>Due</Text>
                <Text style={styles.invoiceValue}>{new Date(invoice.due_date).toLocaleDateString()}</Text>
              </View>
              <View style={styles.invoiceRow}>
                <Text style={styles.invoiceLabel}>Total</Text>
                <Text style={styles.invoiceValue}>{formatCurrency(invoice.total_amount, invoice.currency)}</Text>
              </View>
              {invoice.balance_due > 0 && (
                <View style={styles.invoiceRow}>
                  <Text style={styles.invoiceLabel}>Balance Due</Text>
                  <Text style={[styles.invoiceValue, styles.textDanger]}>
                    {formatCurrency(invoice.balance_due, invoice.currency)}
                  </Text>
                </View>
              )}
            </View>
          </View>
        ))
      )}

      {/* Disclaimer */}
      <Text style={styles.disclaimer}>{summary.disclaimer}</Text>
    </ScrollView>
  );
}

function BillingLoading({ onBack }: { onBack: () => void }) {
  return (
    <SafeAreaView style={styles.container}>
      <BillingHeader onBack={onBack} />
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Loading billing data...</Text>
      </View>
    </SafeAreaView>
  );
}

function BillingError({
  onBack,
  onRetry,
  refreshing,
  message,
}: {
  onBack: () => void;
  onRetry: () => void;
  refreshing: boolean;
  message: string;
}) {
  return (
    <SafeAreaView style={styles.container}>
      <BillingHeader onBack={onBack} />
      <ScrollView
        contentContainerStyle={styles.centerContainer}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRetry} />}
      >
        <Text style={styles.errorText}>{message}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

export default function BillingScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const patientId = user?.user_metadata?.patient_id || user?.app_metadata?.patient_id;

  const [refreshing, setRefreshing] = React.useState(false);

  const handleRefresh = () => setRefreshing(true);
  const handleRefreshDone = () => setRefreshing(false);

  if (!patientId) {
    return (
      <BillingError
        onBack={() => router.back()}
        onRetry={() => router.back()}
        refreshing={false}
        message="Patient record not linked to account"
      />
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <BillingHeader onBack={() => router.back()} />
      <Suspense
        fallback={
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#2563eb" />
            <Text style={styles.loadingText}>Loading billing data...</Text>
          </View>
        }
      >
        <BillingContent
          patientId={patientId}
          onRefresh={handleRefresh}
          refreshing={refreshing}
        />
      </Suspense>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  scrollContent: {
    padding: 16,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    marginTop: 16,
    color: '#6b7280',
    fontSize: 16,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    ...cardShadowStyle,
  },
  balanceCard: {
    backgroundColor: '#2563eb',
  },
  balanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  balanceTitle: {
    color: '#bfdbfe',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
  balanceAmount: {
    color: '#ffffff',
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  balanceStats: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
    paddingTop: 16,
  },
  balanceStat: {
    flex: 1,
  },
  balanceStatDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginHorizontal: 16,
  },
  balanceStatLabel: {
    color: '#bfdbfe',
    fontSize: 12,
    marginBottom: 4,
  },
  balanceStatValue: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  infoBox: {
    backgroundColor: '#e0e7ff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 24,
  },
  infoText: {
    color: '#3730a3',
    fontSize: 14,
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  emptyText: {
    color: '#6b7280',
    fontSize: 15,
    textAlign: 'center',
    paddingVertical: 24,
  },
  invoiceCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  invoiceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
  },
  invoiceTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  invoiceNumber: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginLeft: 8,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  invoiceBody: {},
  invoiceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  invoiceLabel: {
    color: '#6b7280',
    fontSize: 14,
  },
  invoiceValue: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '500',
  },
  textDanger: {
    color: '#ef4444',
  },
  disclaimer: {
    fontSize: 12,
    color: '#9ca3af',
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 32,
    lineHeight: 18,
  },
  errorText: {
    fontSize: 16,
    color: '#ef4444',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});
