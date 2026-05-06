import { colors } from '../constants/colors';
import { Suspense, useState } from 'react';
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
import { Shield, Database, Pulse, CaretLeft } from 'phosphor-react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../stores/authStore';
import { useComplianceSummaryQuery } from '@khanect/data-layer';
import { createMobilePatientRuntime } from '../lib/data-layer/runtime';

const cardShadowStyle =
  Platform.OS === 'web'
    ? { boxShadow: '0px 1px 2px rgba(0, 0, 0, 0.05)' }
    : {
        shadowColor: '#101211',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
      };

function getStatusBadgeStyle(status: string): { bg: string; text: string } {
  switch (status) {
    case 'granted':
    case 'compliant':
    case 'active':
      return { bg: 'bg-success-soft', text: 'text-success' };
    case 'pending':
    case 'partial':
      return { bg: 'bg-warning-soft', text: 'text-warning' };
    case 'revoked':
    case 'non_compliant':
    case 'inactive':
    case 'expired':
      return { bg: 'bg-error-soft', text: 'text-error' };
    default:
      return { bg: 'bg-surface-muted', text: 'text-text-muted' };
  }
}

function ComplianceHeader({ onBack }: { onBack: () => void }) {
  return (
    <View className="flex-row items-center justify-between px-4 py-3 bg-surface border-b border-border">
      <TouchableOpacity onPress={onBack} className="p-1">
        <CaretLeft color={colors.text} size={24} />
      </TouchableOpacity>
      <Text className="font-inter text-title-md font-semibold text-text">
        Compliance & Data
      </Text>
      <View style={{ width: 24 }} />
    </View>
  );
}

function StatusBadge({ status }: { status: string }) {
  const { bg, text } = getStatusBadgeStyle(status);
  return (
    <View className={`px-2 py-1 rounded-pill ${bg}`}>
      <Text className={`font-inter text-micro font-semibold uppercase ${text}`}>
        {status.replace('_', ' ')}
      </Text>
    </View>
  );
}

function ComplianceCard({
  icon,
  title,
  status,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  status: string;
  children: React.ReactNode;
}) {
  return (
    <View className="rounded-xl border border-border bg-surface p-card-padding mb-4" style={cardShadowStyle}>
      <View className="flex-row justify-between items-center mb-4 pb-3 border-b border-border">
        <View className="flex-row items-center">
          {icon}
          <Text className="font-inter text-title-md font-semibold text-text ml-2">
            {title}
          </Text>
        </View>
        <StatusBadge status={status} />
      </View>
      <View>{children}</View>
    </View>
  );
}

