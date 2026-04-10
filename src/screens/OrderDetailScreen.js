import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView, TextInput } from 'react-native';
import { COLORS, SIZES, SHADOWS } from '../utils/theme';
import { acceptOrder, rejectOrder, updateOrderReady } from '../services/api';

export default function OrderDetailScreen({ route, navigation }) {
  const { order, type } = route.params;
  const [loading, setLoading] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectInput, setShowRejectInput] = useState(false);

  const handleAccept = async () => {
    setLoading(true);
    try {
      await acceptOrder(order.id);
      Alert.alert('✅ Accepted', 'Order accepted. Prepare the items and mark ready when done.', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch { Alert.alert('Error', 'Could not accept order.'); }
    setLoading(false);
  };

  const handleReject = async () => {
    if (!rejectReason) return setShowRejectInput(true);
    setLoading(true);
    try {
      await rejectOrder(order.id, rejectReason);
      Alert.alert('Order Rejected', 'The customer has been notified.', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch { Alert.alert('Error', 'Could not reject order.'); }
    setLoading(false);
  };

  const handleReady = async () => {
    setLoading(true);
    try {
      await updateOrderReady(order.id);
      Alert.alert('✅ Marked Ready', 'Driver has been notified to collect.', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch { Alert.alert('Error', 'Could not update order.'); }
    setLoading(false);
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#f8fffe' }}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Order #{order.id}</Text>
      </View>

      <ScrollView>
        {/* Customer Info */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>👤 Customer</Text>
          <View style={styles.infoRow}><Text style={styles.infoLabel}>Name</Text><Text style={styles.infoValue}>{order.customerName}</Text></View>
          <View style={styles.infoRow}><Text style={styles.infoLabel}>Phone</Text><Text style={styles.infoValue}>{order.customerPhone}</Text></View>
          <View style={styles.infoRow}><Text style={styles.infoLabel}>Address</Text><Text style={styles.infoValue}>{order.address}</Text></View>
          {order.notes && <View style={styles.infoRow}><Text style={styles.infoLabel}>Notes</Text><Text style={styles.infoValue}>{order.notes}</Text></View>}
        </View>

        {/* Order Items */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🧾 Items</Text>
          {order.items?.map((item, i) => (
            <View key={i} style={styles.itemRow}>
              <Text style={styles.itemQty}>{item.qty}x</Text>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.itemPrice}>£{(item.price * item.qty).toFixed(2)}</Text>
            </View>
          ))}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Order Total</Text>
            <Text style={styles.totalValue}>£{order.total?.toFixed(2)}</Text>
          </View>
          <View style={[styles.totalRow, { borderTopWidth: 0 }]}>
            <Text style={[styles.totalLabel, { color: COLORS.primary }]}>Your Earnings (90%)</Text>
            <Text style={[styles.totalValue, { color: COLORS.primary }]}>£{(order.total * 0.9).toFixed(2)}</Text>
          </View>
        </View>

        {/* Reject reason input */}
        {showRejectInput && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Reason for rejection</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Too busy, item unavailable..."
              value={rejectReason}
              onChangeText={setRejectReason}
            />
          </View>
        )}

        <View style={{ height: 140 }} />
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.footer}>
        {type === 'incoming' && (
          <>
            <TouchableOpacity style={[styles.acceptBtn, loading && { opacity: 0.6 }]} onPress={handleAccept} disabled={loading}>
              <Text style={styles.acceptText}>✅ Accept Order</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.rejectBtn} onPress={handleReject} disabled={loading}>
              <Text style={styles.rejectText}>✗ {showRejectInput ? 'Confirm Rejection' : 'Reject'}</Text>
            </TouchableOpacity>
          </>
        )}
        {type === 'active' && order.status === 'accepted' && (
          <TouchableOpacity style={[styles.acceptBtn, loading && { opacity: 0.6 }]} onPress={handleReady} disabled={loading}>
            <Text style={styles.acceptText}>📦 Mark as Ready for Collection</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.primary, paddingTop: 52, paddingBottom: 16, paddingHorizontal: 16, gap: 12 },
  backBtn: { width: 36, height: 36, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  backText: { color: '#fff', fontSize: 20, fontWeight: '700' },
  headerTitle: { fontSize: 20, fontWeight: '900', color: '#fff' },
  card: { backgroundColor: '#fff', margin: 16, marginBottom: 0, borderRadius: SIZES.radius, padding: 16, ...SHADOWS.small },
  cardTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text, marginBottom: 14 },
  infoRow: { flexDirection: 'row', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  infoLabel: { width: 70, fontSize: 14, color: COLORS.textMuted, fontWeight: '600' },
  infoValue: { flex: 1, fontSize: 14, color: COLORS.text, fontWeight: '600' },
  itemRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  itemQty: { width: 28, fontSize: 14, fontWeight: '700', color: COLORS.primary },
  itemName: { flex: 1, fontSize: 15, color: COLORS.text },
  itemPrice: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 12, borderTopWidth: 2, borderTopColor: COLORS.border, marginTop: 8 },
  totalLabel: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  totalValue: { fontSize: 17, fontWeight: '900', color: COLORS.text },
  input: { borderWidth: 2, borderColor: COLORS.border, borderRadius: SIZES.radiusSm, padding: 12, fontSize: 15 },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#f8fffe', padding: 16, paddingBottom: 32, gap: 10 },
  acceptBtn: { backgroundColor: COLORS.primary, borderRadius: 50, padding: 16, alignItems: 'center', ...SHADOWS.medium },
  acceptText: { color: '#fff', fontSize: 17, fontWeight: '800' },
  rejectBtn: { borderWidth: 2, borderColor: '#e53e3e', borderRadius: 50, padding: 14, alignItems: 'center' },
  rejectText: { color: '#e53e3e', fontSize: 15, fontWeight: '800' },
});
