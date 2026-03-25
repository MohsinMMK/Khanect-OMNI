import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, RefreshControl, StyleSheet, TouchableOpacity, ActivityIndicator, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Shield, Database, Activity, ChevronLeft } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../stores/authStore';
import { getPatientComplianceSummary, ComplianceSummary } from '../lib/compliance/service';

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

export default function ComplianceScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const patientId = user?.user_metadata?.patient_id || user?.app_metadata?.patient_id;

  const [summary, setSummary] = useState<ComplianceSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadCompliance = async () => {
    if (!patientId) {
      setError('Patient record not linked to account');
      setLoading(false);
      setRefreshing(false);
      return;
    }

    try {
      setError(null);
      const data = await getPatientComplianceSummary(patientId);
      setSummary(data);
    } catch (err) {
      console.error('Failed to load compliance:', err);
      setError('Could not load your compliance data. Please try again later.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadCompliance();
  }, [patientId]);

  const onRefresh = () => {
    setRefreshing(true);
    loadCompliance();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'granted':
      case 'compliant':
      case 'active':
        return '#22c55e'; // green
      case 'pending':
      case 'partial':
        return '#f59e0b'; // amber
      case 'revoked':
      case 'non_compliant':
      case 'inactive':
      case 'expired':
        return '#ef4444'; // red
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
          <Text style={styles.headerTitle}>Compliance & Data</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#2563eb" />
          <Text style={styles.loadingText}>Loading compliance data...</Text>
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
          <Text style={styles.headerTitle}>Compliance & Data</Text>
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
        <Text style={styles.headerTitle}>Compliance & Data</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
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
              <Shield color="#4b5563" size={20} />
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
              <Database color="#4b5563" size={20} />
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
              <Activity color="#4b5563" size={20} />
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
  infoBox: {
    backgroundColor: '#e0e7ff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  infoText: {
    color: '#3730a3',
    fontSize: 14,
    lineHeight: 20,
  },
  card: {
    backgroundColor: '#ffffff',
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
    borderBottomColor: '#f3f4f6',
  },
  cardTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardTitle: {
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
  cardBody: {},
  label: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  value: {
    fontSize: 15,
    color: '#111827',
    marginBottom: 12,
    fontWeight: '500',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#f3f4f6',
  },
  rowLabel: {
    fontSize: 14,
    color: '#4b5563',
  },
  rowValue: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '500',
  },
  timestamp: {
    textAlign: 'center',
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 8,
    marginBottom: 24,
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
