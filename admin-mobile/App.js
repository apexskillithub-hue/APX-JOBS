import 'react-native-url-polyfill/auto';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator, Alert, FlatList, KeyboardAvoidingView, Platform,
  Pressable, RefreshControl, SafeAreaView, ScrollView, StatusBar,
  StyleSheet, Text, TextInput, View
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const supabase = supabaseUrl && supabaseKey
  ? createClient(supabaseUrl, supabaseKey, {
      auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false }
    })
  : null;

const NAV = [
  { key: 'overview', label: 'Overview' },
  { key: 'jobs', label: 'Jobs' },
  { key: 'applications', label: 'Applications' },
  { key: 'course_enquiries', label: 'Enquiries' },
  { key: 'training_students', label: 'Training' }
];

const TABLES = {
  jobs: { title: 'Jobs', table: 'jobs', fields: ['title', 'location', 'salary', 'status'] },
  applications: { title: 'Applications', table: 'job_applications', fields: ['id', 'job_id', 'candidate_user_id', 'application_status', 'created_at'] },
  course_enquiries: { title: 'Course enquiries', table: 'course_enquiries', fields: ['full_name', 'mobile', 'email', 'program_name', 'status', 'created_at'] },
  training_students: { title: 'Training students', table: 'training_students', fields: ['full_name', 'mobile', 'course_name', 'batch_name', 'status'] }
};

function pretty(value) {
  if (value == null || value === '') return '—';
  return String(value);
}

