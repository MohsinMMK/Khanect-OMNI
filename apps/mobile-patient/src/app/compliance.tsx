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
        shadowColor: colors.ink,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
      };

const runtime = createMobilePatientRuntime();

function getStatusColor(status: string) {
  switch (status) {
    case 'granted':
    case 'compliant':
    case 'active':
      return colors.success;
    case 'pending':
    case 'partial':
      return colors.warning;
    case 'revoked':
    case 'non_compliant':
    case 'inactive':
    case 'expired':
      return colors.destructive;
    default:
      return colors.mutedForeground;
  }
}

function ComplianceHeader({ onBack }: { onBack: () => void }) {
  return (
    <View style={styles.header}>
      <TouchableOpacity onPress={onBack} style={styles.backButton}>
        <CaretLeft color={colors.ink} size={24} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>Compliance & Data</Text>
      <View style={{ width: 24 }} />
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
      contentContainerStyle={styles.scrollContent}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
    >
      <View style={styles.infoBox}>
        <Text style={styles.infoText}>
          You have the right to access and control your data under the DPDP Act. Review your current consent and compliance status below.
        </Text>
      </View>

      {/* Consent Card */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleContainer}>
            <Shield color={colors.body} size={20} />
            <Text style={styles.cardTitle}>Primary Consent</Text>
          </View>
          <View style={[styles.badge, { backgroundColor: getStatusColor(summary.consent.status) }]}>
            <Text style={styles.badgeText}>{summary.consent.status}</Text>
          </View>
        </View>
        <View style={styles.cardBody}>
          <Text style={styles.label}>Purpose</Text>
          <Text style={styles.value}>{summary.consent.purpose || 'General Healthcare Services'}</Text>

          <Text style={styles.label}>Last Updated</Text>
          <Text style={styles.value}>{summary.consent.date ? new Date(summary.consent.date).toLocaleDateString() : 'N/A'}</Text>
        </View>
      </View>

      {/* DPDP Card */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleContainer}>
            <Database color={colors.body} size={20} />
            <Text style={styles.cardTitle}>DPDP Act Compliance</Text>
          </View>
          <View style={[styles.badge, { backgroundColor: getStatusColor(summary.dpdp.overall_status) }]}>
            <Text style={styles.badgeText}>{summary.dpdp.overall_status.replace('_', ' ')}</Text>
          </View>
        </View>
        <View style={styles.cardBody}>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Data Retention Compliant</Text>
            <Text style={styles.rowValue}>{summary.dpdp.retention_compliant ? 'Yes' : 'No'}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Access Logs Available</Text>
            <Text style={styles.rowValue}>{summary.dpdp.access_logs_available ? 'Yes' : 'No'}</Text>
          </View>
          {summary.dpdp.last_audit_date && (
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Last Audited</Text>
              <Text style={styles.rowValue}>{new Date(summary.dpdp.last_audit_date).toLocaleDateString()}</Text>
            </View>
          )}
        </View>
      </View>

      {/* ABDM Card */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleContainer}>
            <Pulse color={colors.body} size={20} />
            <Text style={styles.cardTitle}>ABDM Integration</Text>
          </View>
          <View style={[styles.badge, { backgroundColor: getStatusColor(summary.abdm.consent_manager_status) }]}>
            <Text style={styles.badgeText}>{summary.abdm.consent_manager_status}</Text>
          </View>
        </View>
        <View style={styles.cardBody}>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>ABHA Linked</Text>
            <Text style={styles.rowValue}>{summary.abdm.health_id_linked ? 'Yes' : 'No'}</Text>
          </View>
          {summary.abdm.health_id && (
            <View style={styles.row}>
              <Text style={styles.rowLabel}>ABHA Address</Text>
              <Text style={styles.rowValue}>{summary.abdm.health_id}</Text>
            </View>
          )}
          <View style={styles.row}>
            <Text style={styles.rowLabel}>FHIR Compliant Data</Text>
            <Text style={styles.rowValue}>{summary.abdm.fhir_compliant ? 'Yes' : 'No'}</Text>
          </View>
        </View>
      </View>

      <Text style={styles.timestamp}>
        Last updated: {new Date(summary.generated_at).toLocaleString()}
      </Text>
    </ScrollView>
  );
}

export default function ComplianceScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const patientId = user?.user_metadata?.patient_id || user?.app_metadata?.patient_id;

  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => setRefreshing(true);

  if (!patientId) {
    return (
      <SafeAreaView style={styles.container}>
        <ComplianceHeader onBack={() => router.back()} />
        <ScrollView
          contentContainerStyle={styles.centerContainer}
          refreshControl={<RefreshControl refreshing={false} onRefresh={() => router.back()} />}
        >
          <Text style={styles.errorText}>Patient record not linked to account</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => router.back()}>
            <Text style={styles.retryButtonText}>Go Back</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ComplianceHeader onBack={() => router.back()} />
      <Suspense
        fallback={
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Loading compliance data...</Text>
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
  container: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.ink,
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
    color: colors.mutedForeground,
    fontSize: 16,
  },
  infoBox: {
    backgroundColor: colors.infoSubtle,
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  infoText: {
    color: colors.info,
    fontSize: 14,
    lineHeight: 20,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    ...cardShadowStyle,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  cardTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.ink,
    marginLeft: 8,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: colors.primaryForeground,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  cardBody: {},
  label: {
    fontSize: 12,
    color: colors.mutedForeground,
    marginBottom: 4,
  },
  value: {
    fontSize: 15,
    color: colors.ink,
    marginBottom: 12,
    fontWeight: '500',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  rowLabel: {
    fontSize: 14,
    color: colors.body,
  },
  rowValue: {
    fontSize: 14,
    color: colors.ink,
    fontWeight: '500',
  },
  timestamp: {
    textAlign: 'center',
    fontSize: 12,
    color: colors.mutedForeground,
    marginTop: 8,
    marginBottom: 24,
  },
  errorText: {
    fontSize: 16,
    color: colors.destructive,
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: colors.primaryForeground,
    fontSize: 16,
    fontWeight: '600',
  },
});
