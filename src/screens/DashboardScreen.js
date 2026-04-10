import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { COLORS, SIZES, SHADOWS } from '../utils/theme';
import { getIncomingOrders, getActiveOrders } from '../services/api';

export default function DashboardScreen({ navigation }) {
  const [incoming, setIncoming] = useState([]);
  const [active, setActive] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [todayEarnings, setTodayEarnings] = useState(0);

  const load = async () => {
    try {
      const [inRes, actRes] = await Promise.all([getIncomingOrders(), getActiveOrders()]);
      setIncoming(inRes.data);
      setActive(actRes.data);
      setTodayEarnings(actRes.data.reduce((s, o) => s + (o.total || 0) * 0.9, 0));
    } catch {
      setIncoming(PLACEHOLDER_INCOMING);
      setActive([]);
    }
  };

  useEffect(() => {
    load();
    const poll = setInterval(load, 15000);
    return () => clearInterval(poll);
  }, []);

  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  return (
    <ScrollView style={styles.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Dashboard</Text>
        <Text style={styles.headerSub}>Miller AI Delivery</Text>
      </View>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>{incoming.length}</Text>
          <Text style={styles.statLabel}>New Orders</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>{active.length}</Text>
          <Text style={styles.statLabel}>In Progress</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: COLORS.primaryLight }]}>
          <Text style={[styles.statNum, { color: COLORS.primaryDark }]}>£{todayEarnings.toFixed(0)}</Text>
          <Text style={[styles.statLabel, { color: COLORS.primaryDark }]}>Today (90%)</Text>
        </View>
      </View>

      {/* Incoming Orders */}
      {incoming.length > 0 && (
        <>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>🔔 New Orders ({incoming.length})</Text>
          </View>
          {incoming.map(order => (
            <TouchableOpacity key={order.id} style={[styles.orderCard, styles.orderCardNew]} onPress={() => navigation.navigate('OrderDetail', { order, type: 'incoming' })}>
              <View style={styles.orderTop}>
                <Text style={styles.orderNum}>Order #{order.id}</Text>
                <Text style={styles.orderTime}>{order.time}</Text>
              </View>
              <Text style={styles.orderCustomer}>👤 {order.customerName} · 📍 {order.address}</Text>
              <Text style={styles.orderItems}>{order.items?.map(i => `${i.qty}x ${i.name}`).join(', ')}</Text>
              <View style={styles.orderFooter}>
                <Text style={styles.orderTotal}>£{order.total?.toFixed(2)}</Text>
                <View style={styles.orderActions}>
                  <TouchableOpacity style={styles.rejectBtn} onPress={() => navigation.navigate('OrderDetail', { order, type: 'incoming' })}>
                    <Text style={styles.rejectText}>View</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </>
      )}

      {/* Active Orders */}
      {active.length > 0 && (
        <>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>⏳ In Progress ({active.length})</Text>
          </View>
          {active.map(order => (
            <TouchableOpacity key={order.id} style={styles.orderCard} onPress={() => navigation.navigate('OrderDetail', { order, type: 'active' })}>
              <View style={styles.orderTop}>
                <Text style={styles.orderNum}>Order #{order.id}</Text>
                <View style={styles.statusBadge}><Text style={styles.statusText}>{order.status}</Text></View>
              </View>
              <Text style={styles.orderItems}>{order.items?.map(i => `${i.qty}x ${i.name}`).join(', ')}</Text>
              <Text style={styles.orderTotal}>£{order.total?.toFixed(2)}</Text>
            </TouchableOpacity>
          ))}
        </>
      )}

      {incoming.length === 0 && active.length === 0 && (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>🎉</Text>
          <Text style={styles.emptyText}>All caught up!</Text>
          <Text style={styles.emptySubText}>New orders will appear here.</Text>
        </View>
      )}

      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

const PLACEHOLDER_INCOMING = [
  { id: 'ORD-001', customerName: 'James Wilson', address: '12 Park Lane', time: '2 min ago', total: 24.97, items: [{ qty: 2, name: 'Chicken Burger' }, { qty: 1, name: 'Fries' }] },
];

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fffe' },
  header: { backgroundColor: COLORS.primary, paddingTop: 52, paddingBottom: 20, paddingHorizontal: 20 },
  headerTitle: { fontSize: 24, fontWeight: '900', color: '#fff' },
  headerSub: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  statsRow: { flexDirection: 'row', gap: 12, margin: 16 },
  statCard: { flex: 1, backgroundColor: '#fff', borderRadius: SIZES.radius, padding: 14, alignItems: 'center', ...SHADOWS.small },
  statNum: { fontSize: 26, fontWeight: '900', color: COLORS.text },
  statLabel: { fontSize: 12, color: COLORS.textMuted, fontWeight: '600', marginTop: 4 },
  sectionHeader: { paddingHorizontal: 16, marginBottom: 8 },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: COLORS.text },
  orderCard: { backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 10, borderRadius: SIZES.radius, padding: 16, ...SHADOWS.small },
  orderCardNew: { borderLeftWidth: 4, borderLeftColor: COLORS.primary },
  orderTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  orderNum: { fontSize: 16, fontWeight: '900', color: COLORS.text },
  orderTime: { fontSize: 13, color: COLORS.textMuted },
  orderCustomer: { fontSize: 13, color: COLORS.textMuted, marginBottom: 6 },
  orderItems: { fontSize: 14, color: COLORS.text, marginBottom: 10 },
  orderFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  orderTotal: { fontSize: 18, fontWeight: '900', color: COLORS.primary },
  orderActions: { flexDirection: 'row', gap: 8 },
  rejectBtn: { borderWidth: 2, borderColor: COLORS.primary, borderRadius: 50, paddingHorizontal: 16, paddingVertical: 7 },
  rejectText: { color: COLORS.primary, fontWeight: '800', fontSize: 14 },
  statusBadge: { backgroundColor: COLORS.primaryLight, borderRadius: 50, paddingHorizontal: 10, paddingVertical: 4 },
  statusText: { color: COLORS.primaryDark, fontSize: 12, fontWeight: '700' },
  empty: { alignItems: 'center', padding: 60 },
  emptyIcon: { fontSize: 56, marginBottom: 12 },
  emptyText: { fontSize: 20, fontWeight: '900', color: COLORS.text },
  emptySubText: { fontSize: 15, color: COLORS.textMuted, marginTop: 6 },
});
