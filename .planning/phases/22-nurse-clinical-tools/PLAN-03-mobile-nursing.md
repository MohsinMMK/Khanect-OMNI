---
wave: 3
depends_on: [PLAN-01, PLAN-02]
requirements: [NURSE-06]
files_modified:
  - apps/mobile-staff/src/app/patient/[id].tsx
  - apps/mobile-staff/src/app/patient/vitals.tsx
  - apps/mobile-staff/src/app/patient/mar.tsx
  - apps/mobile-staff/src/app/patient/handoff.tsx
  - apps/mobile-staff/src/components/vitals/VitalsEntryForm.tsx
  - apps/mobile-staff/src/components/vitals/VitalsSparkline.tsx
  - apps/mobile-staff/src/components/mar/MAREntryForm.tsx
  - apps/mobile-staff/src/components/mar/BarcodeScanner.tsx
  - apps/mobile-staff/src/components/handoff/HandoffForm.tsx
  - apps/mobile-staff/src/components/handoff/SBARPreview.tsx
  - apps/mobile-staff/src/lib/data-layer/runtime.ts
  - apps/mobile-staff/src/lib/sync/vitals-queue.ts
  - apps/mobile-staff/src/lib/sync/offline-handler.ts
  - apps/mobile-staff/src/hooks/useVitalsSync.ts
  - apps/mobile-staff/src/hooks/useAlerts.ts
autonomous: false
---

# PLAN-03: Mobile Nursing Workflows

## Objective

Build mobile staff app screens for vitals entry with sparkline charts, MAR documentation with optional barcode scanning, shift handoff workflows, and offline sync support for critical values.

## Must Haves

- [ ] Patient chart screen has Vitals and MAR tabs
- [ ] Vitals entry form with all optional fields (per D-A1)
- [ ] Vitals history shows sparkline charts + tabular view (per D-A3)
- [ ] MAR entry supports all 6 statuses with PRN reason/effectiveness (per D-B2, D-B3)
- [ ] Barcode scanning available with manual fallback (per D-B1)
- [ ] Offline vitals queue with critical value immediate sync (per D-D1)
- [ ] MAR is strictly online-only (per D-D2)
- [ ] Handoff creation with AI draft generation
- [ ] Push notification handling for alerts

## Task 3.1: Update Mobile Data Layer Runtime

<read_first>
- apps/mobile-staff/src/lib/data-layer/runtime.ts (current content)
- packages/data-layer/src/runtime/types.ts (DataLayerRuntime interface)
</read_first>

<action>
Update `apps/mobile-staff/src/lib/data-layer/runtime.ts` to add nursing operations:

```typescript
import type { DataLayerRuntime } from '@khanect/data-layer/runtime'
import { trpcClient } from '../trpc/client'
import type {
  VitalsListInput,
  VitalsInput,
  MAREntryListInput,
  MAREntryInput,
  HandoffListInput,
  HandoffInput,
  HandoffAcknowledgeInput,
  GenerateHandoffDraftInput,
} from '@khanect/data-layer/contracts/nursing'

// ... existing runtime implementation

export function createMobileRuntime(): DataLayerRuntime {
  return {
    // ... existing tenant and schedule implementations
    
    nursing: {
      async listVitals(input: VitalsListInput) {
        return trpcClient.nursing.listVitals.query(input)
      },
      async recordVitals(input: VitalsInput) {
        return trpcClient.nursing.recordVitals.mutate(input)
      },
      async listMAREntries(input: MAREntryListInput) {
        return trpcClient.nursing.listMAREntries.query(input)
      },
      async recordMAREntry(input: MAREntryInput) {
        return trpcClient.nursing.recordMAREntry.mutate(input)
      },
      async listHandoffs(input: HandoffListInput) {
        return trpcClient.nursing.listHandoffs.query(input)
      },
      async createHandoff(input: HandoffInput) {
        return trpcClient.nursing.createHandoff.mutate(input)
      },
      async acknowledgeHandoff(input: HandoffAcknowledgeInput) {
        return trpcClient.nursing.acknowledgeHandoff.mutate(input)
      },
      async generateHandoffDraft(input: GenerateHandoffDraftInput) {
        return trpcClient.nursing.generateHandoffDraft.mutate(input)
      },
    },
  }
}
```
</action>

<acceptance_criteria>
- `apps/mobile-staff/src/lib/data-layer/runtime.ts` includes nursing operations in createMobileRuntime
- All nursing operations use trpcClient.nursing.* for API calls
- Runtime implements DataLayerRuntime interface fully
</acceptance_criteria>

<automated>false</automated>

## Task 3.2: Update Patient Chart with Vitals and MAR Tabs

<read_first>
- apps/mobile-staff/src/app/patient/[id].tsx (current implementation)
- .planning/phases/22-nurse-clinical-tools/22-CONTEXT.md (tab pattern reference)
</read_first>

<action>
Update `apps/mobile-staff/src/app/patient/[id].tsx` to add Vitals and MAR tabs:

```typescript
// Change activeTab state to include new tabs:
type TabType = 'overview' | 'appointments' | 'tasks' | 'vitals' | 'mar';
const [activeTab, setActiveTab] = useState<TabType>('overview');

// Update tab buttons:
{(['overview', 'appointments', 'tasks', 'vitals', 'mar'] as const).map((tab) => (
  <TouchableOpacity
    key={tab}
    onPress={() => setActiveTab(tab)}
    className={`px-3 py-2 rounded-full ${activeTab === tab ? 'bg-primary-600' : 'bg-white border border-gray-200'}`}
  >
    <Text className={activeTab === tab ? 'text-white font-medium capitalize text-sm' : 'text-gray-700 capitalize text-sm'}>
      {tab}
    </Text>
  </TouchableOpacity>
))}

// Add vitals tab content:
{activeTab === 'vitals' && (
  <View className="bg-white p-4 rounded-2xl border border-gray-200">
    <View className="flex-row justify-between items-center mb-4">
      <Text className="text-gray-900 font-semibold">Vital Signs</Text>
      <TouchableOpacity 
        onPress={() => router.push(`/patient/${patientId}/vitals` as any)}
        className="bg-primary-600 px-4 py-2 rounded-lg"
      >
        <Text className="text-white font-medium text-sm">Record Vitals</Text>
      </TouchableOpacity>
    </View>
    
    <VitalsHistory patientId={patientId} />
  </View>
)}

// Add mar tab content:
{activeTab === 'mar' && (
  <View className="bg-white p-4 rounded-2xl border border-gray-200">
    <View className="flex-row justify-between items-center mb-4">
      <Text className="text-gray-900 font-semibold">Medication Administration</Text>
      <TouchableOpacity 
        onPress={() => router.push(`/patient/${patientId}/mar` as any)}
        className="bg-primary-600 px-4 py-2 rounded-lg"
      >
        <Text className="text-white font-medium text-sm">Document MAR</Text>
      </TouchableOpacity>
    </View>
    
    <MARHistory patientId={patientId} />
  </View>
)}
```