function ComplianceContent({
  patientId,
  onRefresh,
  refreshing,
}: {
  patientId: string;
  onRefresh: () => void;
  refreshing: boolean;
}) {
  const { data: summary, refetch } = useComplianceSummaryQuery(runtime, patientId);

  const handleRefresh = () => {
    onRefresh();
    void refetch();
  };

  return (
    <ScrollView
      className="flex-1"
      contentContainerStyle={{ padding: 16 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
    >
      <View className="rounded-xl p-card-padding mb-4 bg-info-soft">
        <Text className="font-inter text-body-sm text-info leading-5">
          You have the right to access and control your data under the DPDP Act. Review your current consent and compliance status below.
        </Text>
      </View>

      {/* Consent Card */}
      <ComplianceCard
        icon={<Shield color={colors.textMuted} size={20} />}
        title="Primary Consent"
        status={summary.consent.status}
      >
        <Text className="font-inter text-label-sm text-text-muted mb-1">Purpose</Text>
        <Text className="font-inter text-body-md text-text font-medium mb-3">
          {summary.consent.purpose || 'General Healthcare Services'}
        </Text>

        <Text className="font-inter text-label-sm text-text-muted mb-1">Last Updated</Text>
        <Text className="font-inter text-body-md text-text font-medium">
          {summary.consent.date ? new Date(summary.consent.date).toLocaleDateString() : 'N/A'}
        </Text>
      </ComplianceCard>

      {/* DPDP Card */}
      <ComplianceCard
        icon={<Database color={colors.textMuted} size={20} />}
        title="DPDP Act Compliance"
        status={summary.dpdp.overall_status}
      >
        <View className="flex-row justify-between py-2 border-b border-border">
          <Text className="font-inter text-body-sm text-text-muted">Data Retention Compliant</Text>
          <Text className="font-inter text-body-sm text-text font-medium">
            {summary.dpdp.retention_compliant ? 'Yes' : 'No'}
          </Text>
        </View>
        <View className="flex-row justify-between py-2 border-b border-border">
          <Text className="font-inter text-body-sm text-text-muted">Access Logs Available</Text>
          <Text className="font-inter text-body-sm text-text font-medium">
            {summary.dpdp.access_logs_available ? 'Yes' : 'No'}
          </Text>
        </View>
        {summary.dpdp.last_audit_date && (
          <View className="flex-row justify-between py-2">
            <Text className="font-inter text-body-sm text-text-muted">Last Audited</Text>
            <Text className="font-inter text-body-sm text-text font-medium">
              {new Date(summary.dpdp.last_audit_date).toLocaleDateString()}
            </Text>
          </View>
        )}
      </ComplianceCard>

      {/* ABDM Card */}
      <ComplianceCard
        icon={<Pulse color={colors.textMuted} size={20} />}
        title="ABDM Integration"
        status={summary.abdm.consent_manager_status}
      >
        <View className="flex-row justify-between py-2 border-b border-border">
          <Text className="font-inter text-body-sm text-text-muted">ABHA Linked</Text>
          <Text className="font-inter text-body-sm text-text font-medium">
            {summary.abdm.health_id_linked ? 'Yes' : 'No'}
          </Text>
        </View>
        {summary.abdm.health_id && (
          <View className="flex-row justify-between py-2 border-b border-border">
            <Text className="font-inter text-body-sm text-text-muted">ABHA Address</Text>
            <Text className="font-inter text-body-sm text-text font-medium">
              {summary.abdm.health_id}
            </Text>
          </View>
        )}
        <View className="flex-row justify-between py-2">
          <Text className="font-inter text-body-sm text-text-muted">FHIR Compliant Data</Text>
          <Text className="font-inter text-body-sm text-text font-medium">
            {summary.abdm.fhir_compliant ? 'Yes' : 'No'}
          </Text>
        </View>
      </ComplianceCard>

      <Text className="text-center font-inter text-body-sm text-text-muted mt-2 mb-6">
        Last updated: {new Date(summary.generated_at).toLocaleString()}
      </Text>
    </ScrollView>
  );
}

const runtime = createMobilePatientRuntime();

export default function ComplianceScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const patientId = user?.user_metadata?.patient_id || user?.app_metadata?.patient_id;

  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => setRefreshing(true);

  if (!patientId) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <ComplianceHeader onBack={() => router.back()} />
        <ScrollView
          contentContainerStyle={styles.centerContainer}
          refreshControl={<RefreshControl refreshing={false} onRefresh={() => router.back()} />}
        >
          <Text className="font-inter text-body-lg text-error text-center mb-4">
            Patient record not linked to account
          </Text>
          <TouchableOpacity
            className="bg-primary px-6 py-3 rounded-lg"
            onPress={() => router.back()}
          >
            <Text className="font-inter text-label-md font-semibold text-primary-foreground">
              Go Back
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ComplianceHeader onBack={() => router.back()} />
      <Suspense
        fallback={
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text className="font-inter text-body-md text-text-muted mt-4">
              Loading compliance data...
            </Text>
          </View>
        }
      >
        <ComplianceContent
          patientId={patientId}
          onRefresh={handleRefresh}
          refreshing={refreshing}
        />
      </Suspense>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
});
