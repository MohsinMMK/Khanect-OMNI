import { colors } from '../constants/colors';
import { Suspense, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CreditCard, CaretLeft, Receipt } from 'phosphor-react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../stores/authStore';
import { useBillingSummaryQuery, type BillingInvoice, type BillingSummary } from '@khanect/data-layer';
import { createMobilePatientRuntime } from '../lib/data-layer/runtime';

const runtime = createMobilePatientRuntime();

function formatCurrency(amount: number, currency: string = 'INR') {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
  }).format(amount / 100);
}

function getStatusBadgeClasses(status: string): { bg: string; text: string } {
  switch (status) {
    case 'paid':
    case 'completed':
      return { bg: 'bg-success-soft', text: 'text-success' };
    case 'pending':
    case 'partial':
    case 'sent':
      return { bg: 'bg-warning-soft', text: 'text-warning' };
    case 'overdue':
    case 'failed':
      return { bg: 'bg-error-soft', text: 'text-error' };
    case 'draft':
    case 'cancelled':
    case 'refunded':
    default:
      return { bg: 'bg-surface-muted', text: 'text-text-muted' };
  }
}

function BillingHeader({ onBack }: { onBack: () => void }) {
  return (
    <View className="flex-row items-center justify-between px-screen-padding py-3">
      <TouchableOpacity onPress={onBack} className="p-1" accessibilityRole="button" accessibilityLabel="Go back">
        <CaretLeft color={colors.text} size={24} />
      </TouchableOpacity>
      <Text className="font-inter text-title-lg font-semibold text-text" maxFontSizeMultiplier={1.2}>Billing & Payments</Text>
      <View className="w-6" />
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
      className="flex-1"
      contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />}
    >
      {/* Balance Card */}
      <View className="bg-surface rounded-xl border border-border p-card-padding mb-4">
        <View className="flex-row items-center mb-3">
          <CreditCard color={colors.primary} size={24} />
          <Text className="ml-2 font-inter text-title-md font-semibold text-text" maxFontSizeMultiplier={1.2}>Current Balance</Text>
        </View>
        <Text className="font-inter text-headline-lg font-bold text-text mb-5" maxFontSizeMultiplier={1.15}>
          {formatCurrency(summary.current_balance, summary.invoices[0]?.currency || 'INR')}
        </Text>
        <View className="flex-row border-t border-border pt-4">
          <View className="flex-1">
            <Text className="font-inter text-body-sm text-text-muted" maxFontSizeMultiplier={1.2}>Total Invoiced</Text>
            <Text className="mt-1 font-inter text-title-md font-semibold text-text" maxFontSizeMultiplier={1.2}>{formatCurrency(summary.total_invoiced)}</Text>
          </View>
          <View className="w-px bg-border mx-4" />
          <View className="flex-1">
            <Text className="font-inter text-body-sm text-text-muted" maxFontSizeMultiplier={1.2}>Total Paid</Text>
            <Text className="mt-1 font-inter text-title-md font-semibold text-text" maxFontSizeMultiplier={1.2}>{formatCurrency(summary.total_paid)}</Text>
          </View>
        </View>
      </View>

      <View className="bg-info-soft rounded-xl p-card-padding mb-6">
        <Text className="font-inter text-body-md text-info" maxFontSizeMultiplier={1.3}>{summary.summary}</Text>
      </View>

      {/* Invoices List */}
      <Text className="font-inter text-title-lg font-bold text-text mb-3" maxFontSizeMultiplier={1.2}>Recent Invoices</Text>
      {summary.invoices.length === 0 ? (
        <Text className="font-inter text-body-md text-text-muted text-center py-6" maxFontSizeMultiplier={1.3}>No invoices found</Text>
      ) : (
        summary.invoices.map((invoice: BillingInvoice) => {
          const badge = getStatusBadgeClasses(invoice.status);
          return (
            <View key={invoice.id} className="bg-surface rounded-xl border border-border p-card-padding mb-3">
              <View className="flex-row justify-between items-center mb-3 pb-3 border-b border-border">
                <View className="flex-row items-center">
                  <Receipt color={colors.iconMuted} size={20} />
                  <Text className="ml-2 font-inter text-title-md font-semibold text-text" maxFontSizeMultiplier={1.2}>{invoice.invoice_number}</Text>
                </View>
                <View className={`rounded-pill px-2.5 py-1 ${badge.bg}`}>
                  <Text className={`font-inter text-micro font-semibold capitalize ${badge.text}`} maxFontSizeMultiplier={1.15}>{invoice.status}</Text>
                </View>
              </View>
              <View>
                <View className="flex-row justify-between mb-2">
                  <Text className="font-inter text-body-md text-text-muted" maxFontSizeMultiplier={1.3}>Date</Text>
                  <Text className="font-inter text-body-md text-text" maxFontSizeMultiplier={1.3}>{new Date(invoice.invoice_date).toLocaleDateString()}</Text>
                </View>
                <View className="flex-row justify-between mb-2">
                  <Text className="font-inter text-body-md text-text-muted" maxFontSizeMultiplier={1.3}>Due</Text>
                  <Text className="font-inter text-body-md text-text" maxFontSizeMultiplier={1.3}>{new Date(invoice.due_date).toLocaleDateString()}</Text>
                </View>
                <View className="flex-row justify-between mb-2">
                  <Text className="font-inter text-body-md text-text-muted" maxFontSizeMultiplier={1.3}>Total</Text>
                  <Text className="font-inter text-body-md font-semibold text-text" maxFontSizeMultiplier={1.3}>{formatCurrency(invoice.total_amount, invoice.currency)}</Text>
                </View>
                {invoice.balance_due > 0 && (
                  <View className="flex-row justify-between">
                    <Text className="font-inter text-body-md text-text-muted" maxFontSizeMultiplier={1.3}>Balance Due</Text>
                    <Text className="font-inter text-body-md font-semibold text-error" maxFontSizeMultiplier={1.3}>
                      {formatCurrency(invoice.balance_due, invoice.currency)}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          );
        })
      )}

      {/* Disclaimer */}
      <Text className="font-inter text-body-sm text-text-muted text-center mt-4 mb-8" maxFontSizeMultiplier={1.3}>{summary.disclaimer}</Text>
    </ScrollView>
  );
}

function BillingLoading({ onBack }: { onBack: () => void }) {
  return (
    <SafeAreaView className="flex-1 bg-background">
      <BillingHeader onBack={onBack} />
      <View className="flex-1 justify-center items-center p-6">
        <ActivityIndicator size="large" color={colors.primary} />
        <Text className="mt-4 font-inter text-body-md text-text-muted" maxFontSizeMultiplier={1.3}>Loading billing data...</Text>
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
    <SafeAreaView className="flex-1 bg-background">
      <BillingHeader onBack={onBack} />
      <ScrollView
        contentContainerStyle={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRetry} />}
      >
        <Text className="font-inter text-body-md text-error text-center mb-4" maxFontSizeMultiplier={1.3}>{message}</Text>
        <TouchableOpacity className="bg-primary rounded-pill px-6 py-3" onPress={onRetry} accessibilityRole="button">
          <Text className="font-inter text-label-md font-semibold text-primary-foreground" maxFontSizeMultiplier={1.2}>Try Again</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

export default function BillingScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const patientId = user?.user_metadata?.patient_id || user?.app_metadata?.patient_id;

  const [refreshing, setRefreshing] = useState(false);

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
    <SafeAreaView className="flex-1 bg-background">
      <BillingHeader onBack={() => router.back()} />
      <Suspense
        fallback={
          <View className="flex-1 justify-center items-center p-6">
            <ActivityIndicator size="large" color={colors.primary} />
            <Text className="mt-4 font-inter text-body-md text-text-muted" maxFontSizeMultiplier={1.3}>Loading billing data...</Text>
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