Add imports at top:
```typescript
import { VitalsHistory } from '../../components/vitals/VitalsHistory'
import { MARHistory } from '../../components/mar/MARHistory'
```
</action>

<acceptance_criteria>
- `apps/mobile-staff/src/app/patient/[id].tsx` has vitals and mar tab types
- Tab buttons include 'vitals' and 'mar' options
- Vitals tab shows Record Vitals button linking to /patient/[id]/vitals
- MAR tab shows Document MAR button linking to /patient/[id]/mar
- Vitals tab renders VitalsHistory component
- MAR tab renders MARHistory component
</acceptance_criteria>

<automated>false</automated>

## Task 3.3: Create Vitals History Component with Sparklines

<read_first>
- apps/mobile-staff/src/app/patient/[id].tsx (component patterns)
- packages/data-layer/src/nursing/hooks.ts (useVitalsListQuery hook)
</read_first>

<action>
Create `apps/mobile-staff/src/components/vitals/VitalsHistory.tsx`:

<action>
Create `apps/mobile-staff/src/components/vitals/VitalsHistory.tsx`:

```typescript
import { View, Text, ScrollView, ActivityIndicator } from 'react-native'
import { useVitalsListQuery } from '@khanect/data-layer/nursing'
import { useDataLayerRuntime } from '../../hooks/useDataLayerRuntime'
import { VitalsSparkline } from './VitalsSparkline'

interface VitalsHistoryProps {
  patientId: string
}

export function VitalsHistory({ patientId }: VitalsHistoryProps) {
  const runtime = useDataLayerRuntime()
  const { data, isLoading } = useVitalsListQuery(runtime, {
    patientId,
    limit: 20,
  })

  if (isLoading) {
    return <ActivityIndicator className="py-8" />
  }

  const vitals = data?.vitals ?? []

  if (vitals.length === 0) {
    return (
      <View className="py-8 items-center">
        <Text className="text-gray-500">No vitals recorded yet</Text>
      </View>
    )
  }

  // Group vitals by type for sparklines
  const temps = vitals.filter(v => v.temperature).map(v => ({ value: v.temperature!, time: v.recordedAt }))
  const bps = vitals.filter(v => v.bpSystolic).map(v => ({ value: v.bpSystolic!, time: v.recordedAt }))
  const pulses = vitals.filter(v => v.pulse).map(v => ({ value: v.pulse!, time: v.recordedAt }))
  const spO2s = vitals.filter(v => v.spo2).map(v => ({ value: v.spo2!, time: v.recordedAt }))

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-4 px-4">
      <View className="flex-row gap-4">
        {temps.length > 0 && (
          <VitalsSparkline 
            title="Temp (°F)" 
            data={temps} 
            color="#ef4444"
            normalRange={{ min: 97, max: 99.5 }}
          />
        )}
        {bps.length > 0 && (
          <VitalsSparkline 
            title="BP (sys)" 
            data={bps} 
            color="#3b82f6"
            normalRange={{ min: 90, max: 140 }}
          />
        )}
        {pulses.length > 0 && (
          <VitalsSparkline 
            title="Pulse" 
            data={pulses} 
            color="#22c55e"
            normalRange={{ min: 60, max: 100 }}
          />
        )}
        {spO2s.length > 0 && (
          <VitalsSparkline 
            title="SpO2 (%)" 
            data={spO2s} 
            color="#a855f7"
            normalRange={{ min: 95, max: 100 }}
          />
        )}
      </View>
    </ScrollView>
  )
}
```

Create `apps/mobile-staff/src/components/vitals/VitalsSparkline.tsx`:

```typescript
import { View, Text, Dimensions } from 'react-native'
import Svg, { Path, Line, Circle } from 'react-native-svg'

interface DataPoint {
  value: number
  time: string
}

interface VitalsSparklineProps {
  title: string
  data: DataPoint[]
  color: string
  normalRange?: { min: number; max: number }
}

const { width } = Dimensions.get('window')
const CHART_WIDTH = 120
const CHART_HEIGHT = 60

export function VitalsSparkline({ title, data, color, normalRange }: VitalsSparklineProps) {
  if (data.length < 2) {
    return (
      <View className="bg-gray-50 rounded-xl p-3 w-32">
        <Text className="text-gray-600 text-xs font-medium mb-1">{title}</Text>
        <Text className="text-gray-900 text-lg font-bold">{data[0]?.value.toFixed(1) ?? '--'}</Text>
      </View>
    )
  }

  const values = data.map(d => d.value)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min || 1
  const latest = data[data.length - 1].value

  // Build path
  const points = data.map((d, i) => ({
    x: (i / (data.length - 1)) * CHART_WIDTH,
    y: CHART_HEIGHT - ((d.value - min) / range) * CHART_HEIGHT,
  }))

  const pathD = points.reduce((acc, p, i) => 
    acc + (i === 0 ? `M ${p.x} ${p.y}` : ` L ${p.x} ${p.y}`), ''
  )

  const isAbnormal = normalRange && (latest < normalRange.min || latest > normalRange.max)

  return (
    <View className={`rounded-xl p-3 w-32 ${isAbnormal ? 'bg-red-50 border border-red-200' : 'bg-gray-50'}`}>
      <Text className="text-gray-600 text-xs font-medium mb-1">{title}</Text>
      <Text className={`text-lg font-bold ${isAbnormal ? 'text-red-600' : 'text-gray-900'}`}>
        {latest.toFixed(1)}
      </Text>
      
      <Svg width={CHART_WIDTH} height={CHART_HEIGHT} className="mt-2">
        {/* Normal range indicator */}
        {normalRange && (
          <Line
            x1="0"
            y1={CHART_HEIGHT - ((normalRange.min - min) / range) * CHART_HEIGHT}
            x2={CHART_WIDTH}
            y2={CHART_HEIGHT - ((normalRange.min - min) / range) * CHART_HEIGHT}
            stroke="#22c55e"
            strokeWidth="1"
            strokeDasharray="2,2"
            opacity={0.5}
          />
        )}
        
        {/* Sparkline */}
        <Path d={pathD} fill="none" stroke={color} strokeWidth="2" />
        
        {/* Latest point */}
        <Circle 
          cx={points[points.length - 1].x} 
          cy={points[points.length - 1].y} 
          r="3" 
          fill={isAbnormal ? '#ef4444' : color} 
        />
      </Svg>
      
      <Text className="text-gray-400 text-xs mt-1">
        {data.length} readings
      </Text>
    </View>
  )
}
```
</action>

<acceptance_criteria>
- `apps/mobile-staff/src/components/vitals/VitalsHistory.tsx` exists
- Uses useVitalsListQuery hook from @khanect/data-layer
- Groups vitals by type (temp, BP, pulse, SpO2) for sparkline display
- `apps/mobile-staff/src/components/vitals/VitalsSparkline.tsx` exists
- Renders SVG sparkline with latest value and normal range indicators
- Shows red background for abnormal values outside normalRange
</acceptance_criteria>

