import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { COLORS, SIZES, SHADOWS } from '../utils/theme';
import { getEarnings } from '../services/api';

const PERIODS = ['today', 'week', 'month'];

export default function EarningsScreen() {
  const [period, setPeriod] = useState('week');
  const [data, setData] = useState(null);

  useEffect(() => {
    loadEarnings();
  }, [period]);

  const loadEarnings = async () => {
    try {
      const res = await getEarnings(period);
      setData(res.data);
    } catch {
      setData(PLACEHOLDER_EARNINGS[period]);
    }
  };

  const d = data || PLACEHOLDER_EARNINGS[period];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#f8fffe' }}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Earnings</Text>
      </View>

      {/* Period Selector */}
      <View style={styles.periodRow}>
        {PERIODS.map(p => (
          <TouchableOpacity key={p} style={[styles.periodBtn, period === p && styles.periodBtnActive]} onPress={() => setPeriod(p)}>
            <Text style={[styles.periodText, period === p && styles.periodTextActive]}>{p.charAt(0).toUpperCase() + p.slice(1)}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Main Earnings Card */}
      <View style={styles.earningsCard}>
        <Text style={styles.earningsLabel}>Total Earnings (90%)</Text>
        <Text style={styles.earningsNum}>£{d.total?.toFixed(2)}</Text>
        <Text style={styles.earningsSub}>{d.orders} orders · £{d.avgOrder?.toFixed(2)} avg order</Text>
      </View>

      {/* Breakdown */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Breakdown</Text>
        <View style={styles.breakdownRow}>
          <Text style={styles.breakdownLabel}>Gross order value</Text>
          <Text style={styles.breakdownValue}>£{d.gross?.toFixed(2)}</Text>
        </View>
        <View style={styles.breakdownRow}>
          <Text style={styles.breakdownLabel}>Miller AI commission (10%)</Text>
          <Text style={[styles.breakdownValue, { color: '#e53e3e' }]}>-£{d.commission?.toFixed(2)}</Text>
        </View>
        <View style={styles.breakdownRow}>
          <Text style={styles.breakdownLabel}>Service charges</Text>
          <Text style={[styles.breakdownValue, { color: '#e53e3e' }]}>-£{d.serviceCharges?.toFixed(2)}</Text>
        </View>
        <View style={[styles.breakdownRow, { borderTopWidth: 2, borderTopColor: COLORS.border, paddingTop: 12, marginTop: 4 }]}>
          <Text style={[styles.breakdownLabel, { fontWeight: '900', color: COLORS.text }]}>Your net earnings</Text>
          <Text style={[styles.breakdownValue, { color: COLORS.primary, fontWeight: '900', fontSize: 18 }]}>£{d.total?.toFixed(2)}</Text>
        </View>
      </View>

      {/* Compare */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>💡 vs Just Eat (30% commission)</Text>
        <Text style={styles.compareText}>
          On the same orders with Just Eat, you'd have paid £{d.justEatCommission?.toFixed(2)} in commission.
          {'\n\n'}With Miller AI, you paid just £{d.commission?.toFixed(2)}.
          {'\n\n'}
          <Text style={{ fontWeight: '900', color: COLORS.primary }}>You saved £{(d.justEatCommission - d.commission)?.toFixed(2)} this {period}.</Text>
        </Text>
      </View>

      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

const PLACEHOLDER_EARNINGS = {
  today: { total: 186.30, orders: 22, avgOrder: 9.47, gross: 207.00, commission: 20.70, serviceCharges: 11.00, justEatCommission: 62.10 },
  week: { total: 1247.50, orders: 148, avgOrder: 9.40, gross: 1386.11, commission: 138.61, serviceCharges: 74.00, justEatCommission: 415.83 },
  month: { total: 4892.00, orders: 582, avgOrder: 9.38, gross: 5435.56, commission: 543.56, serviceCharges: 291.00, justEatCommission: 1630.67 },
};

const styles = StyleSheet.create({
  header: { backgroundColor: COLORS.primary, paddingTop: 52, paddingBottom: 20, paddingHorizontal: 20 },
  headerTitle: { fontSize: 24, fontWeight: '900', color: '#fff' },
  periodRow: { flexDirection: 'row', margin: 16, gap: 10 },
  periodBtn: { flex: 1, borderRadius: 50, borderWidth: 2, borderColor: COLORS.border, padding: 10, alignItems: 'center' },
  periodBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  periodText: { fontSize: 14, fontWeight: '700', color: COLORS.textMuted },
  periodTextActive: { color: '#fff' },
  earningsCard: { backgroundColor: COLORS.primary, margin: 16, borderRadius: SIZES.radius, padding: 28, alignItems: 'center' },
  earningsLabel: { fontSize: 14, color: 'rgba(255,255,255,0.8)', fontWeight: '600', marginBottom: 8 },
  earningsNum: { fontSize: 48, fontWeight: '900', color: '#fff' },
  earningsSub: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 8 },
  card: { backgroundColor: '#fff', margin: 16, marginTop: 0, borderRadius: SIZES.radius, padding: 16, ...SHADOWS.small },
  cardTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text, marginBottom: 14 },
  breakdownRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  breakdownLabel: { fontSize: 14, color: COLORS.textMuted, flex: 1 },
  breakdownValue: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  compareText: { fontSize: 15, color: COLORS.textMuted, lineHeight: 24 },
});