export default function App() {
  const [session, setSession] = useState(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [roleOk, setRoleOk] = useState(false);
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState({});
  const [rows, setRows] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [error, setError] = useState('');

  const verifyAdmin = useCallback(async (currentSession) => {
    if (!currentSession?.user?.id) { setRoleOk(false); return false; }
    const { data, error: roleError } = await supabase
      .from('app_admins').select('user_id').eq('user_id', currentSession.user.id).maybeSingle();
    if (roleError || !data) {
      await supabase.auth.signOut();
      setSession(null);
      setRoleOk(false);
      setError(roleError?.message || 'This account does not have APX admin access.');
      return false;
    }
    setRoleOk(true);
    return true;
  }, []);

  useEffect(() => {
    let alive = true;
    if (!supabase) { setChecking(false); return; }
    supabase.auth.getSession().then(async ({ data }) => {
      if (!alive) return;
      const current = data.session;
      setSession(current);
      if (current) await verifyAdmin(current);
      if (alive) setChecking(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (!nextSession) setRoleOk(false);
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, [verifyAdmin]);

  const loadOverview = useCallback(async () => {
    if (!supabase || !roleOk) return;
    setLoadingData(true); setError('');
    const resources = ['candidate_profiles', 'company_profiles', 'jobs', 'job_applications', 'course_enquiries', 'training_students'];
    const results = await Promise.all(resources.map((table) =>
      supabase.from(table).select('*', { count: 'exact', head: true })
    ));
    const next = {};
    results.forEach((result, index) => {
      if (result.error) next[resources[index]] = '—';
      else next[resources[index]] = result.count ?? 0;
    });
    setStats(next);
    setLoadingData(false);
  }, [roleOk]);

  const loadTable = useCallback(async (key) => {
    if (!supabase || !roleOk || !TABLES[key]) return;
    setLoadingData(true); setError('');
    const config = TABLES[key];
    const { data, error: queryError } = await supabase.from(config.table)
      .select(config.fields.join(',')).order('created_at', { ascending: false }).limit(100);
    if (queryError) { setError(queryError.message); setRows([]); }
    else setRows(data || []);
    setLoadingData(false);
  }, [roleOk]);

  useEffect(() => {
    if (!roleOk) return;
    if (tab === 'overview') loadOverview();
    else loadTable(tab);
  }, [tab, roleOk, loadOverview, loadTable]);

  async function signIn() {
    if (!supabase) return;
    if (!email.trim() || !password) { Alert.alert('Login required', 'Enter your admin email and password.'); return; }
    setBusy(true); setError('');
    const { data, error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (authError) setError(authError.message);
    else {
      setSession(data.session);
      await verifyAdmin(data.session);
      setPassword('');
    }
    setBusy(false);
  }

  async function signOut() {
    await supabase.auth.signOut();
    setSession(null); setRoleOk(false); setTab('overview'); setRows([]);
  }

  if (!supabase) return (
    <SafeAreaView style={styles.center}>
      <Text style={styles.brand}>APX WORK'S</Text>
      <Text style={styles.subtitle}>Admin app configuration needed</Text>
      <Text style={styles.help}>Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY to admin-mobile/.env before starting the app.</Text>
    </SafeAreaView>
  );

  if (checking) return <SafeAreaView style={styles.center}><ActivityIndicator size="large" color="#1d4ed8" /></SafeAreaView>;

  if (!session || !roleOk) return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.loginWrap}>
        <View style={styles.logoMark}><Text style={styles.logoText}>APX</Text></View>
        <Text style={styles.brand}>APX WORK'S</Text>
        <Text style={styles.subtitle}>ADMIN MOBILE</Text>
        <View style={styles.panel}>
          <Text style={styles.heading}>Admin sign in</Text>
          <TextInput style={styles.input} placeholder="Admin email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
          <TextInput style={styles.input} placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} onSubmitEditing={signIn} />
          {!!error && <Text style={styles.error}>{error}</Text>}
          <Pressable style={[styles.primaryButton, busy && styles.disabled]} onPress={signIn} disabled={busy}>
            {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>Sign in securely</Text>}
          </Pressable>
          <Text style={styles.help}>Only accounts listed in APX app_admins can access this app.</Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );

  const refresh = () => tab === 'overview' ? loadOverview() : loadTable(tab);
  const title = tab === 'overview' ? 'Dashboard' : TABLES[tab]?.title;

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor="#101827" translucent={false} />
      <View style={styles.header}>
        <View><Text style={styles.headerBrand}>APX WORK'S</Text><Text style={styles.headerSub}>ADMIN CONTROL CENTER</Text></View>
        <Pressable onPress={signOut} style={styles.logout}><Text style={styles.logoutText}>Logout</Text></Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.nav} contentContainerStyle={styles.navContent}>
        {NAV.map(item => <Pressable key={item.key} onPress={() => setTab(item.key)} style={[styles.navItem, tab === item.key && styles.navActive]}><Text style={[styles.navText, tab === item.key && styles.navTextActive]}>{item.label}</Text></Pressable>)}
      </ScrollView>
      <View style={styles.contentHeader}><Text style={styles.pageTitle}>{title}</Text><Text style={styles.signedIn}>{session.user.email}</Text></View>
      {tab === 'overview' ? (
        <ScrollView contentContainerStyle={styles.grid} refreshControl={<RefreshControl refreshing={loadingData} onRefresh={refresh} />}>
          {[
            ['Candidates', stats.candidate_profiles], ['Companies', stats.company_profiles],
            ['Jobs', stats.jobs], ['Applications', stats.job_applications],
            ['Course enquiries', stats.course_enquiries], ['Training students', stats.training_students]
          ].map(([label, value]) => <View key={label} style={styles.statCard}><Text style={styles.statLabel}>{label}</Text><Text style={styles.statValue}>{value ?? '…'}</Text></View>)}
          <Text style={styles.footnote}>Live counts from the existing APX-JOBS Supabase database.</Text>
          {!!error && <Text style={styles.error}>{error}</Text>}
        </ScrollView>
      ) : (
        <FlatList
          data={rows}
          keyExtractor={(item, index) => String(item.id || item.user_id || index)}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={loadingData} onRefresh={refresh} />}
          ListEmptyComponent={<Text style={styles.help}>{loadingData ? 'Loading records…' : 'No records available.'}</Text>}
          renderItem={({ item }) => <View style={styles.record}>
            {TABLES[tab].fields.map(field => <View key={field} style={styles.fieldRow}><Text style={styles.fieldName}>{field.replaceAll('_', ' ')}</Text><Text style={styles.fieldValue}>{pretty(item[field])}</Text></View>)}
          </View>}
        />
      )}
      {!!error && tab !== 'overview' && <Text style={[styles.error, styles.inlineError]}>{error}</Text>}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f3f6fb' },
  center: { flex: 1, backgroundColor: '#f3f6fb', alignItems: 'center', justifyContent: 'center', padding: 28 },
  loginWrap: { flex: 1, justifyContent: 'center', padding: 24 },
  logoMark: { width: 78, height: 78, borderRadius: 22, backgroundColor: '#101827', alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginBottom: 14, borderWidth: 2, borderColor: '#3b82f6' },
  logoText: { color: '#fff', fontSize: 29, fontWeight: '900', letterSpacing: 2 },
  brand: { color: '#101827', fontSize: 25, fontWeight: '900', textAlign: 'center', letterSpacing: 1 },
  subtitle: { color: '#64748b', fontWeight: '800', textAlign: 'center', letterSpacing: 3, marginTop: 5, marginBottom: 28 },
  panel: { backgroundColor: '#fff', borderRadius: 20, padding: 22, elevation: 3 },
  heading: { fontSize: 20, fontWeight: '800', color: '#101827', marginBottom: 16 },
  input: { backgroundColor: '#f8fafc', borderColor: '#dbe3ef', borderWidth: 1, borderRadius: 12, padding: 15, marginBottom: 12, color: '#111827' },
  primaryButton: { backgroundColor: '#1d4ed8', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 4 },
  primaryText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  disabled: { opacity: 0.6 },
  help: { color: '#64748b', textAlign: 'center', lineHeight: 21, marginTop: 16 },
  error: { color: '#b91c1c', marginVertical: 8, lineHeight: 20 },
  header: { backgroundColor: '#101827', paddingHorizontal: 18, paddingTop: 30, paddingBottom: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerBrand: { color: '#fff', fontSize: 18, fontWeight: '900', letterSpacing: 1 },
  headerSub: { color: '#93c5fd', fontSize: 9, fontWeight: '800', letterSpacing: 2, marginTop: 3 },
  logout: { borderWidth: 1, borderColor: '#64748b', borderRadius: 10, paddingVertical: 8, paddingHorizontal: 12 },
  logoutText: { color: '#fff', fontWeight: '700' },
  nav: { height: 58, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  navContent: { paddingHorizontal: 12, alignItems: 'center' },
  navItem: { paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 3, borderBottomColor: 'transparent' },
  navActive: { borderBottomColor: '#2563eb' },
  navText: { color: '#64748b', fontWeight: '700' },
  navTextActive: { color: '#1d4ed8' },
  contentHeader: { paddingHorizontal: 18, paddingTop: 20, paddingBottom: 10 },
  pageTitle: { color: '#101827', fontSize: 24, fontWeight: '900' },
  signedIn: { color: '#64748b', fontSize: 12, marginTop: 4 },
  grid: { padding: 14, flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  statCard: { width: '47.5%', minHeight: 112, backgroundColor: '#fff', borderRadius: 16, padding: 16, justifyContent: 'space-between', borderWidth: 1, borderColor: '#e2e8f0' },
  statLabel: { color: '#64748b', fontWeight: '700', fontSize: 13 },
  statValue: { color: '#101827', fontSize: 30, fontWeight: '900' },
  footnote: { color: '#64748b', fontSize: 12, padding: 6, width: '100%' },
  list: { padding: 14, paddingBottom: 32 },
  record: { backgroundColor: '#fff', borderRadius: 14, padding: 15, marginBottom: 10, borderWidth: 1, borderColor: '#e2e8f0' },
  fieldRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, paddingVertical: 7 },
  fieldName: { color: '#64748b', fontSize: 12, textTransform: 'capitalize', flex: 0.8 },
  fieldValue: { color: '#111827', fontSize: 12, fontWeight: '700', flex: 1.2, flexShrink: 1, textAlign: 'right', lineHeight: 18 },
  inlineError: { paddingHorizontal: 18 }
});
