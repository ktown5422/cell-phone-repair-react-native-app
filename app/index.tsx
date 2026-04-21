import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useRef, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type TicketStatus = 'Intake' | 'Diagnosing' | 'Repairing' | 'Ready';
type TicketPriority = 'Normal' | 'Rush';

type RepairTicket = {
  id: string;
  customerName: string;
  phoneNumber: string;
  deviceModel: string;
  issue: string;
  status: TicketStatus;
  priority: TicketPriority;
  createdAt: string;
};

const STORAGE_KEY = 'repair-tickets';
const statuses: TicketStatus[] = ['Intake', 'Diagnosing', 'Repairing', 'Ready'];

const initialTickets: RepairTicket[] = [
  {
    id: 'ticket-1',
    customerName: 'Maya Johnson',
    phoneNumber: '(312) 555-0184',
    deviceModel: 'iPhone 13',
    issue: 'Cracked screen and touch delay',
    status: 'Diagnosing',
    priority: 'Rush',
    createdAt: 'Today',
  },
  {
    id: 'ticket-2',
    customerName: 'Chris Lee',
    phoneNumber: '(773) 555-0149',
    deviceModel: 'Samsung S22',
    issue: 'Battery drains before lunch',
    status: 'Intake',
    priority: 'Normal',
    createdAt: 'Today',
  },
];