<automated>false</automated>

## Task 3.3b: Create MAR History Component

<read_first>
- apps/mobile-staff/src/components/vitals/VitalsHistory.tsx (just created)
- packages/data-layer/src/nursing/hooks.ts (useMARListQuery hook)
</read_first>

<action>
Create `apps/mobile-staff/src/components/mar/MARHistory.tsx`:

```typescript
import { View, Text, ScrollView, ActivityIndicator } from 'react-native'
import { useMARListQuery } from '@khanect/data-layer/nursing'
import { useDataLayerRuntime } from '../../hooks/useDataLayerRuntime'

interface MARHistoryProps {
  patientId: string
}

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  given: { bg: 'bg-green-100', text: 'text-green-800' },
  refused: { bg: 'bg-yellow-100', text: 'text-yellow-800' },
  unavailable: { bg: 'bg-gray-100', text: 'text-gray-800' },
  held: { bg: 'bg-orange-100', text: 'text-orange-800' },
  missed: { bg: 'bg-red-100', text: 'text-red-800' },
  partial: { bg: 'bg-blue-100', text: 'text-blue-800' },
}

export function MARHistory({ patientId }: MARHistoryProps) {
  const runtime = useDataLayerRuntime()
  const { data, isLoading } = useMARListQuery(runtime, {
    patientId,
    limit: 20,
  })

  if (isLoading) {
    return <ActivityIndicator className="py-8" />
  }

  const entries = data?.entries ?? []

  if (entries.length === 0) {
    return (
      <View className="py-8 items-center">
        <Text className="text-gray-500">No medication records yet</Text>
      </View>
    )
  }

  return (
    <ScrollView className="-mx-4 px-4">
      {entries.map((entry, index) => {
        const statusStyle = STATUS_COLORS[entry.status] ?? STATUS_COLORS.unavailable
        const time = new Date(entry.administeredTime).toLocaleString()
        
        return (
          <View key={entry.id} className={`bg-white rounded-xl p-4 mb-3 border border-gray-200 ${index === 0 ? 'border-l-4 border-l-primary-500' : ''}`}>
            <View className="flex-row justify-between items-start mb-2">
              <View className={`px-2 py-1 rounded-full ${statusStyle.bg}`}>
                <Text className={`text-xs font-medium capitalize ${statusStyle.text}`}>
                  {entry.status}
                </Text>
              </View>
              <Text className="text-gray-400 text-xs">{time}</Text>
            </View>
            
            {entry.prnReason && (
              <View className="mb-2">
                <Text className="text-gray-600 text-sm">
                  <Text className="font-medium">PRN Reason:</Text> {entry.prnReason}
                </Text>
                {entry.prnEffectiveness && (
                  <Text className="text-gray-500 text-xs mt-1">
                    Effectiveness: {entry.prnEffectiveness}/5
                  </Text>
                )}
              </View>
            )}
            
            {entry.barcodeVerified && (
              <Text className="text-green-600 text-xs">✓ Barcode verified</Text>
            )}
            
            {entry.notes && (
              <Text className="text-gray-500 text-sm mt-2 italic" numberOfLines={2}>
                "{entry.notes}"
              </Text>
            )}
          </View>
        )
      })}
    </ScrollView>
  )
}
```
</action>

<acceptance_criteria>
- `apps/mobile-staff/src/components/mar/MARHistory.tsx` exists
- Uses useMARListQuery hook from @khanect/data-layer
- Shows all 6 MAR statuses with color-coded badges
- Displays PRN reason and effectiveness when present
- Shows barcode verification status
- Most recent entry has highlighted border
</acceptance_criteria>

<automated>false</automated>

## Task 3.4: Create Vitals Entry Screen

<read_first>
- apps/mobile-staff/src/app/patient/[id].tsx (screen patterns)
- .planning/phases/22-nurse-clinical-tools/22-CONTEXT.md (D-A1: all fields optional, D-A2: scheduled + spot-check)
</read_first>

<action>
Create `apps/mobile-staff/src/app/patient/vitals.tsx`:

```typescript
import { View, Text, TextInput, ScrollView, TouchableOpacity, Alert } from 'react-native'
import { useRouter, useLocalSearchParams } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useState } from 'react'
import { useRecordVitalsMutation } from '@khanect/data-layer/nursing'
import { useDataLayerRuntime } from '../../hooks/useDataLayerRuntime'
import { useVitalsSync } from '../../hooks/useVitalsSync'

export default function VitalsEntryScreen() {
  const router = useRouter()
  const { id: patientId } = useLocalSearchParams<{ id: string }>()
  const runtime = useDataLayerRuntime()
  const recordVitals = useRecordVitalsMutation(runtime)
  const { queueOfflineVital, isOnline } = useVitalsSync()

  const [vitals, setVitals] = useState({
    temperature: '',
    bpSystolic: '',
    bpDiastolic: '',
    pulse: '',
    respiratoryRate: '',
    spo2: '',
    painScore: '',
    glucose: '',
    weightKg: '',
    heightCm: '',
    notes: '',
  })
  const [source, setSource] = useState<'scheduled' | 'spot_check'>('spot_check')

  const isCritical = () => {
    const temp = parseFloat(vitals.temperature)
    const sys = parseInt(vitals.bpSystolic)
    const hr = parseInt(vitals.pulse)
    const o2 = parseInt(vitals.spo2)
    const pain = parseInt(vitals.painScore)

    return (
      (temp > 104 || temp < 95) ||
      (o2 < 90) ||
      (sys > 180 || sys < 90) ||
      (hr > 120 || hr < 50) ||
      (pain >= 8)
    )
  }

  const handleSubmit = async () => {
    const input = {
      patientId,
      source,
      temperature: vitals.temperature ? parseFloat(vitals.temperature) : undefined,
      bpSystolic: vitals.bpSystolic ? parseInt(vitals.bpSystolic) : undefined,
      bpDiastolic: vitals.bpDiastolic ? parseInt(vitals.bpDiastolic) : undefined,
      pulse: vitals.pulse ? parseInt(vitals.pulse) : undefined,
      respiratoryRate: vitals.respiratoryRate ? parseInt(vitals.respiratoryRate) : undefined,
      spo2: vitals.spo2 ? parseInt(vitals.spo2) : undefined,
      painScore: vitals.painScore ? parseInt(vitals.painScore) : undefined,
      glucose: vitals.glucose ? parseInt(vitals.glucose) : undefined,
      weightKg: vitals.weightKg ? parseFloat(vitals.weightKg) : undefined,
      heightCm: vitals.heightCm ? parseFloat(vitals.heightCm) : undefined,
      notes: vitals.notes || undefined,
    }

    try {
      if (isCritical() || isOnline) {
        // Critical values and online mode: sync immediately
        await recordVitals.mutateAsync(input)
        Alert.alert('Success', isCritical() ? 'Critical vitals recorded and alert sent' : 'Vitals recorded')
      } else {
        // Offline mode with routine vitals: queue for later
        queueOfflineVital(input)
        Alert.alert('Queued', 'Vitals saved locally and will sync when online')
      }
      router.back()
    } catch (error) {
      Alert.alert('Error', 'Failed to record vitals')
    }
  }

  const InputField = ({ label, value, onChange, placeholder, keyboard = 'numeric' }: any) => (
    <View className="mb-4">
      <Text className="text-gray-700 font-medium mb-1">{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        keyboardType={keyboard}
        className="bg-white border border-gray-200 rounded-lg px-4 py-3 text-gray-900"
      />
    </View>
  )

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1 p-4">
        <Text className="text-2xl font-bold text-gray-900 mb-4">Record Vital Signs</Text>
        
        {/* Source selector */}
        <View className="flex-row gap-2 mb-6">
          {(['spot_check', 'scheduled'] as const).map((s) => (
            <TouchableOpacity
              key={s}
              onPress={() => setSource(s)}
              className={`flex-1 py-3 rounded-lg ${source === s ? 'bg-primary-600' : 'bg-white border border-gray-200'}`}
            >
              <Text className={`text-center font-medium ${source === s ? 'text-white' : 'text-gray-700'}`}>
                {s === 'spot_check' ? 'Spot Check' : 'Scheduled'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <InputField label="Temperature (°F)" value={vitals.temperature} onChange={(v: string) => setVitals({...vitals, temperature: v})} placeholder="98.6" />
        
        <View className="flex-row gap-4">
          <View className="flex-1">
            <InputField label="BP Systolic" value={vitals.bpSystolic} onChange={(v: string) => setVitals({...vitals, bpSystolic: v})} placeholder="120" />
          </View>
          <View className="flex-1">
            <InputField label="BP Diastolic" value={vitals.bpDiastolic} onChange={(v: string) => setVitals({...vitals, bpDiastolic: v})} placeholder="80" />
          </View>
        </View>

        <View className="flex-row gap-4">
          <View className="flex-1">
            <InputField label="Pulse (bpm)" value={vitals.pulse} onChange={(v: string) => setVitals({...vitals, pulse: v})} placeholder="72" />
          </View>
          <View className="flex-1">
            <InputField label="SpO2 (%)" value={vitals.spo2} onChange={(v: string) => setVitals({...vitals, spo2: v})} placeholder="98" />
          </View>
        </View>

        <View className="flex-row gap-4">
          <View className="flex-1">
            <InputField label="Respiratory Rate" value={vitals.respiratoryRate} onChange={(v: string) => setVitals({...vitals, respiratoryRate: v})} placeholder="16" />
          </View>
          <View className="flex-1">
            <InputField label="Pain Score (0-10)" value={vitals.painScore} onChange={(v: string) => setVitals({...vitals, painScore: v})} placeholder="0" />
          </View>
        </View>

        <InputField label="Glucose (mg/dL)" value={vitals.glucose} onChange={(v: string) => setVitals({...vitals, glucose: v})} placeholder="100" />
        
        <View className="flex-row gap-4">
          <View className="flex-1">
            <InputField label="Weight (kg)" value={vitals.weightKg} onChange={(v: string) => setVitals({...vitals, weightKg: v})} placeholder="70" />
          </View>
          <View className="flex-1">
            <InputField label="Height (cm)" value={vitals.heightCm} onChange={(v: string) => setVitals({...vitals, heightCm: v})} placeholder="170" />
          </View>
        </View>

        <View className="mb-4">
          <Text className="text-gray-700 font-medium mb-1">Notes</Text>
          <TextInput
            value={vitals.notes}
            onChangeText={(v) => setVitals({...vitals, notes: v})}
            placeholder="Additional observations..."
            multiline
            numberOfLines={3}
            className="bg-white border border-gray-200 rounded-lg px-4 py-3 text-gray-900"
            textAlignVertical="top"
          />
        </View>

        {isCritical() && (
          <View className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
            <Text className="text-red-800 font-semibold">⚠️ Critical Values Detected</Text>
            <Text className="text-red-600 text-sm mt-1">
              These vitals will trigger an immediate alert and require online sync.
            </Text>
          </View>
        )}

        <TouchableOpacity 
          onPress={handleSubmit}
          className="bg-primary-600 py-4 rounded-xl mb-4"
        >
          <Text className="text-white text-center font-semibold text-lg">Save Vitals</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          onPress={() => router.back()}
          className="py-4"
        >
          <Text className="text-gray-500 text-center">Cancel</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  )
}
```
</action>

<acceptance_criteria>
- `apps/mobile-staff/src/app/patient/vitals.tsx` exists
- Form includes all vitals fields: temperature, BP (sys/dia), pulse, SpO2, RR, pain, glucose, weight, height, notes
- All fields are optional (can be left empty)
- Source selector for 'spot_check' vs 'scheduled' per D-A2
- Critical value detection: temp >104/<95, SpO2 <90, BP >180/<90, HR >120/<50, pain >=8
- Shows critical value warning banner when detected
- Critical values force immediate sync (no offline queue)
</acceptance_criteria>

<automated>false</automated>

## Task 3.5: Create Offline Vitals Sync Hook

<read_first>
- .planning/phases/22-nurse-clinical-tools/22-CONTEXT.md (D-D1: hybrid sync for vitals, D-D3: field-level merge)
- apps/mobile-staff/src/lib/sync/ (existing sync patterns if any)
- apps/mobile-staff/package.json (verify AsyncStorage dependency)
</read_first>

<action>
First, verify AsyncStorage is in package.json:
```bash
grep -q "@react-native-async-storage/async-storage" apps/mobile-staff/package.json || echo "WARNING: AsyncStorage not found - add dependency"
```

Create `apps/mobile-staff/src/hooks/useVitalsSync.ts` with field-level conflict detection:

```typescript
import { useState, useEffect, useCallback } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import NetInfo from '@react-native-community/netinfo'
import type { VitalsInput } from '@khanect/data-layer/contracts/nursing'

const OFFLINE_VITALS_QUEUE_KEY = '@vitals_queue'
const CONFLICT_REVIEW_KEY = '@vitals_conflicts'

interface QueuedVital extends VitalsInput {
  queuedAt: string
  retryCount: number
  syncId: string
}

interface ConflictRecord {
  syncId: string
  localVital: QueuedVital
  serverVital: any
  conflictingFields: string[]
  detectedAt: string
  patientId: string
  requiresChargeNurseReview: boolean
}

// Field-level merge: compare individual fields, flag conflicts
function detectFieldConflicts(local: any, server: any): { conflicts: string[]; merged: any } {
  const vitalFields = ['temperature', 'bpSystolic', 'bpDiastolic', 'pulse', 'respiratoryRate', 'spo2', 'painScore', 'glucose', 'weightKg', 'heightCm']
  const conflicts: string[] = []
  const merged: any = { ...server }

  for (const field of vitalFields) {
    const localVal = local[field]
    const serverVal = server[field]
    
    // Both have values and they differ = conflict
    if (localVal != null && serverVal != null && localVal !== serverVal) {
      conflicts.push(field)
      merged[`${field}_conflict`] = { local: localVal, server: serverVal }
    } else if (localVal != null) {
      // Only local has value, use it
      merged[field] = localVal
    }
    // Otherwise keep server value
  }

  // Notes always append with timestamp if different
  if (local.notes && local.notes !== server.notes) {
    merged.notes = server.notes 
      ? `${server.notes}\n[Update ${new Date().toISOString()}]: ${local.notes}`
      : local.notes
  }

  return { conflicts, merged }
}

export function useVitalsSync() {
  const [isOnline, setIsOnline] = useState(true)
  const [queue, setQueue] = useState<QueuedVital[]>([])
  const [isSyncing, setIsSyncing] = useState(false)
  const [conflicts, setConflicts] = useState<ConflictRecord[]>([])

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsOnline(state.isConnected ?? false)
    })
    loadQueue()
    loadConflicts()
    return unsubscribe
  }, [])

  // Auto-sync when coming online
  useEffect(() => {
    if (isOnline && queue.length > 0 && !isSyncing) {
      syncQueue()
    }
  }, [isOnline, queue.length])

  const loadQueue = async () => {
    try {
      const stored = await AsyncStorage.getItem(OFFLINE_VITALS_QUEUE_KEY)
      if (stored) {
        setQueue(JSON.parse(stored))
      }
    } catch (e) {
      console.error('Failed to load vitals queue:', e)
    }
  }

  const loadConflicts = async () => {
    try {
      const stored = await AsyncStorage.getItem(CONFLICT_REVIEW_KEY)
      if (stored) {
        setConflicts(JSON.parse(stored))
      }
    } catch (e) {
      console.error('Failed to load conflicts:', e)
    }
  }

  const saveQueue = async (newQueue: QueuedVital[]) => {
    try {
      await AsyncStorage.setItem(OFFLINE_VITALS_QUEUE_KEY, JSON.stringify(newQueue))
      setQueue(newQueue)
    } catch (e) {
      console.error('Failed to save vitals queue:', e)
    }
  }

  const saveConflicts = async (newConflicts: ConflictRecord[]) => {
    try {
      await AsyncStorage.setItem(CONFLICT_REVIEW_KEY, JSON.stringify(newConflicts))
      setConflicts(newConflicts)
    } catch (e) {
      console.error('Failed to save conflicts:', e)
    }
  }

  const queueOfflineVital = useCallback(async (vital: VitalsInput) => {
    const queued: QueuedVital = {
      ...vital,
      queuedAt: new Date().toISOString(),
      retryCount: 0,
      syncId: `${vital.patientId}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    }
    const newQueue = [...queue, queued]
    await saveQueue(newQueue)
  }, [queue])

  const syncQueue = useCallback(async () => {
    if (isSyncing || queue.length === 0) return
    
    setIsSyncing(true)
    const failed: QueuedVital[] = []
    const newConflicts: ConflictRecord[] = []

    for (const vital of queue) {
      try {
        // Check for existing server record (409 conflict scenario)
        const existingServer = await checkServerForExisting(vital)
        
        if (existingServer) {
          // Field-level conflict detection per D-D3
          const { conflicts: fieldConflicts, merged } = detectFieldConflicts(vital, existingServer)
          
          if (fieldConflicts.length > 0) {
            // Conflict detected - flag for charge nurse review
            const conflict: ConflictRecord = {
              syncId: vital.syncId,
              localVital: vital,
              serverVital: existingServer,
              conflictingFields: fieldConflicts,
              detectedAt: new Date().toISOString(),
              patientId: vital.patientId,
              requiresChargeNurseReview: true,
            }
            newConflicts.push(conflict)
            continue // Don't sync this one - needs review
          } else {
            // No conflicts - safe to update with merged data
            await updateServerWithMerged(vital.syncId, merged)
          }
        } else {
          // No conflict - normal sync
          await syncVitalToServer(vital)
        }
      } catch (e) {
        if (vital.retryCount < 3) {
          failed.push({ ...vital, retryCount: vital.retryCount + 1 })
        } else {
          // Max retries - flag for review
          const conflict: ConflictRecord = {
            syncId: vital.syncId,
            localVital: vital,
            serverVital: null,
            conflictingFields: ['sync_failed'],
            detectedAt: new Date().toISOString(),
            patientId: vital.patientId,
            requiresChargeNurseReview: true,
          }
          newConflicts.push(conflict)
        }
      }
    }

    await saveQueue(failed)
    if (newConflicts.length > 0) {
      await saveConflicts([...conflicts, ...newConflicts])
    }
    setIsSyncing(false)
  }, [queue, isSyncing, conflicts])

  const resolveConflict = useCallback(async (syncId: string, resolution: 'local' | 'server' | 'merged', mergedData?: any) => {
    const conflict = conflicts.find(c => c.syncId === syncId)
    if (!conflict) return

    try {
      if (resolution === 'local') {
        await syncVitalToServer(conflict.localVital)
      } else if (resolution === 'server') {
        // Keep server value - just remove conflict
      } else if (resolution === 'merged' && mergedData) {
        await updateServerWithMerged(syncId, mergedData)
      }

      // Remove resolved conflict
      const updatedConflicts = conflicts.filter(c => c.syncId !== syncId)
      await saveConflicts(updatedConflicts)
    } catch (e) {
      console.error('Failed to resolve conflict:', e)
    }
  }, [conflicts])

  const clearQueue = useCallback(async () => {
    await AsyncStorage.removeItem(OFFLINE_VITALS_QUEUE_KEY)
    setQueue([])
  }, [])

  const clearConflicts = useCallback(async () => {
    await AsyncStorage.removeItem(CONFLICT_REVIEW_KEY)
    setConflicts([])
  }, [])

  // Placeholder functions - implement with actual API calls
  const checkServerForExisting = async (vital: QueuedVital): Promise<any | null> => {
    // TODO: Implement server check for existing vitals within time window
    return null
  }
  const syncVitalToServer = async (vital: QueuedVital): Promise<void> => {
    // TODO: Implement actual sync via runtime
    console.log('Syncing vital:', vital)
  }
  const updateServerWithMerged = async (syncId: string, data: any): Promise<void> => {
    // TODO: Implement merged update
    console.log('Updating with merged:', syncId, data)
  }

  return {
    isOnline,
    queue,
    isSyncing,
    conflicts,
    queueOfflineVital,
    syncQueue,
    resolveConflict,
    clearQueue,
    clearConflicts,
    queueSize: queue.length,
    pendingConflicts: conflicts.length,
    requiresChargeNurseReview: conflicts.some(c => c.requiresChargeNurseReview),
  }
}

