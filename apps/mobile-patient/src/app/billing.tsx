import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, RefreshControl, StyleSheet, TouchableOpacity, ActivityIndicator, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CreditCard, ChevronLeft, Receipt, CheckCircle, Clock } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../stores/authStore';
import { getPatientBillingSummary, BillingSummary, Invoice } from '../lib/billing/service';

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

export default function BillingScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const patientId = user?.user_metadata?.patient_id || user?.app_metadata?.patient_id;

  const [summary, setSummary] = useState<BillingSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadBilling = async () => {
    if (!patientId) {
      setError('Patient record not linked to account');
      setLoading(false);
      setRefreshing(false);
      return;
    }

    try {
      setError(null);
      const data = await getPatientBillingSummary(patientId);
      setSummary(data);
    } catch (err) {
      console.error('Failed to load billing:', err);
      setError('Could not load your billing data. Please try again later.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadBilling();
  }, [patientId]);

  const onRefresh = () => {
    setRefreshing(true);
    loadBilling();
  };

  const formatCurrency = (amount: number, currency: string = 'INR') => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency,
    }).format(amount / 100);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
      case 'completed':
        return '#22c55e'; // green
      case 'pending':
      case 'partial':
      case 'sent':
        return '#f59e0b'; // amber
      case 'overdue':
      case 'failed':
        return '#ef4444'; // red
      case 'draft':
      case 'cancelled':
      case 'refunded':
      default:
        return '#6b7280'; // gray
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ChevronLeft color="#374151" size={24} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Billing & Payments</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#2563eb" />
          <Text style={styles.loadingText}>Loading billing data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !summary) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ChevronLeft color="#374151" size={24} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Billing & Payments</Text>
          <View style={{ width: 24 }} />
        </View>
        <ScrollView 
          contentContainerStyle={styles.centerContainer}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          <Text style={styles.errorText}>{error || 'Something went wrong'}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={onRefresh}>
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ChevronLeft color="#374151" size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Billing & Payments</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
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
          summary.invoices.map((invoice: Invoice) => (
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