export default function TicketTrackerScreen() {
  const listRef = useRef<FlatList<RepairTicket>>(null);
  const [tickets, setTickets] = useState<RepairTicket[]>([]);
  const [hasLoadedTickets, setHasLoadedTickets] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [deviceModel, setDeviceModel] = useState('');
  const [issue, setIssue] = useState('');
  const [status, setStatus] = useState<TicketStatus>('Intake');
  const [priority, setPriority] = useState<TicketPriority>('Normal');

  useEffect(() => {
    const loadTickets = async () => {
      try {
        const savedTickets = await AsyncStorage.getItem(STORAGE_KEY);
        setTickets(savedTickets ? JSON.parse(savedTickets) : initialTickets);
      } catch {
        setTickets(initialTickets);
      } finally {
        setHasLoadedTickets(true);
      }
    };

    loadTickets();
  }, []);

  useEffect(() => {
    if (!hasLoadedTickets) {
      return;
    }

    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tickets)).catch(() => {
      // Keep the in-memory list usable if local storage is temporarily unavailable.
    });
  }, [hasLoadedTickets, tickets]);

  const readyCount = useMemo(
    () => tickets.filter((ticket) => ticket.status === 'Ready').length,
    [tickets],
  );

  const activeCount = tickets.length - readyCount;

  const createTicket = () => {
    const trimmedName = customerName.trim();
    const trimmedPhoneNumber = phoneNumber.trim();
    const trimmedDeviceModel = deviceModel.trim();
    const trimmedIssue = issue.trim();

    if (
      !trimmedName ||
      !trimmedPhoneNumber ||
      !trimmedDeviceModel ||
      !trimmedIssue
    ) {
      return;
    }

    const newTicket: RepairTicket = {
      id: `ticket-${Date.now()}`,
      customerName: trimmedName,
      phoneNumber: trimmedPhoneNumber,
      deviceModel: trimmedDeviceModel,
      issue: trimmedIssue,
      status,
      priority,
      createdAt: 'Just now',
    };

    setTickets((currentTickets) => [newTicket, ...currentTickets]);
    setCustomerName('');
    setPhoneNumber('');
    setDeviceModel('');
    setIssue('');
    setStatus('Intake');
    setPriority('Normal');
  };

  const updateStatus = (ticketId: string, status: TicketStatus) => {
    setTickets((currentTickets) =>
      currentTickets.map((ticket) =>
        ticket.id === ticketId ? { ...ticket, status } : ticket,
      ),
    );
  };

  const deleteTicket = (ticketId: string) => {
    setTickets((currentTickets) =>
      currentTickets.filter((ticket) => ticket.id !== ticketId),
    );
  };

  const canCreateTicket =
    customerName.trim().length > 0 &&
    phoneNumber.trim().length > 0 &&
    deviceModel.trim().length > 0 &&
    issue.trim().length > 0;

  const scrollToNewRepair = () => {
    listRef.current?.scrollToOffset({ animated: true, offset: 300 });
  };

  const scrollToRepairs = () => {
    listRef.current?.scrollToOffset({ animated: true, offset: 720 });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.screen}
      >
        <FlatList
          ref={listRef}
          data={tickets}
          keyExtractor={(ticket) => ticket.id}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={
            <View>
              <View style={styles.header}>
                <Text style={styles.eyebrow}>Repair Desk</Text>
                <Text style={styles.title}>Ticket Tracker</Text>
                <Text style={styles.subtitle}>
                  Create repair tickets, move them through the bench, and keep
                  the day organized.
                </Text>
              </View>

              <View style={styles.quickActions}>
                <Pressable
                  onPress={scrollToNewRepair}
                  style={({ pressed }) => [
                    styles.quickAction,
                    pressed && styles.quickActionPressed,
                  ]}
                >
                  <Text style={styles.quickActionIcon}>+</Text>
                  <View style={styles.quickActionTextGroup}>
                    <Text style={styles.quickActionTitle}>New Repair</Text>
                    <Text style={styles.quickActionSubtitle}>
                      Start a customer intake
                    </Text>
                  </View>
                </Pressable>

                <Pressable
                  onPress={scrollToRepairs}
                  style={({ pressed }) => [
                    styles.quickAction,
                    pressed && styles.quickActionPressed,
                  ]}
                >
                  <Text style={styles.quickActionIcon}>#</Text>
                  <View style={styles.quickActionTextGroup}>
                    <Text style={styles.quickActionTitle}>View Repairs</Text>
                    <Text style={styles.quickActionSubtitle}>
                      Check open tickets
                    </Text>
                  </View>
                </Pressable>
              </View>

              <View style={styles.metricsRow}>
                <View style={styles.metric}>
                  <Text style={styles.metricValue}>{tickets.length}</Text>
                  <Text style={styles.metricLabel}>Total</Text>
                </View>
                <View style={styles.metric}>
                  <Text style={styles.metricValue}>{activeCount}</Text>
                  <Text style={styles.metricLabel}>Active</Text>
                </View>
                <View style={styles.metric}>
                  <Text style={styles.metricValue}>{readyCount}</Text>
                  <Text style={styles.metricLabel}>Ready</Text>
                </View>
              </View>

              <View style={styles.form}>
                <Text style={styles.sectionTitle}>New Ticket</Text>
                <TextInput
                  autoCapitalize="words"
                  onChangeText={setCustomerName}
                  placeholder="Customer name"
                  placeholderTextColor="#7b8794"
                  style={styles.input}
                  value={customerName}
                />
                <TextInput
                  keyboardType="phone-pad"
                  onChangeText={setPhoneNumber}
                  placeholder="Phone number"
                  placeholderTextColor="#7b8794"
                  style={styles.input}
                  value={phoneNumber}
                />
                <TextInput
                  onChangeText={setDeviceModel}
                  placeholder="Device model, like iPhone 14 Pro"
                  placeholderTextColor="#7b8794"
                  style={styles.input}
                  value={deviceModel}
                />
                <TextInput
                  multiline
                  onChangeText={setIssue}
                  placeholder="Issue or repair notes"
                  placeholderTextColor="#7b8794"
                  style={[styles.input, styles.notesInput]}
                  value={issue}
                />

                <View style={styles.optionBlock}>
                  <Text style={styles.fieldLabel}>Repair Status</Text>
                  <View style={styles.statusPicker}>
                    {statuses.map((option) => (
                      <Pressable
                        key={option}
                        onPress={() => setStatus(option)}
                        style={[
                          styles.statusPickerOption,
                          status === option && styles.statusPickerOptionActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusPickerText,
                            status === option && styles.statusPickerTextActive,
                          ]}
                        >
                          {option}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>

                <View style={styles.priorityRow}>
                  <Text style={styles.fieldLabel}>Priority</Text>
                  <View style={styles.segmentGroup}>
                    {(['Normal', 'Rush'] as TicketPriority[]).map((option) => (
                      <Pressable
                        key={option}
                        onPress={() => setPriority(option)}
                        style={[
                          styles.segment,
                          priority === option && styles.segmentActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.segmentText,
                            priority === option && styles.segmentTextActive,
                          ]}
                        >
                          {option}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>

                <Pressable
                  disabled={!canCreateTicket}
                  onPress={createTicket}
                  style={[
                    styles.primaryButton,
                    !canCreateTicket && styles.primaryButtonDisabled,
                  ]}
                >
                  <Text style={styles.primaryButtonText}>Add Ticket</Text>
                </Pressable>
              </View>

              <Text style={styles.sectionTitle}>Repair Jobs</Text>
            </View>
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>No tickets yet</Text>
              <Text style={styles.emptyText}>
                Add the first repair above and it will show up here.
              </Text>
            </View>
          }
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <View style={styles.ticketCard}>
              <View style={styles.ticketHeader}>
                <View style={styles.ticketTitleGroup}>
                  <Text style={styles.customerName}>{item.customerName}</Text>
                  <Text style={styles.deviceName}>{item.deviceModel}</Text>
                </View>
                <View
                  style={[
                    styles.priorityBadge,
                    item.priority === 'Rush' && styles.priorityBadgeRush,
                  ]}
                >
                  <Text
                    style={[
                      styles.priorityBadgeText,
                      item.priority === 'Rush' && styles.priorityBadgeTextRush,
                    ]}
                  >
                    {item.priority}
                  </Text>
                </View>
              </View>

              <Text style={styles.issueText}>{item.issue}</Text>
              <Text style={styles.phoneText}>{item.phoneNumber}</Text>
              <Text style={styles.createdText}>{item.createdAt}</Text>

              <View style={styles.statusRow}>
                {statuses.map((status) => (
                  <Pressable
                    key={status}
                    onPress={() => updateStatus(item.id, status)}
                    style={[
                      styles.statusPill,
                      item.status === status && styles.statusPillActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusPillText,
                        item.status === status && styles.statusPillTextActive,
                      ]}
                    >
                      {status}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Pressable
                onPress={() => deleteTicket(item.id)}
                style={styles.deleteButton}
              >
                <Text style={styles.deleteButtonText}>Delete Ticket</Text>
              </Pressable>
            </View>
          )}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f6f8fb',
  },
  screen: {
    flex: 1,
  },
  listContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 18,
    paddingTop: 8,
  },
  eyebrow: {
    color: '#0f766e',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  title: {
    color: '#111827',
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: 0,
  },
  subtitle: {
    color: '#52606d',
    fontSize: 16,
    lineHeight: 23,
    marginTop: 8,
  },
  quickActions: {
    gap: 10,
    marginBottom: 18,
  },
  quickAction: {
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderColor: '#d8e1ea',
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    minHeight: 74,
    padding: 14,
  },
  quickActionPressed: {
    backgroundColor: '#eefaf8',
    borderColor: '#0f766e',
  },
  quickActionIcon: {
    backgroundColor: '#0f766e',
    borderRadius: 8,
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '900',
    height: 44,
    lineHeight: 44,
    overflow: 'hidden',
    textAlign: 'center',
    width: 44,
  },
  quickActionTextGroup: {
    flex: 1,
  },
  quickActionTitle: {
    color: '#111827',
    fontSize: 17,
    fontWeight: '900',
  },
  quickActionSubtitle: {
    color: '#66788a',
    fontSize: 14,
    fontWeight: '700',
    marginTop: 3,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },
  metric: {
    backgroundColor: '#ffffff',
    borderColor: '#d8e1ea',
    borderRadius: 8,
    borderWidth: 1,
    flex: 1,
    padding: 14,
  },
  metricValue: {
    color: '#111827',
    fontSize: 24,
    fontWeight: '900',
  },
  metricLabel: {
    color: '#66788a',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 2,
  },
  form: {
    backgroundColor: '#ffffff',
    borderColor: '#d8e1ea',
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 22,
    padding: 16,
  },
  sectionTitle: {
    color: '#111827',
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 12,
  },
  input: {
    backgroundColor: '#f8fafc',
    borderColor: '#cbd5e1',
    borderRadius: 8,
    borderWidth: 1,
    color: '#111827',
    fontSize: 16,
    marginBottom: 10,
    minHeight: 48,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  notesInput: {
    minHeight: 84,
    textAlignVertical: 'top',
  },
  optionBlock: {
    gap: 10,
    marginBottom: 14,
    marginTop: 2,
  },
  statusPicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statusPickerOption: {
    backgroundColor: '#f8fafc',
    borderColor: '#cbd5e1',
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 9,
  },
  statusPickerOptionActive: {
    backgroundColor: '#0f766e',
    borderColor: '#0f766e',
  },
  statusPickerText: {
    color: '#475569',
    fontSize: 13,
    fontWeight: '900',
  },
  statusPickerTextActive: {
    color: '#ffffff',
  },
  priorityRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
    marginTop: 2,
  },
  fieldLabel: {
    color: '#334155',
    fontSize: 15,
    fontWeight: '800',
  },
  segmentGroup: {
    backgroundColor: '#e2e8f0',
    borderRadius: 8,
    flexDirection: 'row',
    padding: 3,
  },
  segment: {
    borderRadius: 6,
    minWidth: 78,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  segmentActive: {
    backgroundColor: '#ffffff',
  },
  segmentText: {
    color: '#475569',
    fontSize: 14,
    fontWeight: '800',
    textAlign: 'center',
  },
  segmentTextActive: {
    color: '#0f766e',
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: '#0f766e',
    borderRadius: 8,
    minHeight: 50,
    justifyContent: 'center',
  },
  primaryButtonDisabled: {
    backgroundColor: '#94a3b8',
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '900',
  },
  emptyState: {
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderColor: '#d8e1ea',
    borderRadius: 8,
    borderWidth: 1,
    padding: 24,
  },
  emptyTitle: {
    color: '#111827',
    fontSize: 18,
    fontWeight: '900',
  },
  emptyText: {
    color: '#66788a',
    fontSize: 15,
    marginTop: 6,
    textAlign: 'center',
  },
  ticketCard: {
    backgroundColor: '#ffffff',
    borderColor: '#d8e1ea',
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 12,
    padding: 16,
  },
  ticketHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  ticketTitleGroup: {
    flex: 1,
  },
  customerName: {
    color: '#111827',
    fontSize: 18,
    fontWeight: '900',
  },
  deviceName: {
    color: '#475569',
    fontSize: 15,
    fontWeight: '700',
    marginTop: 3,
  },
  priorityBadge: {
    backgroundColor: '#e0f2fe',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  priorityBadgeRush: {
    backgroundColor: '#fee2e2',
  },
  priorityBadgeText: {
    color: '#0369a1',
    fontSize: 12,
    fontWeight: '900',
  },
  priorityBadgeTextRush: {
    color: '#b91c1c',
  },
  issueText: {
    color: '#1f2937',
    fontSize: 15,
    lineHeight: 21,
    marginTop: 12,
  },
  phoneText: {
    color: '#0f766e',
    fontSize: 14,
    fontWeight: '800',
    marginTop: 8,
  },
  createdText: {
    color: '#7b8794',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 8,
  },
  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },
  statusPill: {
    backgroundColor: '#f1f5f9',
    borderColor: '#d8e1ea',
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  statusPillActive: {
    backgroundColor: '#0f766e',
    borderColor: '#0f766e',
  },
  statusPillText: {
    color: '#475569',
    fontSize: 12,
    fontWeight: '900',
  },
  statusPillTextActive: {
    color: '#ffffff',
  },
  deleteButton: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: 14,
    paddingVertical: 6,
  },
  deleteButtonText: {
    color: '#dc2626',
    fontSize: 14,
    fontWeight: '900',
  },
});