```typescript
import { useState, useEffect, useCallback } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import NetInfo from '@react-native-community/netinfo'
import type { VitalsInput } from '@khanect/data-layer/contracts/nursing'

const OFFLINE_VITALS_QUEUE_KEY = '@vitals_queue'

interface QueuedVital extends VitalsInput {
  queuedAt: string
  retryCount: number
}

export function useVitalsSync() {
  const [isOnline, setIsOnline] = useState(true)
  const [queue, setQueue] = useState<QueuedVital[]>([])
  const [isSyncing, setIsSyncing] = useState(false)

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsOnline(state.isConnected ?? false)
    })
    loadQueue()
    return unsubscribe
  }, [])

  // Auto-sync when coming online
  useEffect(() => {
    if (isOnline && queue.length > 0 && !isSyncing) {
      syncQueue()
    }
  }, [isOnline, queue.length])

  const loadQueue = async () => {
    try {
      const stored = await AsyncStorage.getItem(OFFLINE_VITALS_QUEUE_KEY)
      if (stored) {
        setQueue(JSON.parse(stored))
      }
    } catch (e) {
      console.error('Failed to load vitals queue:', e)
    }
  }

  const saveQueue = async (newQueue: QueuedVital[]) => {
    try {
      await AsyncStorage.setItem(OFFLINE_VITALS_QUEUE_KEY, JSON.stringify(newQueue))
      setQueue(newQueue)
    } catch (e) {
      console.error('Failed to save vitals queue:', e)
    }
  }

  const queueOfflineVital = useCallback(async (vital: VitalsInput) => {
    const queued: QueuedVital = {
      ...vital,
      queuedAt: new Date().toISOString(),
      retryCount: 0,
    }
    const newQueue = [...queue, queued]
    await saveQueue(newQueue)
  }, [queue])

  const syncQueue = useCallback(async () => {
    if (isSyncing || queue.length === 0) return
    
    setIsSyncing(true)
    const failed: QueuedVital[] = []

    for (const vital of queue) {
      try {
        // This would call the actual API through the runtime
        // For now, we assume success if online
        console.log('Syncing vital:', vital)
      } catch (e) {
        if (vital.retryCount < 3) {
          failed.push({ ...vital, retryCount: vital.retryCount + 1 })
        }
      }
    }

    await saveQueue(failed)
    setIsSyncing(false)
  }, [queue, isSyncing])

  const clearQueue = useCallback(async () => {
    await AsyncStorage.removeItem(OFFLINE_VITALS_QUEUE_KEY)
    setQueue([])
  }, [])

  return {
    isOnline,
    queue,
    isSyncing,
    queueOfflineVital,
    syncQueue,
    clearQueue,
    queueSize: queue.length,
  }
}
```
</action>

<acceptance_criteria>
- `apps/mobile-staff/src/hooks/useVitalsSync.ts` exists
- Hook tracks online/offline state using NetInfo
- Maintains queue of vitals in AsyncStorage for offline scenarios
- queueOfflineVital function adds vitals to local queue with unique syncId
- syncQueue attempts to sync queued items when online
- Field-level conflict detection (detectFieldConflicts function)
- Conflicts flagged for charge nurse review (requiresChargeNurseReview)
- Tracks retry count for failed syncs (max 3 retries)
- resolveConflict function allows local/server/merged resolution
- @react-native-async-storage/async-storage dependency verified in package.json
</acceptance_criteria>

<automated>false</automated>

## Task 3.6: Create MAR Entry Screen

<read_first>
- .planning/phases/22-nurse-clinical-tools/22-CONTEXT.md (D-B2: 6 statuses, D-B3: PRN workflow, D-D2: online-only)
- apps/mobile-staff/src/app/patient/vitals.tsx (form patterns)
</read_first>

<action>
Create `apps/mobile-staff/src/app/patient/mar.tsx`:

```typescript
import { View, Text, TextInput, ScrollView, TouchableOpacity, Alert, Switch } from 'react-native'
import { useRouter, useLocalSearchParams } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useState } from 'react'
import { useRecordMAREntryMutation } from '@khanect/data-layer/nursing'
import { useDataLayerRuntime } from '../../hooks/useDataLayerRuntime'
import NetInfo from '@react-native-community/netinfo'

type MARStatus = 'given' | 'refused' | 'unavailable' | 'held' | 'missed' | 'partial'

const MAR_STATUSES: { value: MARStatus; label: string; color: string }[] = [
  { value: 'given', label: 'Given', color: 'bg-green-500' },
  { value: 'refused', label: 'Refused', color: 'bg-yellow-500' },
  { value: 'unavailable', label: 'Unavailable', color: 'bg-gray-500' },
  { value: 'held', label: 'Held per Protocol', color: 'bg-orange-500' },
  { value: 'missed', label: 'Missed', color: 'bg-red-500' },
  { value: 'partial', label: 'Partial Dose', color: 'bg-blue-500' },
]

export default function MAREntryScreen() {
  const router = useRouter()
  const { id: patientId } = useLocalSearchParams<{ id: string }>()
  const runtime = useDataLayerRuntime()
  const recordMAR = useRecordMAREntryMutation(runtime)

  const [status, setStatus] = useState<MARStatus>('given')
  const [barcodeVerified, setBarcodeVerified] = useState(false)
  const [prnReason, setPrnReason] = useState('')
  const [prnEffectiveness, setPrnEffectiveness] = useState('')
  const [notes, setNotes] = useState('')

  const handleSubmit = async () => {
    // MAR is strictly online-only per D-D2
    const netInfo = await NetInfo.fetch()
    if (!netInfo.isConnected) {
      Alert.alert(
        'Online Required',
        'Medication Administration Records require an internet connection for patient safety.',
        [{ text: 'OK' }]
      )
      return
    }

    const input = {
      patientId,
      status,
      barcodeVerified,
      prnReason: prnReason || undefined,
      prnEffectiveness: prnEffectiveness ? parseInt(prnEffectiveness) : undefined,
      notes: notes || undefined,
      idempotencyKey: `${patientId}-${Date.now()}`,
    }

    try {
      await recordMAR.mutateAsync(input)
      Alert.alert('Success', `Medication documented as ${status}`)
      router.back()
    } catch (error) {
      Alert.alert('Error', 'Failed to document MAR entry')
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1 p-4">
        <Text className="text-2xl font-bold text-gray-900 mb-2">Document Medication</Text>
        <Text className="text-gray-500 mb-6">Patient ID: {patientId?.slice(0, 8)}</Text>

        {/* Status selection */}
        <Text className="text-gray-700 font-medium mb-3">Administration Status</Text>
        <View className="flex-row flex-wrap gap-2 mb-6">
          {MAR_STATUSES.map((s) => (
            <TouchableOpacity
              key={s.value}
              onPress={() => setStatus(s.value)}
              className={`px-4 py-3 rounded-lg ${status === s.value ? s.color : 'bg-white border border-gray-200'}`}
            >
              <Text className={`font-medium ${status === s.value ? 'text-white' : 'text-gray-700'}`}>
                {s.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Barcode verification */}
        <View className="bg-white rounded-xl p-4 mb-6 border border-gray-200">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-gray-700 font-medium">Barcode Verification</Text>
            <Switch 
              value={barcodeVerified} 
              onValueChange={setBarcodeVerified}
            />
          </View>
          
          {!barcodeVerified && (
            <TouchableOpacity 
              onPress={() => Alert.alert('Scanner', 'Barcode scanner would open here')}
              className="bg-gray-100 py-3 rounded-lg"
            >
              <Text className="text-center text-gray-700 font-medium">Scan Barcode</Text>
            </TouchableOpacity>
          )}
          
          {barcodeVerified && (
            <Text className="text-green-600 text-sm">✓ Patient and medication verified</Text>
          )}
          
          <Text className="text-gray-400 text-xs mt-2">
            Manual entry available if barcode unreadable
          </Text>
        </View>

        {/* PRN documentation (shown if applicable) */}
        <View className="bg-white rounded-xl p-4 mb-6 border border-gray-200">
          <Text className="text-gray-700 font-medium mb-3">PRN Documentation</Text>
          
          <Text className="text-gray-600 text-sm mb-2">Reason for PRN (if applicable)</Text>
          <TextInput
            value={prnReason}
            onChangeText={setPrnReason}
            placeholder="e.g., Pain, Nausea, Anxiety..."
            className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-900 mb-4"
          />

          <Text className="text-gray-600 text-sm mb-2">Effectiveness Rating (1-5)</Text>
          <View className="flex-row gap-2">
            {[1, 2, 3, 4, 5].map((rating) => (
              <TouchableOpacity
                key={rating}
                onPress={() => setPrnEffectiveness(rating.toString())}
                className={`w-10 h-10 rounded-lg items-center justify-center ${
                  prnEffectiveness === rating.toString() ? 'bg-primary-600' : 'bg-gray-100'
                }`}
              >
                <Text className={prnEffectiveness === rating.toString() ? 'text-white font-bold' : 'text-gray-700'}>
                  {rating}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text className="text-gray-400 text-xs mt-2">1 = Not effective, 5 = Very effective</Text>
        </View>

        {/* Notes */}
        <View className="mb-6">
          <Text className="text-gray-700 font-medium mb-2">Additional Notes</Text>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="Any observations or concerns..."
            multiline
            numberOfLines={4}
            className="bg-white border border-gray-200 rounded-lg px-4 py-3 text-gray-900"
            textAlignVertical="top"
          />
        </View>

        {/* Safety notice */}
        <View className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <Text className="text-blue-800 font-semibold text-sm">Safety Notice</Text>
          <Text className="text-blue-600 text-xs mt-1">
            MAR documentation requires internet connection to prevent double-dosing and ensure patient safety.
          </Text>
        </View>

        <TouchableOpacity 
          onPress={handleSubmit}
          className="bg-primary-600 py-4 rounded-xl mb-4"
        >
          <Text className="text-white text-center font-semibold text-lg">Document Administration</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          onPress={() => router.back()}
          className="py-4"
        >
          <Text className="text-gray-500 text-center">Cancel</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  )
}
```
</action>

<acceptance_criteria>
- `apps/mobile-staff/src/app/patient/mar.tsx` exists
- Shows all 6 MAR status options: Given, Refused, Unavailable, Held, Missed, Partial
- Includes barcode verification toggle with manual fallback
- PRN documentation section with reason and 1-5 effectiveness rating
- Online-only check using NetInfo - blocks submission if offline
- Shows safety notice explaining why online is required
- Generates idempotency key from patientId + timestamp
</acceptance_criteria>

<automated>false</automated>

## Task 3.7: Create Handoff Screen

<read_first>
- .planning/phases/22-nurse-clinical-tools/22-CONTEXT.md (D-C1: AI draft editable, D-C2: hybrid SBAR)
- apps/mobile-staff/src/app/patient/mar.tsx (form patterns)
</read_first>

<action>
Create `apps/mobile-staff/src/app/patient/handoff.tsx`:

```typescript
import { View, Text, TextInput, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native'
import { useRouter, useLocalSearchParams } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useState } from 'react'
import { 
  useCreateHandoffMutation, 
  useGenerateHandoffDraftMutation 
} from '@khanect/data-layer/nursing'
import { useDataLayerRuntime } from '../../hooks/useDataLayerRuntime'

export default function HandoffScreen() {
  const router = useRouter()
  const { id: patientId } = useLocalSearchParams<{ id: string }>()
  const runtime = useDataLayerRuntime()
  const createHandoff = useCreateHandoffMutation(runtime)
  const generateDraft = useGenerateHandoffDraftMutation(runtime)

  const [situation, setSituation] = useState('')
  const [background, setBackground] = useState('')
  const [assessment, setAssessment] = useState('')
  const [recommendation, setRecommendation] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [aiDraftUsed, setAiDraftUsed] = useState(false)

  const handleGenerateDraft = async () => {
    setIsGenerating(true)
    try {
      const now = new Date()
      const shiftStart = new Date(now.getTime() - 8 * 60 * 60 * 1000) // 8 hours ago
      
      const draft = await generateDraft.mutateAsync({
        patientId,
        shiftStart: shiftStart.toISOString(),
        shiftEnd: now.toISOString(),
        includeVitals: true,
        includeMAR: true,
      })

      setSituation(draft.situation)
      setBackground(draft.background)
      setAssessment(draft.assessment)
      setRecommendation(draft.recommendation)
      setAiDraftUsed(true)
    } catch (error) {
      Alert.alert('Error', 'Failed to generate draft')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleSubmit = async () => {
    if (!situation || !background || !assessment || !recommendation) {
      Alert.alert('Error', 'Please fill in all SBAR sections')
      return
    }

    try {
      const now = new Date()
      await createHandoff.mutateAsync({
        patientId,
        shiftStart: new Date(now.getTime() - 8 * 60 * 60 * 1000).toISOString(),
        shiftEnd: now.toISOString(),
        situationText: situation,
        backgroundText: background,
        assessmentText: assessment,
        recommendationText: recommendation,
      })
      Alert.alert('Success', aiDraftUsed ? 'AI-assisted handoff created' : 'Handoff created')
      router.back()
    } catch (error) {
      Alert.alert('Error', 'Failed to create handoff')
    }
  }

  const Section = ({ 
    title, 
    value, 
    onChange, 
    placeholder 
  }: { 
    title: string
    value: string
    onChange: (text: string) => void
    placeholder: string
  }) => (
    <View className="mb-4">
      <Text className="text-gray-700 font-semibold mb-2">{title}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        multiline
        numberOfLines={4}
        className="bg-white border border-gray-200 rounded-lg px-4 py-3 text-gray-900"
        textAlignVertical="top"
      />
    </View>
  )

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1 p-4">
        <Text className="text-2xl font-bold text-gray-900 mb-2">Shift Handoff</Text>
        <Text className="text-gray-500 mb-6">SBAR Format</Text>

        {/* AI Draft Button */}
        <TouchableOpacity
          onPress={handleGenerateDraft}
          disabled={isGenerating}
          className="bg-purple-100 border border-purple-300 rounded-xl p-4 mb-6"
        >
          {isGenerating ? (
            <ActivityIndicator color="#7c3aed" />
          ) : (
            <>
              <Text className="text-purple-800 font-semibold text-center">
                ✨ Generate AI Draft
              </Text>
              <Text className="text-purple-600 text-xs text-center mt-1">
                From recent vitals and MAR history
              </Text>
            </>
          )}
        </TouchableOpacity>

        {aiDraftUsed && (
          <View className="bg-green-50 border border-green-200 rounded-lg p-3 mb-4">
            <Text className="text-green-800 text-sm">
              ✓ AI draft generated. Please review and edit as needed.
            </Text>
          </View>
        )}

        {/* SBAR Form */}
        <View className="bg-white rounded-xl p-4 border border-gray-200">
          <Section
            title="S - Situation (Current Status)"
            value={situation}
            onChange={setSituation}
            placeholder="Patient's current condition, chief complaint, vital signs summary..."
          />

          <Section
            title="B - Background (Relevant History)"
            value={background}
            onChange={setBackground}
            placeholder="Admission reason, relevant medical history, allergies, current medications..."
          />

          <Section
            title="A - Assessment (Clinical Judgment)"
            value={assessment}
            onChange={setAssessment}
            placeholder="Your clinical assessment, changes in condition, response to treatment..."
          />

          <Section
            title="R - Recommendation (Next Steps)"
            value={recommendation}
            onChange={setRecommendation}
            placeholder="Pending orders, monitoring needs, specific concerns to watch for..."
          />
        </View>

        <TouchableOpacity 
          onPress={handleSubmit}
          className="bg-primary-600 py-4 rounded-xl mt-6 mb-4"
        >
          <Text className="text-white text-center font-semibold text-lg">
            Create Handoff
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          onPress={() => router.back()}
          className="py-4"
        >
          <Text className="text-gray-500 text-center">Cancel</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  )
}
```
</action>

<acceptance_criteria>
- `apps/mobile-staff/src/app/patient/handoff.tsx` exists
- SBAR form with 4 sections: Situation, Background, Assessment, Recommendation
- AI Draft generation button that calls useGenerateHandoffDraftMutation
- All 4 SBAR fields are required before submission
- Shows confirmation when AI draft is used
- AI draft pre-fills all 4 sections from patient data
</acceptance_criteria>

<automated>false</automated>

## Task 3.8: Create Push Notification Alerts Hook

<read_first>
- apps/mobile-staff/src/lib/notifications/ (existing notification patterns)
- .planning/phases/22-nurse-clinical-tools/22-CONTEXT.md (D-E2: push + badges, D-E3: escalation)
</read_first>

<action>
Create `apps/mobile-staff/src/hooks/useAlerts.ts`:

```typescript
import { useState, useEffect, useCallback } from 'react'
import * as Notifications from 'expo-notifications'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useDataLayerRuntime } from './useDataLayerRuntime'
import { nursingKeys } from '@khanect/data-layer/query/keys'

export interface NursingAlert {
  id: string
  alertType: 'critical_vitals' | 'missed_medication' | 'overdue_vitals' | 'escalation'
  severity: 'low' | 'medium' | 'high' | 'critical'
  patientId?: string
  patientName?: string
  title: string
  message: string
  acknowledged: boolean
  createdAt: string
}

export function useAlerts(nurseId?: string) {
  const runtime = useDataLayerRuntime()
  const queryClient = useQueryClient()
  const [pushToken, setPushToken] = useState<string | null>(null)

  // Query for alerts
  const { data: alertsData, isLoading } = useQuery({
    queryKey: nursingKeys.alerts(nurseId),
    queryFn: async () => {
      // TODO: Implement via runtime when API available
      return { alerts: [] as NursingAlert[] }
    },
    enabled: !!nurseId,
  })

  const alerts = alertsData?.alerts ?? []
  const unreadCount = alerts.filter(a => !a.acknowledged).length
  const criticalCount = alerts.filter(a => !a.acknowledged && a.severity === 'critical').length

  useEffect(() => {
    registerForPushNotifications()
    
    // Listen for incoming notifications
    const subscription = Notifications.addNotificationReceivedListener(handleNotification)
    const responseSubscription = Notifications.addNotificationResponseReceivedListener(handleNotificationResponse)

    return () => {
      subscription.remove()
      responseSubscription.remove()
    }
  }, [])

  const registerForPushNotifications = async () => {
    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync()
      let finalStatus = existingStatus

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync()
        finalStatus = status
      }

      if (finalStatus !== 'granted') {
        console.log('Push notification permission not granted')
        return
      }

      const token = (await Notifications.getExpoPushTokenAsync()).data
      setPushToken(token)
      
      // TODO: Send token to server for alert registration
      console.log('Push token:', token)
    } catch (error) {
      console.error('Failed to get push token:', error)
    }
  }

  const handleNotification = (notification: Notifications.Notification) => {
    const data = notification.request.content.data as NursingAlert
    console.log('Received notification:', data)
    
    // Refresh alerts query
    queryClient.invalidateQueries({ queryKey: nursingKeys.alerts(nurseId) })
  }

  const handleNotificationResponse = (response: Notifications.NotificationResponse) => {
    const data = response.notification.request.content.data as NursingAlert
    console.log('Notification tapped:', data)
    
    // TODO: Navigate to relevant screen based on alert type
  }

  const acknowledgeAlert = useCallback(async (alertId: string) => {
    // TODO: Implement via runtime
    console.log('Acknowledging alert:', alertId)
    
    // Optimistic update
    queryClient.invalidateQueries({ queryKey: nursingKeys.alerts(nurseId) })
  }, [nurseId, queryClient])

  const scheduleLocalReminder = useCallback(async (title: string, body: string, triggerSeconds: number) => {
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data: { type: 'reminder' },
      },
      trigger: { seconds: triggerSeconds },
    })
  }, [])

  return {
    alerts,
    isLoading,
    unreadCount,
    criticalCount,
    pushToken,
    acknowledgeAlert,
    scheduleLocalReminder,
  }
}
```
</action>

<acceptance_criteria>
- `apps/mobile-staff/src/hooks/useAlerts.ts` exists
- Hook manages push notification registration
- Queries alerts using nursingKeys.alerts
- Listens for incoming notifications via Expo Notifications
- Provides acknowledgeAlert function
- scheduleLocalReminder for local medication reminders
- Tracks unread and critical alert counts
</acceptance_criteria>

<automated>false</automated>

## Verification Criteria

Before claiming complete:

1. **Mobile typecheck:**
   ```bash
   pnpm --filter @khanect/mobile-staff run typecheck
   ```

2. **Mobile tests (no watch mode):**
   ```bash
   pnpm --filter @khanect/mobile-staff exec jest --watchAll=false
   ```

3. **Data layer verification:**
   ```bash
   pnpm --filter @khanect/data-layer exec vitest run
   ```

## PLANNING COMPLETE
