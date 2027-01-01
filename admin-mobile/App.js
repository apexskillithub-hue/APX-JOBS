import Dashboard, {Mark} from './Dashboard';
import {Feather} from '@expo/vector-icons';
import {useColorScheme} from 'react-native';
import 'react-native-url-polyfill/auto';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator, Alert, Animated, AppState, BackHandler, FlatList, KeyboardAvoidingView, Modal,
  Platform, Pressable, RefreshControl, SafeAreaView, ScrollView, StatusBar,
  StyleSheet, Text, TextInput, View
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const supabase = supabaseUrl && supabaseKey
  ? createClient(supabaseUrl, supabaseKey, {
      auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false }
    })
  : null;

const NAV = [
  {key:'overview', label:'Home', icon:'home'},
  {key:'candidate_profiles', label:'Candidates', icon:'users'},
  {key:'reports', label:'Reports', icon:'bar-chart-2'},
  {key:'more', label:'More', icon:'more-horizontal'}
];

const TABLES = {
  jobs: { title: 'Jobs', table: 'jobs', fields: ['title', 'experience', 'location', 'salary', 'status'] },
  applications: { title: 'Applications', table: 'job_applications', fields: ['id', 'job_id', 'candidate_user_id', 'application_status', 'created_at'] },
  course_enquiries: { title: 'Course enquiries', table: 'course_enquiries', fields: ['full_name', 'mobile', 'email', 'program_name', 'status', 'created_at'] },
  training_students: { title: 'Training students', table: 'training_students', fields: ['full_name', 'mobile', 'course_name', 'batch_name', 'status'] },
  candidate_profiles: { title: 'Candidates', table: 'candidate_profiles', fields: ['full_name', 'email', 'mobile', 'phone', 'qualification', 'experience', 'skills', 'location', 'created_at'] },
  company_profiles: { title: 'Companies', table: 'company_profiles', fields: ['company_name', 'contact_person', 'official_email', 'email', 'mobile', 'industry', 'website', 'created_at'] },
  apx_colleges: { title: 'Colleges', table: 'apx_colleges', fields: ['college_name', 'contact_person', 'official_email', 'mobile', 'email', 'location', 'city', 'created_at'], orderBy: 'college_name' },
  projects: { title: 'Final-Year Projects', table: 'apx_final_year_projects', fields: ['student_name', 'mobile', 'college_name', 'project_title', 'project_type', 'status', 'target_delivery_date'] },
  apx_staff_employees: { title: 'Staff', table: 'apx_staff_employees', fields: ['employee_code', 'full_name', 'mobile', 'email', 'designation', 'department', 'employment_status', 'monthly_salary', 'created_at'] },
  apx_candidate_submissions: { title: 'Candidate Submissions', table: 'apx_candidate_submissions', fields: ['candidate_name', 'email', 'mobile', 'partner_company', 'position_title', 'submitted_on', 'status', 'company_feedback', 'joining_status'], orderBy: 'submitted_on' },
  onboarding: { title: 'Employee Onboarding', table: 'apx_staff_employees', fields: ['employee_code', 'full_name', 'email', 'mobile', 'designation', 'department', 'joining_date', 'employment_status'] },
  offers: { title: 'Offer Letter Management', table: 'apx_staff_employees', fields: ['full_name', 'email', 'designation', 'department', 'joining_date', 'monthly_salary', 'employment_status'] },
  attendance: { title: 'Attendance & Leave', table: 'training_attendance', fields: ['student_id', 'attendance_date', 'attendance_status', 'topic', 'notes'], orderBy: 'attendance_date' },
  training: { title: 'Training Management', table: 'training_students', fields: ['full_name', 'mobile', 'course_name', 'batch_name', 'status'] },
  course_enquiries: { title: 'Enquiries', table: 'course_enquiries', fields: ['full_name', 'mobile', 'email', 'program_name', 'status', 'created_at'] },
  applications: { title: 'Placements', table: 'job_applications', fields: ['id', 'job_id', 'candidate_user_id', 'application_status', 'status', 'created_at'] },
  recycle: { title: 'Recycling Bin', table: 'apx_recycle_bin', fields: ['entity_type', 'record_label', 'deleted_at', 'deleted_by'], orderBy: 'deleted_at' },
  reports: { title: 'Reports & Analytics', table: 'apx_training_activity', fields: ['action', 'activity_type', 'description', 'entity_type', 'changed_at'], orderBy: 'changed_at' }
};

const STAT_ITEMS = [
  { key: 'jobs', label: 'Active jobs', icon: 'J', tone: '#FFF4E5' },
  { key: 'job_applications', label: 'Applications', icon: 'A', tone: '#F3EDFF' },
  { key: 'candidate_profiles', label: 'Candidates', icon: 'C', tone: '#EAF2FF' },
  { key: 'company_profiles', label: 'Companies', icon: 'Co', tone: '#EAF8F1' },
  { key: 'training_students', label: 'Training students', icon: 'T', tone: '#FCEEF3' },
  { key: 'apx_colleges', label: 'Colleges', icon: 'Cl', tone: '#F1F5E9' },
  { key: 'apx_candidate_submissions', label: 'Candidate submissions', icon: '↗', tone: '#EAF8F1' },
  { key: 'apx_staff_employees', label: 'Employees', icon: 'S', tone: '#F0ECF9' },
  { key: 'course_enquiries', label: 'New enquiries', icon: 'E', tone: '#FFF4E5' }
];

function classifyCourseRecord(item) {
  const explicit = [item.category, item.course_category, item.program_category, item.batch_category].filter(Boolean).join(' ');
  if (/non[\s-]?it/i.test(explicit)) return 'Non-IT';
  if (/(^|\b)it(\b|$)/i.test(explicit)) return 'IT';
  const course = [item.course_name, item.program_name, item.batch_name, item.title].filter(Boolean).join(' ');
  if (/java|python|full.?stack|software|testing|data|cloud|cyber|ai|machine learning|programming|web development/i.test(course)) return 'IT';
  if (/hr|human resources|recruit|non[\s-]?it|business administration|digital marketing|finance|accounting/i.test(course)) return 'Non-IT';
  return 'Other';
}

function matchesJobFilter(item, filter) {
  const text = [item.experience, item.experience_level, item.experience_required, item.eligibility, item.title].filter(Boolean).join(' ');
  const isFresher = /fresh(er|ers)?|0\s*[-–to]+\s*1\s*years?|entry.level|no experience|202[5-9]\s*pass.?outs?/i.test(text);
  const isExperienced = /experienced|[2-9]\+?\s*years?|\d+\s*[-–to]+\s*\d+\s*years?|minimum\s+\d+\s*years?/i.test(text);
  return filter === 'Freshers' ? isFresher : filter === 'Experienced' ? isExperienced : true;
}

function pretty(value) {
  if (value == null || value === '') return '—';
  return String(value);
}

function localDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function initials(name, email) {
  const source = (name || email || 'APX').trim();
  const bits = source.split(/[\s@._-]+/).filter(Boolean);
  return ((bits[0]?.[0] || 'A') + (bits[1]?.[0] || bits[0]?.[1] || 'P')).toUpperCase();
}


function FinalYearProjects() {
  const blankForm = {
    student_name: '', mobile: '', email: '', college_name: '', branch: '',
    project_title: '', project_type: 'Major Project', technology: '', scope_notes: '',
    quoted_fee: '', advance_paid: '', assigned_mentor: '', status: 'Enquiry',
    target_delivery_date: '', demo_date: '', source_code_url: '', documentation_url: '',
    presentation_url: '', progress_notes: ''
  };
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState(blankForm);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('All');
  const projectTypes = ['Mini Project', 'Major Project', 'AI / ML Project', 'Full Stack Project', 'Project Mentorship'];
  const statuses = ['Enquiry', 'Confirmed', 'In Progress', 'Testing', 'Demo Ready', 'Delivered', 'On Hold', 'Cancelled'];

  const loadProjects = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    const { data, error: queryError } = await supabase.from('apx_final_year_projects')
      .select('*').order('created_at', { ascending: false }).limit(300);
    if (queryError) Alert.alert('Projects could not load', queryError.message);
    else setProjects(data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadProjects();
    const channel = supabase?.channel('apx-final-year-projects-mobile')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'apx_final_year_projects' }, loadProjects)
      .subscribe();
    return () => { if (channel) supabase.removeChannel(channel); };
  }, [loadProjects]);

  const openNew = () => { setEditingId(null); setForm(blankForm); setModalOpen(true); };
  const openEdit = (item) => {
    setEditingId(item.id);
    const next = { ...blankForm };
    Object.keys(blankForm).forEach(key => { next[key] = item[key] == null ? '' : String(item[key]); });
    setForm(next);
    setModalOpen(true);
  };
  const change = (key, value) => setForm(current => ({ ...current, [key]: value }));

  const save = async () => {
    if (!form.student_name.trim() || !form.project_title.trim()) {
      Alert.alert('Required details', 'Enter the student name and project title.');
      return;
    }
    const fee = Number(form.quoted_fee || 0);
    const advance = Number(form.advance_paid || 0);
    if (!Number.isFinite(fee) || !Number.isFinite(advance) || fee < 0 || advance < 0 || advance > fee) {
      Alert.alert('Check payment details', 'Advance must be zero or more and cannot exceed the quoted fee.');
      return;
    }
    setSaving(true);
    const payload = {
      student_name: form.student_name.trim(), mobile: form.mobile.trim() || null,
      email: form.email.trim() || null, college_name: form.college_name.trim() || null,
      branch: form.branch.trim() || null, project_title: form.project_title.trim(),
      project_type: form.project_type, technology: form.technology.trim() || null,
      scope_notes: form.scope_notes.trim() || null, quoted_fee: fee, advance_paid: advance,
      assigned_mentor: form.assigned_mentor.trim() || null, status: form.status,
      target_delivery_date: form.target_delivery_date.trim() || null,
      demo_date: form.demo_date.trim() || null, source_code_url: form.source_code_url.trim() || null,
      documentation_url: form.documentation_url.trim() || null,
      presentation_url: form.presentation_url.trim() || null,
      progress_notes: form.progress_notes.trim() || null,
      updated_at: new Date().toISOString()
    };
    let result;
    if (editingId) {
      result = await supabase.from('apx_final_year_projects').update(payload).eq('id', editingId);
    } else {
      const { data: userData } = await supabase.auth.getUser();
      result = await supabase.from('apx_final_year_projects').insert({ ...payload, created_by: userData?.user?.id || null });
    }
    setSaving(false);
    if (result.error) { Alert.alert('Save failed', result.error.message); return; }
    setModalOpen(false);
    setForm(blankForm);
    setEditingId(null);
    await loadProjects();
    Alert.alert('Saved', editingId ? 'Project details updated.' : 'Project added successfully.');
  };

  const updateStatus = async (item, status) => {
    const { error: updateError } = await supabase.from('apx_final_year_projects')
      .update({ status, updated_at: new Date().toISOString() }).eq('id', item.id);
    if (updateError) Alert.alert('Status update failed', updateError.message);
    else await loadProjects();
  };

  const removeProject = (item) => Alert.alert('Delete project?', 'This project record will be permanently deleted.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: async () => {
      const { error: deleteError } = await supabase.from('apx_final_year_projects').delete().eq('id', item.id);
      if (deleteError) Alert.alert('Delete failed', deleteError.message);
      else await loadProjects();
    }}
  ]);

  const filtered = filter === 'All' ? projects : projects.filter(item => item.status === filter);
  const field = (key, label, keyboardType = 'default', multiline = false) => (
    <View key={key}>
      <Text style={styles.inputLabel}>{label.toUpperCase()}</Text>
      <TextInput
        style={[styles.inputLight, multiline && { minHeight: 76, textAlignVertical: 'top' }]}
        value={String(form[key] ?? '')}
        onChangeText={value => change(key, value)}
        placeholder={label}
        keyboardType={keyboardType}
        autoCapitalize={key === 'email' || key.endsWith('_url') ? 'none' : 'sentences'}
        multiline={multiline}
      />
    </View>
  );

  return (
    <View style={{ gap: 13 }}>
      <View style={styles.financeHero}>
        <Text style={styles.financeEyebrow}>APX PROJECT DELIVERY</Text>
        <Text style={styles.financeHeroValue}>{projects.length}</Text>
        <Text style={styles.financeHeroLabel}>Final-year project records · live sync</Text>
      </View>
      <Pressable style={styles.primaryButton} onPress={openNew}><Text style={styles.primaryText}>+ Add Student Project</Text></Pressable>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 7, paddingVertical: 2 }}>
        {['All', ...statuses].map(status => (
          <Pressable key={status} onPress={() => setFilter(status)} style={[styles.filterChip, filter === status && styles.filterChipActive]}>
            <Text style={[styles.filterChipText, filter === status && styles.filterChipTextActive]}>{status}</Text>
          </Pressable>
        ))}
      </ScrollView>
      {loading && !projects.length ? <View style={styles.emptyCard}><ActivityIndicator color="#2459C5" /><Text style={styles.emptyText}>Loading project records…</Text></View> : null}
      {filtered.length ? filtered.map(item => (
        <View key={item.id} style={styles.record}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10, alignItems: 'flex-start' }}>
            <View style={{ flex: 1 }}>
              <Text style={styles.financeListTitle}>{item.project_title}</Text>
              <Text style={styles.financeListSub}>{item.student_name} · {item.project_type}</Text>
            </View>
            <Text style={{ color: '#2459C5', fontSize: 10, fontWeight: '900' }}>{item.status}</Text>
          </View>
          {[
            ['College', item.college_name], ['Branch', item.branch], ['Mobile', item.mobile],
            ['Mentor', item.assigned_mentor], ['Technology', item.technology],
            ['Delivery date', item.target_delivery_date], ['Demo date', item.demo_date],
            ['Quoted fee', '₹' + Number(item.quoted_fee || 0).toLocaleString('en-IN')],
            ['Advance paid', '₹' + Number(item.advance_paid || 0).toLocaleString('en-IN')],
            ['Balance due', '₹' + Number(item.balance_due || 0).toLocaleString('en-IN')],
            ['Progress', item.progress_notes]
          ].filter(([, value]) => value !== null && value !== undefined && value !== '').map(([label, value]) => (
            <View key={label} style={styles.fieldRow}><Text style={styles.fieldName}>{label}</Text><Text style={styles.fieldValue}>{String(value)}</Text></View>
          ))}
          <Text style={[styles.inputLabel, { marginTop: 12 }]}>UPDATE PROJECT STATUS</Text>
          <View style={styles.filterRow}>
            {statuses.map(status => (
              <Pressable key={status} onPress={() => updateStatus(item, status)} style={[styles.filterChip, item.status === status && styles.filterChipActive]}>
                <Text style={[styles.filterChipText, item.status === status && styles.filterChipTextActive]}>{status}</Text>
              </Pressable>
            ))}
          </View>
          <View style={styles.financeActions}>
            <Pressable style={styles.financeActionSecondary} onPress={() => openEdit(item)}><Text style={styles.financeActionSecondaryText}>Edit Project</Text></Pressable>
            <Pressable style={styles.financeActionSecondary} onPress={() => removeProject(item)}><Text style={[styles.financeActionSecondaryText, { color: '#B42318' }]}>Delete</Text></Pressable>
          </View>
          {[['Source code', item.source_code_url], ['Documentation', item.documentation_url], ['Presentation', item.presentation_url]].filter(([, value]) => value).map(([label, value]) => (
            <Text key={label} style={styles.financeListSub}>{label}: {value}</Text>
          ))}
        </View>
      )) : (!loading ? <View style={styles.emptyCard}><Text style={styles.emptyTitle}>No projects found</Text><Text style={styles.emptyText}>Add a student project to start tracking requirements, mentor, payments, progress and delivery.</Text></View> : null)}

      <Modal visible={modalOpen} transparent animationType="slide" onRequestClose={() => setModalOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.profilePanel, { width: '100%', maxHeight: '94%' }]}>
            <View style={styles.modalTopRow}>
              <Text style={styles.profileTitle}>{editingId ? 'Edit Student Project' : 'Add Student Project'}</Text>
              <Pressable onPress={() => setModalOpen(false)} style={styles.closeButton}><Text style={styles.closeText}>×</Text></Pressable>
            </View>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
              <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 18 }}>
                {field('student_name', 'Student name')}
                {field('mobile', 'Mobile number', 'phone-pad')}
                {field('email', 'Email address', 'email-address')}
                {field('college_name', 'College name')}
                {field('branch', 'Branch / Department')}
                {field('project_title', 'Project title')}
                <Text style={styles.inputLabel}>PROJECT TYPE</Text>
                <View style={styles.filterRow}>{projectTypes.map(type => <Pressable key={type} onPress={() => change('project_type', type)} style={[styles.filterChip, form.project_type === type && styles.filterChipActive]}><Text style={[styles.filterChipText, form.project_type === type && styles.filterChipTextActive]}>{type}</Text></Pressable>)}</View>
                {field('technology', 'Technology / Tools')}
                {field('scope_notes', 'Project scope / requirements', 'default', true)}
                {field('assigned_mentor', 'Assigned mentor')}
                {field('quoted_fee', 'Quoted fee (INR)', 'decimal-pad')}
                {field('advance_paid', 'Advance paid (INR)', 'decimal-pad')}
                {field('target_delivery_date', 'Target delivery date (YYYY-MM-DD)')}
                {field('demo_date', 'Demo date (YYYY-MM-DD)')}
                <Text style={styles.inputLabel}>PROJECT STATUS</Text>
                <View style={styles.filterRow}>{statuses.map(status => <Pressable key={status} onPress={() => change('status', status)} style={[styles.filterChip, form.status === status && styles.filterChipActive]}><Text style={[styles.filterChipText, form.status === status && styles.filterChipTextActive]}>{status}</Text></Pressable>)}</View>
                {field('progress_notes', 'Progress / testing / delivery notes', 'default', true)}
                {field('source_code_url', 'Source code link')}
                {field('documentation_url', 'Documentation link')}
                {field('presentation_url', 'PPT / Presentation link')}
                <Pressable style={[styles.primaryButton, saving && styles.disabled]} onPress={save} disabled={saving}>
                  {saving ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.primaryText}>{editingId ? 'Save Project Changes' : 'Save Student Project'}</Text>}
                </Pressable>
              </ScrollView>
            </KeyboardAvoidingView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

export default function App() {
  const night = useColorScheme()==='dark';
  const [details,setDetails]=useState(false);
  const [session, setSession] = useState(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [roleOk, setRoleOk] = useState(false);
  const [appUnlocked, setAppUnlocked] = useState(false);
  const [lockMessage, setLockMessage] = useState('Unlock APX Admin to continue.');
  const authPrompting = useRef(false);
  const lastAppState = useRef(AppState.currentState);
  const [finance, setFinance] = useState({ enrolledFees: 0, received: 0, expenses: 0, outstanding: 0, monthlySalary: 0, students: 0 });
  const [financeUnlocked, setFinanceUnlocked] = useState(false);
  const [financeGateMode, setFinanceGateMode] = useState('unlock');
  const [financeGatePassword, setFinanceGatePassword] = useState('');
  const [financeNewPassword, setFinanceNewPassword] = useState('');
  const [financeConfirmPassword, setFinanceConfirmPassword] = useState('');
  const [financeGateBusy, setFinanceGateBusy] = useState(false);
  const [staffModalOpen, setStaffModalOpen] = useState(false);
  const [staffEditingId, setStaffEditingId] = useState(null);
  const [staffSaving, setStaffSaving] = useState(false);
  const [staffForm, setStaffForm] = useState({ employee_code: '', full_name: '', mobile: '', email: '', designation: '', department: '', joining_date: '', monthly_salary: '', employment_status: 'Active', notes: '' });
  const [joiningCalendarOpen, setJoiningCalendarOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => new Date());
  const [financeModal, setFinanceModal] = useState('');
  const [financeStudents, setFinanceStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [financeAmount, setFinanceAmount] = useState('');
  const [financeCategory, setFinanceCategory] = useState('');
  const [financeDescription, setFinanceDescription] = useState('');
  const [financeReference, setFinanceReference] = useState('');
  const [financePaymentMethod, setFinancePaymentMethod] = useState('Google Pay');
  const [financeSaving, setFinanceSaving] = useState(false);
  const [recentPayments, setRecentPayments] = useState([]);
  const [recentExpenses, setRecentExpenses] = useState([]);
  const [passwordDraft, setPasswordDraft] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [tab, setTab] = useState('overview');
  const [menuOpen, setMenuOpen] = useState(false);
  const [analytics, setAnalytics] = useState({ attendance: [], payments: [], applications: [], employees: [], activity: [] });
  const [listFilter, setListFilter] = useState('All');
  useEffect(() => { setListFilter('All'); }, [tab]);
  const [stats, setStats] = useState({});
  const [rows, setRows] = useState([]);
  const [enquiryRows, setEnquiryRows] = useState([]);
  const [coordinatorCallRows, setCoordinatorCallRows] = useState([]);
  const [staffRows, setStaffRows] = useState([]);
  const [candidateSubmissions, setCandidateSubmissions] = useState([]);
  const [candidateModalOpen, setCandidateModalOpen] = useState(false);
  const [candidateEditingId, setCandidateEditingId] = useState(null);
  const [candidateSaving, setCandidateSaving] = useState(false);
  const [candidateForm, setCandidateForm] = useState({ candidate_name: '', email: '', mobile: '', partner_company: '', position_title: '', resume_url: '', submitted_on: localDateString(new Date()), status: 'New', company_feedback: '', interview_date: '', joining_status: 'Pending', notes: '' });
  const [loadingData, setLoadingData] = useState(false);
  const [error, setError] = useState('');
  const [profileOpen, setProfileOpen] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [nameDraft, setNameDraft] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [welcomeVisible, setWelcomeVisible] = useState(false);
  const welcomeOpacity = useRef(new Animated.Value(0)).current;
  const welcomeOffset = useRef(new Animated.Value(14)).current;

  const userEmail = session?.user?.email || '';
  const userName = displayName || session?.user?.user_metadata?.full_name || session?.user?.user_metadata?.name || 'Administrator';

  const verifyAdmin = useCallback(async (currentSession) => {
    if (!currentSession?.user?.id || !supabase) { setRoleOk(false); return false; }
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
      if (current) {
        setDisplayName(current.user?.user_metadata?.full_name || current.user?.user_metadata?.name || '');
        await verifyAdmin(current);
      }
      if (alive) setChecking(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (!nextSession) { setRoleOk(false); setFinanceUnlocked(false); setDetails(false); setDisplayName(''); }
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, [verifyAdmin]);

  useEffect(() => {
    if (!roleOk || !session) return;
    setWelcomeVisible(true);
    welcomeOpacity.setValue(0);
    welcomeOffset.setValue(14);
    Animated.parallel([
      Animated.timing(welcomeOpacity, { toValue: 1, duration: 420, useNativeDriver: true }),
      Animated.spring(welcomeOffset, { toValue: 0, speed: 15, bounciness: 5, useNativeDriver: true })
    ]).start();
    const timer = setTimeout(() => setWelcomeVisible(false), 1800);
    return () => clearTimeout(timer);
  }, [roleOk, session?.user?.id, welcomeOpacity, welcomeOffset]);

  const unlockApp = useCallback(async () => {
    if (!session || !roleOk || authPrompting.current) return;
    authPrompting.current = true;
    setLockMessage('Confirm your identity to open APX Admin.');
    try {
      const hardware = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      if (!hardware || !enrolled) {
        setAppUnlocked(false);
        setLockMessage('Set up Face Unlock or fingerprint in your phone settings, then try again. Device PIN fallback is available after biometric setup.');
        return;
      }
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Unlock APX WORK'S Admin",
        cancelLabel: 'Cancel',
        disableDeviceFallback: false,
        biometricsSecurityLevel: 'weak'
      });
      if (result.success) { setAppUnlocked(true); setLockMessage(''); }
      else { setAppUnlocked(false); setLockMessage('Authentication was not completed. Tap Try again to unlock.'); }
    } catch (e) {
      setAppUnlocked(false);
      setLockMessage('Biometric authentication is unavailable. Please try again.');
    } finally { authPrompting.current = false; }
  }, [session, roleOk]);

  useEffect(() => {
    if (session && roleOk) unlockApp();
    else setAppUnlocked(false);
  }, [session?.user?.id, roleOk, unlockApp]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      const previous = lastAppState.current;
      lastAppState.current = nextState;
      if (previous.match(/active/) && nextState.match(/inactive|background/)) { setAppUnlocked(false); setFinanceUnlocked(false); }
      if (nextState === 'active' && session && roleOk) unlockApp();
    });
    return () => subscription.remove();
  }, [session, roleOk, unlockApp]);

  const loadOverview = useCallback(async () => {
    if (!supabase || !roleOk) return;
    setLoadingData(true); setError('');
    const resources = ['candidate_profiles', 'company_profiles', 'jobs', 'job_applications', 'course_enquiries', 'training_students', 'apx_colleges', 'apx_staff_employees', 'apx_candidate_submissions'];
    const results = await Promise.all(resources.map((table) =>
      supabase.from(table).select('*', { count: 'exact', head: true })
    ));
    const next = {};
    results.forEach((result, index) => {
      if (result.error) next[resources[index]] = '—';
      else next[resources[index]] = result.count ?? 0;
    });
    setStats(next);
    const [attendanceRes, paymentsRes, applicationsRes, employeesRes, activityRes] = await Promise.all([
      supabase.from('training_attendance').select('attendance_status,attendance_date').order('attendance_date', { ascending: false }).limit(500),
      supabase.from('training_payments').select('amount,payment_date').order('payment_date', { ascending: false }).limit(500),
      supabase.from('job_applications').select('*').order('created_at', { ascending: false }).limit(500),
      supabase.from('apx_staff_employees').select('employment_status').limit(500),
      supabase.from('apx_training_activity').select('action,activity_type,description,entity_type,changed_at').order('changed_at', { ascending: false }).limit(8)
    ]);
    setAnalytics({
      attendance: attendanceRes.data || [], payments: paymentsRes.data || [],
      failed: !!applicationsRes.error, limited: applicationsRes.data?.length >= 500,
      applications: applicationsRes.data || [], employees: employeesRes.data || [], activity: activityRes.data || []
    });
    setLoadingData(false);
  }, [roleOk]);

  const loadStaff = useCallback(async () => {
    if (!supabase || !roleOk) return;
    const { data, error: staffError } = await supabase.from('apx_staff_employees').select('*').order('created_at', { ascending: false }).limit(200);
    if (staffError) setError(staffError.message);
    else setStaffRows(data || []);
  }, [roleOk]);

  const loadCandidateSubmissions = useCallback(async () => {
    if (!supabase || !roleOk) return;
    setLoadingData(true); setError('');
    const { data, error: queryError } = await supabase.from('apx_candidate_submissions').select('*').order('submitted_on', { ascending: false }).limit(200);
    if (queryError) setError(queryError.message);
    else setCandidateSubmissions(data || []);
    setLoadingData(false);
  }, [roleOk]);

  const loadEnquiries = useCallback(async () => {
    if (!supabase || !roleOk) return;
    const { data, error: enquiryError } = await supabase.from('course_enquiries').select('*').order('created_at', { ascending: false }).limit(12);
    if (enquiryError) setError(enquiryError.message);
    else setEnquiryRows(data || []);
  }, [roleOk]);

  const loadCoordinatorCalls = useCallback(async () => {
    if (!supabase || !roleOk) return;
    const { data, error: callError } = await supabase.from('apx_coordinator_call_logs')
      .select('id,enquiry_id,coordinator_email,call_status,remarks,follow_up_at,created_at')
      .order('created_at', { ascending: false }).limit(12);
    if (callError) setError(callError.message);
    else setCoordinatorCallRows(data || []);
  }, [roleOk]);

  const loadFinance = useCallback(async () => {
    if (!supabase || !roleOk) return;
    setLoadingData(true); setError('');
    const [studentsRes, trainingPaymentsRes, companyPaymentsRes, expensesRes, staffRes, recentPaymentsRes, recentExpensesRes] = await Promise.all([
      supabase.from('training_students').select('id,full_name,course_name,course_fee').order('full_name'),
      supabase.from('training_payments').select('student_id,amount'),
      supabase.from('payment_records').select('amount_inr,status').eq('status','successful'),
      supabase.from('apx_finance_expenses').select('amount'),
      supabase.from('apx_staff_employees').select('monthly_salary').eq('employment_status','Active'),
      supabase.from('training_payments').select('id,student_id,amount,payment_date,payment_method,installment_no').order('payment_date',{ascending:false}).limit(5),
      supabase.from('apx_finance_expenses').select('id,category,description,amount,expense_date').order('expense_date',{ascending:false}).limit(5)
    ]);
    const firstError = [studentsRes, trainingPaymentsRes, companyPaymentsRes, expensesRes, staffRes].find(x => x.error);
    if (firstError) setError(firstError.error.message);
    const students = studentsRes.data || [];
    setFinanceStudents(students);
    setRecentPayments(recentPaymentsRes.data || []);
    setRecentExpenses(recentExpensesRes.data || []);
    const trainingPayments = trainingPaymentsRes.data || [];
    const paidByStudent = {};
    trainingPayments.forEach(p => { paidByStudent[p.student_id] = (paidByStudent[p.student_id] || 0) + Number(p.amount || 0); });
    const enrolledFees = students.reduce((sum, x) => sum + Number(x.course_fee || 0), 0);
    const trainingReceived = trainingPayments.reduce((sum, x) => sum + Number(x.amount || 0), 0);
    const companyReceived = (companyPaymentsRes.data || []).reduce((sum, x) => sum + Number(x.amount_inr || 0), 0);
    const expenses = (expensesRes.data || []).reduce((sum, x) => sum + Number(x.amount || 0), 0);
    const outstanding = students.reduce((sum, x) => sum + Math.max(0, Number(x.course_fee || 0) - (paidByStudent[x.id] || 0)), 0);
    const monthlySalary = (staffRes.data || []).reduce((sum, x) => sum + Number(x.monthly_salary || 0), 0);
    setFinance({ ready: !studentsRes.error && !trainingPaymentsRes.error, enrolledFees, received: trainingReceived + companyReceived, expenses, outstanding, monthlySalary, students: students.length });
    setLoadingData(false);
  }, [roleOk]);

  const loadTable = useCallback(async (key) => {
    if (!supabase || !roleOk || !TABLES[key]) return;
    setLoadingData(true); setError('');
    const config = TABLES[key];
    const { data, error: queryError } = await supabase.from(config.table)
      .select('*').order(config.orderBy || 'created_at', { ascending: false }).limit(200);
    if (queryError) { setError(queryError.message); setRows([]); }
    else setRows(data || []);
    setLoadingData(false);
  }, [roleOk]);

  useEffect(() => {
    if (!roleOk || tab !== 'finance' || financeUnlocked || financeGateMode === 'setup') return;
    let alive = true;
    setFinanceGateMode('checking');
    setFinanceGateBusy(true);
    supabase.rpc('has_apx_finance_password').then(({ data, error: statusError }) => {
      if (!alive) return;
      setFinanceGateBusy(false);
      if (statusError) {
        setFinanceGateMode('unlock');
        Alert.alert('Finance status unavailable', statusError.message);
        return;
      }
      setFinanceGateMode(data ? 'unlock' : 'setup');
    });
    return () => { alive = false; };
  }, [tab, roleOk, financeUnlocked]);

  useEffect(() => {
    if (!roleOk) return;
    if (tab === 'overview') { loadOverview(); if(financeUnlocked) loadFinance(); loadStaff(); loadEnquiries(); loadCoordinatorCalls(); }
    else if (tab === 'empanelment') loadCandidateSubmissions();
    else if (tab === 'staff') loadStaff();
    else if (tab === 'finance') { if (financeUnlocked) loadFinance(); }
    else loadTable(tab);
  }, [tab, roleOk, financeUnlocked, loadOverview, loadTable, loadFinance, loadStaff, loadEnquiries, loadCoordinatorCalls, loadCandidateSubmissions]);

  // Keep the mobile workspace in sync with changes made in the web Admin Dashboard.
  useEffect(() => {
    if (!supabase || !roleOk) return;
    const tables = [
      'candidate_profiles', 'company_profiles', 'jobs', 'job_applications',
      'course_enquiries', 'training_students', 'apx_training_batches',
      'training_payments', 'training_attendance', 'apx_finance_expenses',
      'apx_demo_sessions', 'apx_recycle_bin', 'apx_colleges',
      'apx_college_workshops', 'apx_workshop_registrations',
      'apx_training_activity', 'apx_internal_vacancies', 'apx_final_year_projects',
      'apx_company_empanelments', 'apx_candidate_submissions', 'apx_staff_employees',
      'apx_staff_payslips', 'payment_records', 'apx_coordinator_accounts',
      'apx_coordinator_assignments', 'apx_coordinator_call_logs'
    ];
    let refreshTimer;
    const refreshVisibleData = () => {
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => {
        loadOverview();
        loadStaff();
        loadEnquiries();
        loadCoordinatorCalls();
        if (tab === 'empanelment') loadCandidateSubmissions();
        else if ((tab === 'finance' || tab === 'overview') && financeUnlocked) loadFinance();
        else if (tab !== 'overview') loadTable(tab);
      }, 250);
    };
    let channel = supabase.channel('apx-admin-mobile-live-sync');
    tables.forEach(table => {
      channel = channel.on('postgres_changes', { event: '*', schema: 'public', table }, refreshVisibleData);
    });
    channel.subscribe();
    return () => {
      clearTimeout(refreshTimer);
      supabase.removeChannel(channel);
    };
  }, [roleOk, tab, financeUnlocked, loadOverview, loadFinance, loadTable, loadStaff, loadEnquiries, loadCoordinatorCalls, loadCandidateSubmissions]);

  // Android system Back should return from a detail tab to Home instead of closing APX Admin.
  useEffect(() => {
    if (Platform.OS !== 'android' || !session || !roleOk || !appUnlocked) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (profileOpen) { setProfileOpen(false); return true; }
      if (financeModal) { setFinanceModal(''); return true; }
      if (tab !== 'overview') { setTab('overview'); return true; }
      return false;
    });
    return () => subscription.remove();
  }, [session, roleOk, appUnlocked, profileOpen, financeModal, tab]);

  async function unlockFinance() {
    if (!financeGatePassword) { Alert.alert('Password required', 'Enter the Finance password.'); return; }
    setFinanceGateBusy(true);
    const { data, error: verifyError } = await supabase.rpc('verify_apx_finance_password', { p_password: financeGatePassword });
    setFinanceGateBusy(false);
    if (verifyError) { Alert.alert('Finance unlock failed', verifyError.message); return; }
    if (!data) { Alert.alert('Incorrect password', 'Finance password incorrect, or not set yet.'); return; }
    setFinanceGatePassword(''); setFinanceUnlocked(true);
  }

  async function setNewFinancePassword() {
    if (financeNewPassword.length < 10) { Alert.alert('Password too short', 'Finance password must be at least 10 characters.'); return; }
    if (financeNewPassword !== financeConfirmPassword) { Alert.alert('Passwords do not match', 'Enter the same password in both fields.'); return; }
    setFinanceGateBusy(true);
    const { error: setError } = await supabase.rpc('set_apx_finance_password', { p_password: financeNewPassword });
    setFinanceGateBusy(false);
    if (setError) { Alert.alert('Password not saved', setError.message); return; }
    setFinanceNewPassword(''); setFinanceConfirmPassword(''); setFinanceGateMode('unlock'); setFinanceUnlocked(true);
    Alert.alert('Finance secured', 'Your separate Finance password has been saved.');
  }

  function openCandidateEditor(item = null) {
    setCandidateEditingId(item?.id || null);
    setCandidateForm(item ? {
      candidate_name: item.candidate_name || '', email: item.email || '', mobile: item.mobile || '',
      partner_company: item.partner_company || '', position_title: item.position_title || '',
      resume_url: item.resume_url || '', submitted_on: item.submitted_on || localDateString(new Date()),
      status: item.status || 'New', company_feedback: item.company_feedback || '',
      interview_date: item.interview_date ? String(item.interview_date).slice(0, 16) : '',
      joining_status: item.joining_status || 'Pending', notes: item.notes || ''
    } : {
      candidate_name: '', email: '', mobile: '', partner_company: '', position_title: '',
      resume_url: '', submitted_on: localDateString(new Date()), status: 'New',
      company_feedback: '', interview_date: '', joining_status: 'Pending', notes: ''
    });
    setCandidateModalOpen(true);
  }

  async function saveCandidateSubmission() {
    const candidateName = candidateForm.candidate_name.trim();
    const partnerCompany = candidateForm.partner_company.trim();
    const positionTitle = candidateForm.position_title.trim();
    if (!candidateName || !partnerCompany || !positionTitle) {
      Alert.alert('Required details', 'Enter candidate name, partner company and position applied.');
      return;
    }
    const payload = {
      candidate_name: candidateName,
      email: candidateForm.email.trim().toLowerCase() || null,
      mobile: candidateForm.mobile.trim() || null,
      partner_company: partnerCompany,
      position_title: positionTitle,
      resume_url: candidateForm.resume_url.trim() || null,
      submitted_on: candidateForm.submitted_on || localDateString(new Date()),
      status: candidateForm.status,
      company_feedback: candidateForm.company_feedback.trim() || null,
      interview_date: candidateForm.interview_date ? new Date(candidateForm.interview_date).toISOString() : null,
      joining_status: candidateForm.joining_status,
      notes: candidateForm.notes.trim() || null,
      updated_at: new Date().toISOString()
    };
    setCandidateSaving(true);
    const result = candidateEditingId
      ? await supabase.from('apx_candidate_submissions').update(payload).eq('id', candidateEditingId)
      : await supabase.from('apx_candidate_submissions').insert({ ...payload, created_by: session?.user?.id });
    setCandidateSaving(false);
    if (result.error) { Alert.alert('Candidate not saved', result.error.message); return; }
    setCandidateModalOpen(false);
    await loadCandidateSubmissions();
    await loadOverview();
    Alert.alert('Saved', candidateEditingId ? 'Candidate submission updated.' : 'Candidate submission added.');
  }

  function openStaffEditor(item = null) {
    setStaffEditingId(item?.id || null);
    setStaffForm(item ? { employee_code: item.employee_code || '', full_name: item.full_name || '', mobile: item.mobile || '', email: item.email || '', designation: item.designation || '', department: item.department || '', joining_date: item.joining_date || '', monthly_salary: item.monthly_salary == null ? '' : String(item.monthly_salary), employment_status: item.employment_status || 'Active', notes: item.notes || '' } : { employee_code: '', full_name: '', mobile: '', email: '', designation: '', department: '', joining_date: '', monthly_salary: '', employment_status: 'Active', notes: '' });
    setStaffModalOpen(true);
  }

  function openJoiningCalendar() {
    const selected = staffForm.joining_date ? new Date(`${staffForm.joining_date}T12:00:00`) : new Date();
    setCalendarMonth(new Date(selected.getFullYear(), selected.getMonth(), 1));
    setJoiningCalendarOpen(true);
  }

  function chooseJoiningDate(day) {
    const selected = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), day);
    setStaffForm(current => ({ ...current, joining_date: localDateString(selected) }));
    setJoiningCalendarOpen(false);
  }

  async function saveStaffEmployee() {
    if (!staffForm.full_name.trim()) { Alert.alert('Name required', 'Enter the staff member name.'); return; }
    const payload = { employee_code: staffForm.employee_code.trim() || null, full_name: staffForm.full_name.trim(), mobile: staffForm.mobile.trim() || null, email: staffForm.email.trim().toLowerCase() || null, designation: staffForm.designation.trim() || null, department: staffForm.department.trim() || null, joining_date: staffForm.joining_date || null, monthly_salary: Number(staffForm.monthly_salary || 0), employment_status: staffForm.employment_status, notes: staffForm.notes.trim() || null, updated_at: new Date().toISOString() };
    setStaffSaving(true);
    const result = staffEditingId ? await supabase.from('apx_staff_employees').update(payload).eq('id', staffEditingId) : await supabase.from('apx_staff_employees').insert({ ...payload, created_by: session?.user?.id });
    setStaffSaving(false);
    if (result.error) { Alert.alert('Staff not saved', result.error.message); return; }
    setStaffModalOpen(false); await loadStaff(); await loadOverview();
    Alert.alert('Saved', staffEditingId ? 'Staff details updated.' : 'Staff member added.');
  }

  function deleteStaffEmployee(item) {
    Alert.alert('Delete staff member?', 'Delete ' + (item.full_name || 'this staff member') + '?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        const { error: deleteError } = await supabase.from('apx_staff_employees').delete().eq('id', item.id);
        if (deleteError) { Alert.alert('Delete failed', deleteError.message); return; }
        await loadStaff(); await loadOverview();
      }}
    ]);
  }

  async function signIn() {
    if (!supabase) return;
    if (!email.trim() || !password) { Alert.alert('Login required', 'Enter your admin email and password.'); return; }
    setBusy(true); setError('');
    const { data, error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (authError) setError(authError.message);
    else {
      setSession(data.session);
      setDisplayName(data.session?.user?.user_metadata?.full_name || data.session?.user?.user_metadata?.name || '');
      await verifyAdmin(data.session);
      setPassword('');
    }
    setBusy(false);
  }

  async function savePassword() {
    if (passwordDraft.length < 8) { Alert.alert('Password too short', 'Use at least 8 characters.'); return; }
    setSavingPassword(true);
    const { error: passwordError } = await supabase.auth.updateUser({ password: passwordDraft });
    setSavingPassword(false);
    if (passwordError) Alert.alert('Password not changed', passwordError.message);
    else { setPasswordDraft(''); Alert.alert('Password updated', 'Your APX Admin password has been changed.'); }
  }

  async function saveFinanceRecord() {
    const amount = Number(financeAmount);
    if (!Number.isFinite(amount) || amount <= 0) { Alert.alert('Invalid amount', 'Enter an amount greater than zero.'); return; }
    if (financeModal === 'payment' && !selectedStudent) { Alert.alert('Select student', 'Choose the student for this payment.'); return; }
    if (financeModal === 'expense' && !financeCategory.trim()) { Alert.alert('Category required', 'Enter an expense category.'); return; }
    setFinanceSaving(true);
    const userId = session?.user?.id;
    let result;
    if (financeModal === 'payment') {
      result = await supabase.from('training_payments').insert({ student_id: selectedStudent.id, amount, payment_method: financePaymentMethod, reference_no: financeReference.trim() || null, recorded_by: userId });
    } else {
      result = await supabase.from('apx_finance_expenses').insert({ category: financeCategory.trim(), description: financeDescription.trim() || null, amount, created_by: userId });
    }
    setFinanceSaving(false);
    if (result.error) { Alert.alert('Could not save record', result.error.message); return; }
    setFinanceModal(''); setFinanceAmount(''); setFinanceCategory(''); setFinanceDescription(''); setFinanceReference(''); setFinancePaymentMethod('Google Pay'); setSelectedStudent(null);
    await loadFinance();
    Alert.alert('Saved', financeModal === 'payment' ? 'Training payment recorded.' : 'Expense recorded.');
  }

  async function saveProfile() {
    const nextName = nameDraft.trim();
    if (!nextName) { Alert.alert('Name required', 'Enter the admin display name.'); return; }
    setSavingProfile(true);
    const { data, error: updateError } = await supabase.auth.updateUser({ data: { full_name: nextName } });
    if (updateError) Alert.alert('Profile not updated', updateError.message);
    else {
      setDisplayName(data.user?.user_metadata?.full_name || nextName);
      setProfileOpen(false);
      Alert.alert('Profile updated', 'Your admin display name has been saved.');
    }
    setSavingProfile(false);
  }

  async function signOut() {
    await supabase.auth.signOut();
    setSession(null); setRoleOk(false); setTab('overview'); setRows([]); setFinanceUnlocked(false); setDetails(false);
    setProfileOpen(false);
  }

  if (!supabase) return (
    <SafeAreaView style={styles.center}>
      <View style={styles.logoMark}><Text style={styles.logoText}>APX</Text></View>
      <Text style={styles.brand}>APX WORK'S</Text>
      <Text style={styles.subtitle}>ADMIN CONTROL CENTER</Text>
      <Text style={styles.help}>App configuration is required. Add the Supabase project URL and publishable key to the Expo environment.</Text>
    </SafeAreaView>
  );

  if (checking) return <SafeAreaView style={styles.center}><ActivityIndicator size="large" color="#2563EB" /><Text style={styles.loadingText}>Securing your workspace…</Text></SafeAreaView>;

  if (!session || !roleOk) return (
    <SafeAreaView style={styles.loginScreen}>
      <StatusBar barStyle="light-content" backgroundColor="#0B1424" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.loginWrap}>
        <View style={styles.loginTop}>
          <View style={styles.logoMark}><Text style={styles.logoText}>APX</Text></View>
          <Text style={styles.brandLight}>APX WORK'S</Text>
          <Text style={styles.subtitleLight}>ADMIN CONTROL CENTER</Text>
          <Text style={styles.loginTagline}>One workspace. Complete control.</Text>
        </View>
        <View style={styles.loginPanel}>
          <Text style={styles.eyebrow}>SECURE ACCESS</Text>
          <Text style={styles.heading}>Welcome back</Text>
          <Text style={styles.panelSub}>Sign in with your authorized administrator account.</Text>
          <Text style={styles.inputLabel}>EMAIL ADDRESS</Text>
          <TextInput style={styles.input} placeholder="admin@apxworks.com" placeholderTextColor="#94A3B8" autoCapitalize="none" keyboardType="email-address" autoCorrect={false} value={email} onChangeText={setEmail} />
          <Text style={styles.inputLabel}>PASSWORD</Text>
          <TextInput style={styles.input} placeholder="Enter your password" placeholderTextColor="#94A3B8" secureTextEntry value={password} onChangeText={setPassword} onSubmitEditing={signIn} />
          {!!error && <Text style={styles.error}>{error}</Text>}
          <Pressable style={[styles.primaryButton, busy && styles.disabled]} onPress={signIn} disabled={busy}>
            {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>Sign in securely  →</Text>}
          </Pressable>
          <Text style={styles.help}>Access is restricted to accounts approved in APX app_admins.</Text>
        </View>
        <Text style={styles.loginFooter}>APX WORK'S  •  PRIVATE ADMIN PORTAL</Text>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );

  if (!appUnlocked) return (
    <SafeAreaView style={styles.lockScreen}>
      <StatusBar barStyle="light-content" backgroundColor="#0B1424" />
      <View style={styles.lockLogo}><Text style={styles.lockLogoText}>A</Text></View>
      <Text style={styles.lockBrand}>APX WORK'S</Text>
      <Text style={styles.lockTitle}>Admin workspace locked</Text>
      <Text style={styles.lockMessage}>{lockMessage}</Text>
      <Pressable style={styles.primaryButton} onPress={unlockApp}><Text style={styles.primaryText}>Unlock securely</Text></Pressable>
      <Pressable style={styles.lockSignOut} onPress={signOut}><Text style={styles.lockSignOutText}>Sign out</Text></Pressable>
    </SafeAreaView>
  );

  const refresh = () => tab === 'overview' ? Promise.all([loadOverview(), loadStaff(), loadEnquiries(), loadCoordinatorCalls(), financeUnlocked && loadFinance()]) : tab === 'empanelment' ? loadCandidateSubmissions() : tab === 'staff' ? loadStaff() : tab === 'finance' ? (financeUnlocked ? loadFinance() : Promise.resolve()) : loadTable(tab);
  const title = tab === 'overview' ? 'Overview' : tab === 'empanelment' ? 'Empanelment' : tab === 'staff' ? 'Staff' : tab === 'finance' ? 'Finance' : TABLES[tab]?.title;
  const listFilterOptions = tab === 'training_students' || tab === 'course_enquiries' ? ['All', 'IT', 'Non-IT'] : tab === 'jobs' ? ['All', 'Freshers', 'Experienced'] : [];
  const filteredRows = rows.filter(item => {
    if (listFilter === 'All' || !listFilterOptions.length) return true;
    if (tab === 'jobs') return matchesJobFilter(item, listFilter);
    return classifyCourseRecord(item) === listFilter;
  });
  const firstName = userName.split(' ')[0];
  const dashboardMonths = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - (5 - i));
    const key = String(d.getFullYear()) + '-' + String(d.getMonth() + 1).padStart(2, '0');
    return { key, label: d.toLocaleDateString('en-IN', { month: 'short' }), amount: analytics.payments.filter(p => String(p.payment_date || '').slice(0, 7) === key).reduce((sum, p) => sum + Number(p.amount || 0), 0) };
  });
  const maxDashboardRevenue = Math.max(1, ...dashboardMonths.map(m => m.amount));
  const attendanceSummary = ['Present', 'Absent', 'Leave'].map(label => ({ label, count: analytics.attendance.filter(x => String(x.attendance_status || '').toLowerCase() === label.toLowerCase()).length }));
  const maxAttendance = Math.max(1, ...attendanceSummary.map(x => x.count));
  const recruitmentSummary = ['Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected'].map(label => ({ label, count: analytics.applications.filter(x => String(x.status || x.application_status || '').toLowerCase() === label.toLowerCase()).length }));
  const workforceSummary = [
    { label: 'Active', count: analytics.employees.filter(x => x.employment_status === 'Active').length },
    { label: 'On Leave', count: analytics.employees.filter(x => x.employment_status === 'On Leave').length },
    { label: 'Other / Inactive', count: analytics.employees.filter(x => !['Active', 'On Leave'].includes(x.employment_status)).length }
  ];
  const totalWorkforce = Math.max(1, analytics.employees.length);
  const hrmsMenu = [
    { key: 'overview', label: 'Overview', icon: '⌂' }, { key: 'staff', label: 'Employees', icon: '♙' },
    { key: 'onboarding', label: 'Onboarding', icon: '＋' }, { key: 'offers', label: 'Offer Letters', icon: '✉' },
    { key: 'attendance', label: 'Attendance & Leave', icon: '◷' }, { key: 'finance', label: 'Payroll & Finance', icon: '₹' },
    { key: 'training', label: 'Training Management', icon: '▤' }, { key: 'course_enquiries', label: 'Enquiries', icon: '✉' },
    { key: 'applications', label: 'Placements', icon: '↗' }, { key: 'jobs', label: 'Jobs & Careers', icon: 'J' },
    { key: 'apx_colleges', label: 'Colleges', icon: '▥' },
  { key: 'projects', label: 'Final-Year Projects', icon: '⌘' }, { key: 'empanelment', label: 'Empanelment', icon: '⌁' },
    { key: 'reports', label: 'Reports', icon: '▦' }, { key: 'recycle', label: 'Recycling Bin', icon: '♲' }
  ];

  const dark = night && tab==='overview';
  const surface = dark?'#16263e':'#fff';
  const ink = dark?'#f1f6ff':'#0c2044';
  return (
    <SafeAreaView style={[styles.screen,dark && {backgroundColor:'#091629'}]}>
      <StatusBar barStyle={dark?'light-content':'dark-content'} backgroundColor={surface} translucent={false}/>
      <View style={[styles.header,{backgroundColor:surface,paddingHorizontal:14}]}>
        <View style={{flexDirection:'row',alignItems:'center',gap:7}}>
          <Mark/><Text style={{fontWeight:'900',color:ink,fontSize:20}}>APX WORKS</Text>
        </View>
        <View style={{flexDirection:'row',alignItems:'center',gap:12}}>
          <Pressable accessibilityLabel="Open enquiries" accessibilityRole="button" hitSlop={8} onPress={()=>setTab('course_enquiries')}><Feather name="bell" size={22} color={ink}/></Pressable>
        <Pressable onPress={() => { setNameDraft(userName === 'Administrator' ? '' : userName); setProfileOpen(true); }} accessibilityLabel="Profile" style={[styles.avatarButton,{backgroundColor:'#112e59'}]}>
          <Text style={[styles.avatarText,{color:'white'}]}>{initials(userName, userEmail)}</Text>
        </Pressable></View>
      </View>

      <ScrollView key={tab} style={styles.mainScroll} contentContainerStyle={styles.mainContent} refreshControl={<RefreshControl refreshing={loadingData} onRefresh={refresh} tintColor="#2563EB" />}>
        {tab !== 'overview' && (        <View style={styles.pageTop}>
          <View style={styles.pageTopText}>
            <Text style={styles.overline}>APX WORK'S  /  ADMIN</Text>
            <Text style={styles.pageTitle}>{title}</Text>
            <Text style={styles.pageSubtitle}>{tab === 'overview' ? 'Your business at a glance.' : 'Manage and review your records.'}</Text>
          </View>
          <View style={styles.livePill}><View style={styles.liveDot} /><Text style={styles.liveText}>LIVE DATA</Text></View>
        </View>)}


        {tab === 'overview' ? (
          <>
            <Dashboard dark={dark} analytics={analytics} finance={finance} unlocked={financeUnlocked} open={setTab} loading={loadingData}/>
            <Pressable style={{paddingVertical:14,flexDirection:'row',justifyContent:'space-between'}} accessibilityRole="button" accessibilityState={{expanded:details}} onPress={()=>setDetails(!details)}>
              <Text style={{fontSize:16,fontWeight:'700',color:ink}}>Analytics & recent activity</Text><Feather name={details?'chevron-up':'chevron-down'} size={20} color={ink}/>
            </Pressable>
            {details && <View style={{backgroundColor:'#f5f7fb',padding:8,borderRadius:14}}>
            <View style={styles.sectionHeadingRow}><Text style={styles.sectionTitle}>HRMS Analytics</Text><Text style={styles.sectionHint}>Live dashboard</Text></View>
            {financeUnlocked && (            <View style={styles.analyticsCard}>
              <Text style={styles.analyticsTitle}>Business Trend</Text>
              <Text style={styles.analyticsSub}>Six-month collected revenue trend · live payment records</Text>
              <View style={styles.trendGraph}>
                {dashboardMonths.map(item => {
                  const level = Math.max(0, Math.min(7, Math.round((item.amount / Math.max(1, maxDashboardRevenue)) * 7)));
                  const glyphs = ['▁', '▂', '▃', '▄', '▅', '▆', '▇', '█'];
                  return <View key={item.key} style={styles.trendPoint}>
                    <Text style={styles.trendGlyph}>{glyphs[level]}</Text>
                    <Text style={styles.trendMonth}>{item.label}</Text>
                  </View>;
                })}
              </View>
              <Text style={styles.analyticsSub}>Revenue rises and falls based on recorded collections.</Text>
            </View>)}
            <View style={styles.analyticsCard}>
              <Text style={styles.analyticsTitle}>Attendance Graph — Training Records</Text>
              <Text style={styles.analyticsSub}>Present vs absent vs leave, from saved attendance records.</Text>
              {attendanceSummary.map(item => <View key={item.label} style={styles.analyticsBarRow}><Text style={styles.analyticsLabel}>{item.label}</Text><View style={styles.analyticsTrack}><View style={[styles.analyticsFill, { width: (item.count / maxAttendance * 100) + '%' }]} /></View><Text style={styles.analyticsCount}>{item.count}</Text></View>)}
            </View>
            {financeUnlocked && (            <View style={styles.analyticsCard}>
              <Text style={styles.analyticsTitle}>Finance & Revenue — Last 6 Months</Text>
              <Text style={styles.analyticsSub}>Collected training fees from saved payment records.</Text>
              <View style={styles.revenueChart}>{dashboardMonths.map(item => <View key={item.key} style={styles.revenueColumn}><Text style={styles.revenueValue}>{item.amount ? '₹' + (Math.round(item.amount / 100) / 10) + 'k' : '₹0'}</Text><View style={styles.revenueTrack}><View style={[styles.revenueFill, { height: (item.amount / maxDashboardRevenue * 100) + '%' }]} /></View><Text style={styles.revenueMonth}>{item.label}</Text></View>)}</View>
            </View>)}
            <View style={styles.analyticsCard}>
              <Text style={styles.analyticsTitle}>Recruitment Overview</Text>
              {recruitmentSummary.map(item => <View key={item.label} style={styles.analyticsBarRow}><Text style={styles.analyticsLabel}>{item.label}</Text><View style={styles.analyticsTrack}><View style={[styles.analyticsFill, { width: (item.count / Math.max(1, ...recruitmentSummary.map(x => x.count)) * 100) + '%' }]} /></View><Text style={styles.analyticsCount}>{item.count}</Text></View>)}
              {!analytics.applications.length && <Text style={styles.analyticsSub}>No candidate applications recorded yet.</Text>}
            </View>
            <View style={styles.analyticsCard}>
              <Text style={styles.analyticsTitle}>Leave Overview</Text>
              <Text style={styles.leaveCount}>{workforceSummary.find(x => x.label === 'On Leave')?.count || 0}</Text>
              <Text style={styles.analyticsSub}>Employees marked “On Leave”. Leave approval history remains in the attendance register.</Text>
            </View>
            <View style={styles.analyticsCard}>
              <Text style={styles.analyticsTitle}>Employee Status — Workforce Overview</Text>
              <Text style={styles.analyticsSub}>{analytics.employees.length} employee records</Text>
              {workforceSummary.map(item => <View key={item.label} style={styles.analyticsBarRow}><Text style={styles.analyticsLabel}>{item.label}</Text><View style={styles.analyticsTrack}><View style={[styles.analyticsFill, { width: (item.count / totalWorkforce * 100) + '%' }]} /></View><Text style={styles.analyticsCount}>{item.count}</Text></View>)}
            </View>
            <View style={styles.sectionHeadingRow}>
              <Text style={styles.sectionTitle}>Recent Enquiries</Text>
              <Text style={styles.sectionHint}>{enquiryRows.length} latest</Text>
            </View>
            {enquiryRows.length ? enquiryRows.map(item => {
              const category = classifyCourseRecord(item);
              const date = item.created_at ? new Date(item.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Date unavailable';
              return (
                <View key={item.id || item.created_at + item.mobile} style={styles.record}>
                  <View style={styles.sectionHeadingRow}>
                    <Text style={styles.financeListTitle}>{pretty(item.full_name)}</Text>
                    <View style={[styles.filterChip, { paddingVertical: 5, paddingHorizontal: 10 }]}><Text style={styles.filterChipText}>{category}</Text></View>
                  </View>
                  <Text style={styles.financeListSub}>Enquiry date: {date}</Text>
                  {!!item.mobile && <Text style={styles.fieldValue}>Mobile: {item.mobile}</Text>}
                  {!!item.program_name && <Text style={styles.fieldValue}>Course: {item.program_name}</Text>}
                  {!!item.status && <Text style={styles.financeListSub}>Status: {item.status}</Text>}
                </View>
              );
            }) : <View style={styles.emptyCard}><Text style={styles.emptyTitle}>{loadingData ? 'Loading enquiries…' : 'No enquiries yet'}</Text><Text style={styles.emptyText}>New course enquiries will appear here with their submission date.</Text></View>}
            <View style={styles.sectionHeadingRow}>
              <Text style={styles.sectionTitle}>Coordinator Call Activity</Text>
              <Text style={styles.sectionHint}>{coordinatorCallRows.length} latest</Text>
            </View>
            {coordinatorCallRows.length ? coordinatorCallRows.map(item => (
              <View key={item.id} style={styles.record}>
                <Text style={styles.financeListTitle}>{pretty(item.call_status)}</Text>
                <Text style={styles.financeListSub}>{item.coordinator_email} · {item.created_at ? new Date(item.created_at).toLocaleString('en-IN') : ''}</Text>
                {!!item.remarks && <Text style={styles.fieldValue}>{item.remarks}</Text>}
                {!!item.follow_up_at && <Text style={styles.financeListSub}>Follow-up: {new Date(item.follow_up_at).toLocaleString('en-IN')}</Text>}
              </View>
            )) : <View style={styles.emptyCard}><Text style={styles.emptyTitle}>No coordinator calls logged yet</Text><Text style={styles.emptyText}>Coordinator call records will appear here automatically.</Text></View>}
            <View style={styles.analyticsCard}>
              <Text style={styles.analyticsTitle}>Recent Activity & Payments</Text>
              {analytics.activity.length ? analytics.activity.map((item, index) => <View key={item.id || item.changed_at || index} style={styles.activityRow}><View style={styles.activityDot} /><View style={{ flex: 1 }}><Text style={styles.activityTitle}>{item.action || item.activity_type || 'APX record updated'}</Text><Text style={styles.analyticsSub}>{item.description || item.entity_type || 'Workspace activity'}{item.changed_at ? ' · ' + new Date(item.changed_at).toLocaleDateString('en-IN') : ''}</Text></View></View>) : <Text style={styles.analyticsSub}>No recent activity recorded yet.</Text>}
            </View>
            <View style={styles.infoCard}>
              <View style={styles.infoIcon}><Text style={styles.infoIconText}>✓</Text></View>
              <View style={styles.infoCopy}><Text style={styles.infoTitle}>Connected to APX-JOBS</Text><Text style={styles.infoText}>Dashboard counts are read live from your existing APX database.</Text></View>
            </View>
            <Text style={styles.bottomNote}>Pull down to refresh your dashboard.</Text></View>}
          </>
        ) : tab === 'empanelment' ? (
          <>
            <View style={styles.sectionHeadingRow}>
              <View><Text style={styles.sectionTitle}>Candidate submissions</Text><Text style={styles.sectionHint}>{candidateSubmissions.length} candidates shared with partner companies</Text></View>
              <Pressable style={styles.financeActionPrimary} onPress={() => openCandidateEditor()}><Text style={styles.financeActionPrimaryText}>+ Add Candidate</Text></Pressable>
            </View>
            {candidateSubmissions.length ? candidateSubmissions.map(item => (
              <View key={item.id} style={styles.record}>
                <View style={styles.sectionHeadingRow}><Text style={styles.financeListTitle}>{pretty(item.candidate_name)}</Text><View style={[styles.filterChip, { paddingVertical: 5, paddingHorizontal: 10 }]}><Text style={styles.filterChipText}>{pretty(item.status)}</Text></View></View>
                <Text style={styles.financeListSub}>{pretty(item.partner_company)} · {pretty(item.position_title)}</Text>
                {!!item.email && <Text style={styles.fieldValue}>Email: {item.email}</Text>}
                {!!item.mobile && <Text style={styles.fieldValue}>Mobile: {item.mobile}</Text>}
                <Text style={styles.financeListSub}>Resume shared: {pretty(item.submitted_on)} · Joining: {pretty(item.joining_status)}</Text>
                {!!item.company_feedback && <Text style={styles.fieldValue}>Company feedback: {item.company_feedback}</Text>}
                {!!item.resume_url && <Text numberOfLines={2} style={styles.financeListSub}>Resume link: {item.resume_url}</Text>}
                <Pressable style={styles.financeActionSecondary} onPress={() => openCandidateEditor(item)}><Text style={styles.financeActionSecondaryText}>Edit status / details</Text></Pressable>
              </View>
            )) : <View style={styles.emptyCard}><Text style={styles.emptyTitle}>{loadingData ? 'Loading submissions…' : 'No candidate submissions yet'}</Text><Text style={styles.emptyText}>Add candidates shared with partner companies. Their feedback and joining progress will appear here.</Text></View>}
          </>
        ) : tab === 'staff' ? (
          <>
            <View style={styles.sectionHeadingRow}>
              <Text style={styles.sectionTitle}>Staff management</Text>
              <Pressable onPress={() => openStaffEditor()}><Text style={styles.statOpenHint}>+ Add Staff</Text></Pressable>
            </View>
            {staffRows.length ? staffRows.map(item => (
              <View key={item.id} style={styles.record}>
                {TABLES.apx_staff_employees.fields.filter(field => item[field] !== undefined && item[field] !== null && item[field] !== '').map(field => <View key={field} style={styles.fieldRow}><Text style={styles.fieldName}>{field.replaceAll('_', ' ')}</Text><Text style={styles.fieldValue}>{pretty(item[field])}</Text></View>)}
                <View style={styles.financeActions}>
                  <Pressable style={styles.financeActionSecondary} onPress={() => openStaffEditor(item)}><Text style={styles.financeActionSecondaryText}>Edit</Text></Pressable>
                  <Pressable style={styles.financeActionSecondary} onPress={() => deleteStaffEmployee(item)}><Text style={styles.financeActionSecondaryText}>Delete</Text></Pressable>
                </View>
              </View>
            )) : <View style={styles.emptyCard}><Text style={styles.emptyTitle}>{loadingData ? 'Loading staff…' : 'No staff records yet'}</Text></View>}
          </>
        ) : tab === 'finance' ? (
          !financeUnlocked ? (
            <View style={styles.financeWrap}>
              <View style={styles.financeListCard}>
                <Text style={styles.financeListTitle}>🔒 Finance password</Text>
                <Text style={styles.financeHint}>Finance has a separate password from your Admin login.</Text>
                {financeGateMode === 'checking' ? (
                  <View style={{ paddingVertical: 18, alignItems: 'center' }}><ActivityIndicator color="#2459C5" /><Text style={styles.financeHint}>Checking saved Finance password…</Text></View>
                ) : financeGateMode === 'unlock' ? (
                  <>
                    <TextInput style={styles.inputLight} value={financeGatePassword} onChangeText={setFinanceGatePassword} placeholder="Enter Finance password" secureTextEntry autoCapitalize="none" />
                    <Pressable style={[styles.primaryButton, financeGateBusy && styles.disabled]} onPress={unlockFinance} disabled={financeGateBusy}><Text style={styles.primaryText}>{financeGateBusy ? 'Checking…' : 'Unlock Finance'}</Text></Pressable>
                  </>
                ) : (
                  <>
                    <TextInput style={styles.inputLight} value={financeNewPassword} onChangeText={setFinanceNewPassword} placeholder="New password (10+ characters)" secureTextEntry autoCapitalize="none" />
                    <TextInput style={styles.inputLight} value={financeConfirmPassword} onChangeText={setFinanceConfirmPassword} placeholder="Confirm new password" secureTextEntry autoCapitalize="none" />
                    <Pressable style={[styles.primaryButton, financeGateBusy && styles.disabled]} onPress={setNewFinancePassword} disabled={financeGateBusy}><Text style={styles.primaryText}>{financeGateBusy ? 'Saving…' : 'Save Finance password'}</Text></Pressable>
                    <Pressable style={styles.financeActionSecondary} onPress={() => setFinanceGateMode('unlock')}><Text style={styles.financeActionSecondaryText}>Back to unlock</Text></Pressable>
                  </>
                )}
              </View>
            </View>
          ) : (
          <View style={styles.financeWrap}>
            <View style={styles.financeHero}><Text style={styles.financeEyebrow}>APX FINANCIAL SNAPSHOT</Text><Text style={styles.financeHeroValue}>₹{finance.received.toLocaleString('en-IN')}</Text><Text style={styles.financeHeroLabel}>Recorded payments received</Text></View>
            <View style={styles.financeGrid}>
              <View style={styles.financeCard}><Text style={styles.financeLabel}>Enrolled course fees</Text><Text style={styles.financeValue}>₹{finance.enrolledFees.toLocaleString('en-IN')}</Text><Text style={styles.financeHint}>{finance.students} enrolled students · fees billed, not cash received</Text></View>
              <View style={styles.financeCard}><Text style={styles.financeLabel}>Outstanding course fees</Text><Text style={styles.financeValue}>₹{finance.outstanding.toLocaleString('en-IN')}</Text><Text style={styles.financeHint}>Calculated from student fees minus recorded instalments</Text></View>
              <View style={styles.financeCard}><Text style={styles.financeLabel}>Recorded expenses</Text><Text style={styles.financeValue}>₹{finance.expenses.toLocaleString('en-IN')}</Text><Text style={styles.financeHint}>Expenses entered in APX Finance</Text></View>
              <View style={styles.financeCard}><Text style={styles.financeLabel}>Monthly salary commitment</Text><Text style={styles.financeValue}>₹{finance.monthlySalary.toLocaleString('en-IN')}</Text><Text style={styles.financeHint}>Active staff monthly salary total; not treated as paid expense</Text></View>
            </View>
            <View style={styles.financeActions}>
              <Pressable style={styles.financeActionPrimary} onPress={() => { setFinanceModal('payment'); setSelectedStudent(null); }}><Text style={styles.financeActionPrimaryText}>+ Record payment</Text></Pressable>
              <Pressable style={styles.financeActionSecondary} onPress={() => setFinanceModal('expense')}><Text style={styles.financeActionSecondaryText}>+ Add expense</Text></Pressable>
            </View>
            <Pressable style={styles.financeActionSecondary} onPress={() => { setFinanceNewPassword(''); setFinanceConfirmPassword(''); setFinanceGateMode('setup'); setFinanceUnlocked(false); }}><Text style={styles.financeActionSecondaryText}>Change Finance password</Text></Pressable>
            <View style={styles.financeListCard}><Text style={styles.financeListTitle}>Recent training payments</Text>{recentPayments.length ? recentPayments.map(p => <View key={p.id} style={styles.financeListRow}><View style={{flex:1}}><Text style={styles.financeListMain}>₹{Number(p.amount || 0).toLocaleString('en-IN')}</Text><Text style={styles.financeListSub}>{p.payment_date} · {p.payment_method || 'UPI'} · Instalment {p.installment_no || '—'}</Text></View></View>) : <Text style={styles.financeListEmpty}>No payment entries recorded yet.</Text>}</View>
            <View style={styles.financeListCard}><Text style={styles.financeListTitle}>Recent expenses</Text>{recentExpenses.length ? recentExpenses.map(e => <View key={e.id} style={styles.financeListRow}><View style={{flex:1}}><Text style={styles.financeListMain}>{e.category} · ₹{Number(e.amount || 0).toLocaleString('en-IN')}</Text><Text style={styles.financeListSub}>{e.expense_date} · {e.description || 'No description'}</Text></View></View>) : <Text style={styles.financeListEmpty}>No expense entries recorded yet.</Text>}</View>
            <View style={styles.financeNotice}><Text style={styles.financeNoticeTitle}>Finance — important information</Text><Text style={styles.financeNoticeText}>For internal record-keeping only. Figures are based on entries saved in APX and may not represent bank balances or audited accounts. Verify every payment, UPI reference and expense against the original receipt or bank statement. Course fees and salary commitments are shown separately and are not treated as cash received or paid. APX WORK'S is not responsible for errors caused by incomplete or incorrect entries. Maintain your official invoices, receipts and statutory records separately.</Text></View>
          </View>
          )
        ) : tab === 'projects' ? (
          <FinalYearProjects />
        ) : (
          <>
          {listFilterOptions.length > 0 && <View style={styles.filterRow}>{listFilterOptions.map(option => <Pressable key={option} onPress={() => setListFilter(option)} style={[styles.filterChip, listFilter === option && styles.filterChipActive]}><Text style={[styles.filterChipText, listFilter === option && styles.filterChipTextActive]}>{option}</Text></Pressable>)}</View>}
          <FlatList
            scrollEnabled={false}
            data={filteredRows}
            keyExtractor={(item, index) => String(item.id || item.user_id || index)}
            contentContainerStyle={styles.list}
            ListEmptyComponent={<View style={styles.emptyCard}><Text style={styles.emptyTitle}>{loadingData ? 'Loading records…' : 'No records to show'}</Text><Text style={styles.emptyText}>{loadingData ? 'Please wait while APX loads the latest data.' : 'Records will appear here when available.'}</Text></View>}
            renderItem={({ item }) => <View style={styles.record}>
              {TABLES[tab].fields.filter(field => item[field] !== undefined && item[field] !== null && item[field] !== '').map(field => <View key={field} style={styles.fieldRow}><Text style={styles.fieldName}>{field.replaceAll('_', ' ')}</Text><Text style={styles.fieldValue}>{pretty(item[field])}</Text></View>)}
            </View>}
          />
          </>
        )}
        {!!error && <Text style={styles.error}>{error}</Text>}
      </ScrollView>

      <View style={[styles.bottomNav,{backgroundColor:surface,borderTopColor:dark?'#263851':'#e7ecf3'}]}>
        {NAV.map(item=>{
          const active=tab===item.key || (item.key==='more' && !NAV.some(t=>t.key===tab));
          const color=active?(dark?'#71baff':'#095fdf'):(dark?'#bdcde3':'#505a6e');
          return <Pressable key={item.key} accessibilityRole="tab" accessibilityState={{selected:active}} onPress={()=>item.key==='more'?setMenuOpen(true):setTab(item.key)} style={styles.navButton}>
            <Feather name={item.icon} size={21} color={color}/>
            <Text style={[styles.navText,{fontSize:11,color,marginTop:4}]}>{item.label}</Text>
          </Pressable>;
        })}
      </View>

      <Modal visible={menuOpen} transparent animationType="fade" onRequestClose={() => setMenuOpen(false)}>
        <View style={styles.drawerBackdrop}>
          <Pressable style={styles.drawerDismiss} onPress={() => setMenuOpen(false)} />
          <View style={styles.drawerPanel}>
            <View style={styles.drawerBrand}><View style={styles.drawerLogo}><Text style={styles.drawerLogoText}>A</Text></View><View><Text style={styles.drawerBrandName}>APX WORK’S</Text><Text style={styles.drawerBrandSub}>ADMIN WORKSPACE</Text></View><Pressable style={styles.drawerClose} onPress={() => setMenuOpen(false)}><Text style={styles.drawerCloseText}>×</Text></Pressable></View>
            <Text style={styles.drawerSection}>WORKSPACE</Text>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
              {hrmsMenu.map(item => <Pressable key={item.key} onPress={() => { setTab(item.key); setMenuOpen(false); }} style={[styles.drawerItem, tab === item.key && styles.drawerItemActive]}><Text style={[styles.drawerIcon, tab === item.key && styles.drawerItemTextActive]}>{item.icon}</Text><Text style={[styles.drawerItemText, tab === item.key && styles.drawerItemTextActive]}>{item.label}</Text></Pressable>)}
            </ScrollView>
            <Text style={styles.drawerFooter}>Secure Admin Access</Text>
          </View>
        </View>
      </Modal>

      <Modal visible={candidateModalOpen} transparent animationType="slide" onRequestClose={() => setCandidateModalOpen(false)}>
        <View style={styles.modalBackdrop}><View style={[styles.profilePanel, { width: '100%', maxHeight: '94%' }]}>
          <View style={styles.modalTopRow}><Text style={styles.profileTitle}>{candidateEditingId ? 'Edit Candidate Submission' : 'Add Candidate Submission'}</Text><Pressable onPress={() => setCandidateModalOpen(false)} style={styles.closeButton}><Text style={styles.closeText}>×</Text></Pressable></View>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, maxHeight: '90%' }}>
            <ScrollView keyboardShouldPersistTaps="handled" nestedScrollEnabled contentContainerStyle={{ paddingBottom: 18 }}>
              {[
                ['candidate_name','Candidate name'],['email','Candidate email'],['mobile','Mobile number'],['partner_company','Partner company'],['position_title','Position applied'],['resume_url','Resume link'],['submitted_on','Resume shared date'],['interview_date','Interview date (optional)'],['company_feedback','Company feedback'],['notes','Notes']
              ].map(([key,label]) => <View key={key}><Text style={styles.inputLabel}>{label.toUpperCase()}</Text><TextInput style={styles.inputLight} value={candidateForm[key]} onChangeText={value => setCandidateForm(current => ({ ...current, [key]: value }))} placeholder={label} autoCapitalize={key === 'email' ? 'none' : 'sentences'} keyboardType={key === 'email' ? 'email-address' : 'default'} multiline={key === 'notes' || key === 'company_feedback'} /></View>)}
              <Text style={styles.inputLabel}>SUBMISSION STATUS</Text>
              <View style={styles.filterRow}>{['New','Resume Shared','Under Review','Shortlisted','Interview Scheduled','Selected','Rejected','Joined'].map(value => <Pressable key={value} onPress={() => setCandidateForm(current => ({ ...current, status: value }))} style={[styles.filterChip, candidateForm.status === value && styles.filterChipActive]}><Text style={[styles.filterChipText, candidateForm.status === value && styles.filterChipTextActive]}>{value}</Text></Pressable>)}</View>
              <Text style={styles.inputLabel}>JOINING STATUS</Text>
              <View style={styles.filterRow}>{['Pending','Joined','Not Joined','On Hold'].map(value => <Pressable key={value} onPress={() => setCandidateForm(current => ({ ...current, joining_status: value }))} style={[styles.filterChip, candidateForm.joining_status === value && styles.filterChipActive]}><Text style={[styles.filterChipText, candidateForm.joining_status === value && styles.filterChipTextActive]}>{value}</Text></Pressable>)}</View>
              <Pressable style={[styles.primaryButton, candidateSaving && styles.disabled]} onPress={saveCandidateSubmission} disabled={candidateSaving}><Text style={styles.primaryText}>{candidateSaving ? 'Saving…' : candidateEditingId ? 'Save Changes' : 'Save Candidate'}</Text></Pressable>
            </ScrollView>
          </KeyboardAvoidingView>
        </View></View>
      </Modal>

      <Modal visible={profileOpen} transparent animationType="fade" onRequestClose={() => setProfileOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.profilePanel}>
            <View style={styles.modalTopRow}><Text style={styles.profileTitle}>Admin profile</Text><Pressable onPress={() => setProfileOpen(false)} style={styles.closeButton}><Text style={styles.closeText}>×</Text></Pressable></View>
            <View style={styles.profileAvatar}><Text style={styles.profileAvatarText}>{initials(userName, userEmail)}</Text></View>
            <Text style={styles.profileEmail}>{userEmail}</Text>
            <Text style={styles.inputLabel}>DISPLAY NAME</Text>
            <TextInput style={styles.inputLight} value={nameDraft} onChangeText={setNameDraft} placeholder="Your name" placeholderTextColor="#94A3B8" />
            <Text style={styles.inputLabel}>NEW PASSWORD (OPTIONAL)</Text>
            <TextInput style={styles.inputLight} value={passwordDraft} onChangeText={setPasswordDraft} placeholder="At least 8 characters" placeholderTextColor="#94A3B8" secureTextEntry autoCapitalize="none" />
            <Pressable style={[styles.financeActionSecondary, savingPassword && styles.disabled]} onPress={savePassword} disabled={savingPassword}><Text style={styles.financeActionSecondaryText}>{savingPassword ? 'Updating…' : 'Change password'}</Text></Pressable>
            <Pressable style={[styles.primaryButton, savingProfile && styles.disabled]} onPress={saveProfile} disabled={savingProfile}>
              {savingProfile ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>Save profile</Text>}
            </Pressable>
            <Pressable style={styles.signOutButton} onPress={() => { setProfileOpen(false); signOut(); }}><Text style={styles.signOutText}>Sign out of APX Admin</Text></Pressable>
          </View>
        </View>
      </Modal>

      <Modal visible={staffModalOpen} transparent animationType="slide" onRequestClose={() => setStaffModalOpen(false)}>
        <View style={styles.modalBackdrop}><View style={[styles.profilePanel, { width: '100%', maxHeight: '92%' }]}>
          <View style={styles.modalTopRow}><Text style={styles.profileTitle}>{staffEditingId ? 'Edit Staff' : 'Add Staff'}</Text><Pressable onPress={() => setStaffModalOpen(false)} style={styles.closeButton}><Text style={styles.closeText}>×</Text></Pressable></View>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? 24 : 0} style={{ flex: 1, maxHeight: '88%' }}>
          <ScrollView keyboardShouldPersistTaps="handled" nestedScrollEnabled style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 18 }} keyboardDismissMode="on-drag">
            {[
              ['full_name','Staff name'],['employee_code','Employee ID'],['mobile','Mobile'],['email','Email'],
              ['designation','Designation'],['department','Department']
            ].map(([key,label]) => <View key={key}><Text style={styles.inputLabel}>{label.toUpperCase()}</Text><TextInput style={styles.inputLight} value={staffForm[key]} onChangeText={value => setStaffForm(current => ({...current,[key]:value}))} placeholder={label} keyboardType={key==='monthly_salary'?'decimal-pad':'default'} autoCapitalize={key==='email'?'none':'sentences'} returnKeyType="next" /></View>)}
            <Text style={styles.inputLabel}>JOINING DATE</Text>
            <Pressable style={[styles.inputLight, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]} onPress={openJoiningCalendar}>
              <Text style={{ color: staffForm.joining_date ? '#111827' : '#94A3B8', fontSize: 14 }}>{staffForm.joining_date || 'Select joining date'}</Text>
              <Text style={{ color: '#2459C5', fontSize: 18 }}>▦</Text>
            </Pressable>
            <Text style={styles.inputLabel}>MONTHLY SALARY</Text>
            <TextInput style={styles.inputLight} value={staffForm.monthly_salary} onChangeText={value => setStaffForm(current => ({...current,monthly_salary:value}))} placeholder="Monthly salary" keyboardType="decimal-pad" returnKeyType="next" />
            <Text style={styles.inputLabel}>NOTES</Text>
            <TextInput style={styles.inputLight} value={staffForm.notes} onChangeText={value => setStaffForm(current => ({...current,notes:value}))} placeholder="Notes" multiline />
            <Text style={styles.inputLabel}>EMPLOYMENT STATUS</Text>
            <View style={styles.filterRow}>{['Active','Inactive'].map(value => <Pressable key={value} style={[styles.filterChip,staffForm.employment_status===value&&styles.filterChipActive]} onPress={() => setStaffForm(current => ({...current,employment_status:value}))}><Text style={[styles.filterChipText,staffForm.employment_status===value&&styles.filterChipTextActive]}>{value}</Text></Pressable>)}</View>
            <Pressable style={[styles.primaryButton,staffSaving&&styles.disabled]} onPress={saveStaffEmployee} disabled={staffSaving}><Text style={styles.primaryText}>{staffSaving?'Saving…':'Save Staff'}</Text></Pressable>
          </ScrollView>
          </KeyboardAvoidingView>
        </View></View>
      </Modal>

      <Modal visible={!!financeModal} transparent animationType="slide" onRequestClose={() => setFinanceModal('')}>
        <View style={styles.modalBackdrop}><View style={[styles.profilePanel, { width: '100%', maxHeight: '92%' }]}>
          <View style={styles.modalTopRow}><Text style={styles.profileTitle}>{financeModal === 'payment' ? 'Record training payment' : 'Add business expense'}</Text><Pressable onPress={() => setFinanceModal('')} style={styles.closeButton}><Text style={styles.closeText}>×</Text></Pressable></View>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? 24 : 0} style={{ maxHeight: '88%' }}>
          <ScrollView keyboardShouldPersistTaps="handled" nestedScrollEnabled style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 20 }} keyboardDismissMode="on-drag">
          {financeModal === 'payment' ? <>
            <Text style={styles.inputLabel}>SELECT STUDENT</Text>
            <ScrollView nestedScrollEnabled style={{maxHeight:130, marginBottom:12}}>{financeStudents.map(st => <Pressable key={st.id} onPress={() => setSelectedStudent(st)} style={[styles.studentChoice, selectedStudent?.id === st.id && styles.studentChoiceActive]}><Text style={styles.studentChoiceName}>{st.full_name}</Text><Text style={styles.studentChoiceSub}>{st.course_name} · Fee ₹{Number(st.course_fee || 0).toLocaleString('en-IN')}</Text></Pressable>)}</ScrollView>
            {!!selectedStudent && <Text style={styles.selectedStudentText}>Selected: {selectedStudent.full_name}</Text>}
            <Text style={styles.inputLabel}>PAYMENT AMOUNT (INR)</Text>
            <TextInput style={styles.inputLight} value={financeAmount} onChangeText={setFinanceAmount} placeholder="e.g. 4999" keyboardType="decimal-pad" returnKeyType="next" />
            <Text style={styles.inputLabel}>PAYMENT APP / METHOD</Text>
            <View style={styles.filterRow}>{['Google Pay','PhonePe','Paytm','Other'].map(method => <Pressable key={method} onPress={() => setFinancePaymentMethod(method)} style={[styles.filterChip, financePaymentMethod === method && styles.filterChipActive]}><Text style={[styles.filterChipText, financePaymentMethod === method && styles.filterChipTextActive]}>{method}</Text></Pressable>)}</View>
            <Text style={styles.inputLabel}>UPI ID / TRANSACTION REFERENCE (OPTIONAL)</Text>
            <TextInput style={styles.inputLight} value={financeReference} onChangeText={setFinanceReference} placeholder="Enter UPI ID or transaction reference" autoCapitalize="none" returnKeyType="done" />
          </> : <>
            <Text style={styles.inputLabel}>EXPENSE CATEGORY</Text><TextInput style={styles.inputLight} value={financeCategory} onChangeText={setFinanceCategory} placeholder="Salary, rent, marketing…" />
            <Text style={styles.inputLabel}>DESCRIPTION (OPTIONAL)</Text><TextInput style={styles.inputLight} value={financeDescription} onChangeText={setFinanceDescription} placeholder="What was this expense for?" />
            <Text style={styles.inputLabel}>AMOUNT (INR)</Text><TextInput style={styles.inputLight} value={financeAmount} onChangeText={setFinanceAmount} placeholder="e.g. 2500" keyboardType="decimal-pad" />
          </>}
          <Pressable style={[styles.primaryButton, financeSaving && styles.disabled]} onPress={saveFinanceRecord} disabled={financeSaving}>{financeSaving ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>Save record</Text>}</Pressable>
          </ScrollView>
          </KeyboardAvoidingView>
        </View></View>
      </Modal>

      <Modal visible={joiningCalendarOpen} transparent animationType="fade" onRequestClose={() => setJoiningCalendarOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.profilePanel, { width: '100%' }]}>
            <View style={styles.modalTopRow}>
              <Text style={styles.profileTitle}>Select joining date</Text>
              <Pressable onPress={() => setJoiningCalendarOpen(false)} style={styles.closeButton}><Text style={styles.closeText}>×</Text></Pressable>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <Pressable onPress={() => setCalendarMonth(current => new Date(current.getFullYear(), current.getMonth() - 1, 1))} style={styles.filterChip}><Text style={styles.filterChipText}>‹</Text></Pressable>
              <Text style={{ color: '#142238', fontWeight: '900', fontSize: 15 }}>{calendarMonth.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</Text>
              <Pressable onPress={() => setCalendarMonth(current => new Date(current.getFullYear(), current.getMonth() + 1, 1))} style={styles.filterChip}><Text style={styles.filterChipText}>›</Text></Pressable>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginBottom: 8 }}>
              {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(day => <Text key={day} style={{ width: '13.5%', textAlign: 'center', color: '#718096', fontSize: 10, fontWeight: '800' }}>{day}</Text>)}
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {Array.from({ length: new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1).getDay() }, (_, i) => <View key={'blank-' + i} style={{ width: '14.28%', height: 42 }} />)}
              {Array.from({ length: new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 0).getDate() }, (_, i) => {
                const day = i + 1;
                const selected = staffForm.joining_date === localDateString(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), day));
                return <Pressable key={day} onPress={() => chooseJoiningDate(day)} style={{ width: '14.28%', height: 42, alignItems: 'center', justifyContent: 'center' }}>
                  <View style={{ width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: selected ? '#2459C5' : 'transparent' }}>
                    <Text style={{ color: selected ? '#FFFFFF' : '#253349', fontWeight: selected ? '900' : '600' }}>{day}</Text>
                  </View>
                </Pressable>;
              })}
            </View>
            <Pressable style={[styles.financeActionSecondary, { marginTop: 12, marginBottom: 0 }]} onPress={() => { setStaffForm(current => ({ ...current, joining_date: '' })); setJoiningCalendarOpen(false); }}><Text style={styles.financeActionSecondaryText}>Clear date</Text></Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F5F7FB' },
  lockScreen: { flex: 1, backgroundColor: '#0B1424', alignItems: 'center', justifyContent: 'center', padding: 28 },
  lockLogo: { width: 76, height: 76, borderRadius: 23, backgroundColor: '#1B3558', borderWidth: 1, borderColor: '#426DAA', alignItems: 'center', justifyContent: 'center', marginBottom: 18 },
  lockLogoText: { color: '#FFFFFF', fontSize: 34, fontWeight: '900' },
  lockBrand: { color: '#FFFFFF', fontSize: 23, fontWeight: '900', letterSpacing: 1.2 },
  lockTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: '800', marginTop: 42, textAlign: 'center' },
  lockMessage: { color: '#B7C6D9', textAlign: 'center', fontSize: 13, lineHeight: 20, marginTop: 12, marginBottom: 24 },
  lockSignOut: { padding: 16, marginTop: 10 }, lockSignOutText: { color: '#AFC2DC', fontWeight: '700' },
  financeWrap: { gap: 13 },
  financeActions: { flexDirection: 'row', gap: 9 },
  financeActionPrimary: { flex: 1, backgroundColor: '#2459C5', borderRadius: 12, padding: 14, alignItems: 'center' },
  financeActionPrimaryText: { color: '#FFFFFF', fontSize: 11, fontWeight: '900' },
  financeActionSecondary: { flex: 1, backgroundColor: '#EAF1FF', borderRadius: 12, padding: 14, alignItems: 'center', marginBottom: 12 },
  financeActionSecondaryText: { color: '#2459C5', fontSize: 11, fontWeight: '900' },
  financeListCard: { backgroundColor: '#FFFFFF', borderRadius: 15, borderWidth: 1, borderColor: '#E8EDF4', padding: 14 },
  financeListTitle: { color: '#17263B', fontSize: 13, fontWeight: '900', marginBottom: 7 },
  financeListRow: { paddingVertical: 10, borderTopWidth: 1, borderTopColor: '#F0F3F7' },
  financeListMain: { color: '#26364C', fontSize: 11, fontWeight: '800' },
  financeListSub: { color: '#8995A6', fontSize: 9, marginTop: 3 },
  financeListEmpty: { color: '#8995A6', fontSize: 10, paddingVertical: 9 },
  studentChoice: { borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, padding: 10, marginBottom: 6 },
  studentChoiceActive: { borderColor: '#2459C5', backgroundColor: '#EEF4FF' },
  studentChoiceName: { color: '#1E293B', fontSize: 11, fontWeight: '800' },
  studentChoiceSub: { color: '#718096', fontSize: 9, marginTop: 3 },
  selectedStudentText: { color: '#2459C5', fontSize: 10, fontWeight: '800', marginBottom: 8 },
  financeHero: { backgroundColor: '#10243E', borderRadius: 18, padding: 20 },
  financeEyebrow: { color: '#A8BEDA', fontSize: 9, fontWeight: '900', letterSpacing: 1.4 },
  financeHeroValue: { color: '#FFFFFF', fontSize: 31, fontWeight: '900', marginTop: 12 },
  financeHeroLabel: { color: '#C1D0E2', fontSize: 11, marginTop: 4 },
  financeGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
  financeCard: { width: '48.5%', minHeight: 118, backgroundColor: '#FFFFFF', borderRadius: 15, padding: 13, borderWidth: 1, borderColor: '#E8EDF4' },
  financeLabel: { color: '#738196', fontSize: 10, fontWeight: '800' },
  financeValue: { color: '#17263B', fontSize: 19, fontWeight: '900', marginTop: 11 },
  financeHint: { color: '#8A96A7', fontSize: 9, lineHeight: 14, marginTop: 6 },
  financeNotice: { backgroundColor: '#EAF1FB', borderRadius: 14, padding: 14 },
  financeNoticeTitle: { color: '#244675', fontSize: 12, fontWeight: '900' },
  financeNoticeText: { color: '#587397', fontSize: 10, lineHeight: 16, marginTop: 5 },
  center: { flex: 1, backgroundColor: '#F5F7FB', alignItems: 'center', justifyContent: 'center', padding: 28 },
  loadingText: { color: '#64748B', marginTop: 14, fontSize: 13, fontWeight: '600' },
  loginScreen: { flex: 1, backgroundColor: '#0B1424' },
  loginWrap: { flex: 1, justifyContent: 'center', paddingHorizontal: 22, paddingVertical: 22 },
  loginTop: { alignItems: 'center', marginBottom: 28 },
  logoMark: { width: 76, height: 76, borderRadius: 23, backgroundColor: '#14243D', alignItems: 'center', justifyContent: 'center', marginBottom: 17, borderWidth: 1, borderColor: '#426DAA' },
  logoText: { color: '#FFFFFF', fontSize: 27, fontWeight: '900', letterSpacing: 2 },
  brand: { color: '#0F172A', fontSize: 24, fontWeight: '900', textAlign: 'center', letterSpacing: 1 },
  brandLight: { color: '#FFFFFF', fontSize: 24, fontWeight: '900', textAlign: 'center', letterSpacing: 1.2 },
  subtitle: { color: '#64748B', fontWeight: '800', textAlign: 'center', letterSpacing: 2.5, marginTop: 7 },
  subtitleLight: { color: '#9DB5D5', fontWeight: '800', textAlign: 'center', letterSpacing: 2.5, marginTop: 7, fontSize: 10 },
  loginTagline: { color: '#CBD5E1', marginTop: 17, fontSize: 14 },
  loginPanel: { backgroundColor: '#FFFFFF', borderRadius: 23, padding: 23, borderWidth: 1, borderColor: '#E6ECF4' },
  eyebrow: { color: '#2563EB', fontSize: 10, fontWeight: '900', letterSpacing: 2, marginBottom: 9 },
  heading: { fontSize: 25, fontWeight: '900', color: '#101827', marginBottom: 6 },
  panelSub: { color: '#64748B', fontSize: 13, lineHeight: 19, marginBottom: 22 },
  inputLabel: { color: '#64748B', fontSize: 10, fontWeight: '900', letterSpacing: 1.3, marginBottom: 8, marginTop: 5 },
  input: { backgroundColor: '#F8FAFC', borderColor: '#DCE4EF', borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 14, marginBottom: 15, color: '#111827', fontSize: 14 },
  inputLight: { backgroundColor: '#F8FAFC', borderColor: '#DCE4EF', borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 14, marginBottom: 16, color: '#111827', fontSize: 14 },
  primaryButton: { backgroundColor: '#2459C5', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 5, minHeight: 52, justifyContent: 'center' },
  primaryText: { color: '#FFFFFF', fontWeight: '800', fontSize: 15 },
  disabled: { opacity: 0.6 },
  help: { color: '#718096', textAlign: 'center', lineHeight: 19, marginTop: 16, fontSize: 11 },
  error: { color: '#B91C1C', marginVertical: 9, lineHeight: 19, fontSize: 12 },
  loginFooter: { color: '#718096', textAlign: 'center', fontSize: 9, fontWeight: '800', letterSpacing: 1.5, marginTop: 23 },
  header: { backgroundColor: '#0B1424', paddingHorizontal: 19, paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 13 : 13, paddingBottom: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerBrandRow: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  menuButton: { width: 34, height: 36, borderRadius: 10, backgroundColor: '#1B3558', alignItems: 'center', justifyContent: 'center', marginRight: 1 },
  menuButtonText: { color: '#FFFFFF', fontSize: 19, fontWeight: '900' },
  drawerBackdrop: { flex: 1, flexDirection: 'row', backgroundColor: 'rgba(8, 14, 30, 0.55)' },
  drawerDismiss: { flex: 1 },
  drawerPanel: { width: '82%', maxWidth: 340, backgroundColor: '#171B3B', paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 14 : 18, paddingHorizontal: 16, paddingBottom: 18 },
  drawerBrand: { flexDirection: 'row', alignItems: 'center', paddingBottom: 22, borderBottomWidth: 1, borderBottomColor: '#35375E' },
  drawerLogo: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#6D3BD1', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  drawerLogoText: { color: '#FFFFFF', fontSize: 20, fontWeight: '900' },
  drawerBrandName: { color: '#FFFFFF', fontSize: 13, fontWeight: '900', letterSpacing: 0.6 },
  drawerBrandSub: { color: '#C6B9F2', fontSize: 8, fontWeight: '800', letterSpacing: 1.2, marginTop: 3 },
  drawerClose: { marginLeft: 'auto', width: 30, height: 30, borderRadius: 15, backgroundColor: '#30345D', alignItems: 'center', justifyContent: 'center' },
  drawerCloseText: { color: '#FFFFFF', fontSize: 22, lineHeight: 24 },
  drawerSection: { color: '#AFA5D8', fontSize: 9, fontWeight: '900', letterSpacing: 1.5, marginTop: 22, marginBottom: 10 },
  drawerItem: { minHeight: 44, borderRadius: 11, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 11, marginBottom: 4 },
  drawerItemActive: { backgroundColor: '#6D3BD1' },
  drawerIcon: { color: '#D9D5F1', fontSize: 16, fontWeight: '800', width: 30 },
  drawerItemText: { color: '#F5F3FF', fontSize: 12, fontWeight: '700' },
  drawerItemTextActive: { color: '#FFFFFF', fontWeight: '900' },
  drawerFooter: { color: '#B8B4D5', fontSize: 10, textAlign: 'center', paddingTop: 13, borderTopWidth: 1, borderTopColor: '#35375E' },
  analyticsCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 15, borderWidth: 1, borderColor: '#E5E1F3', marginBottom: 12 },
  analyticsTitle: { color: '#202844', fontSize: 13, fontWeight: '900' },
  leaveCount: { color: '#6D3BD1', fontSize: 32, fontWeight: '900', marginTop: 9 },
  activityRow: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 9, borderTopWidth: 1, borderTopColor: '#F0EDF7' },
  activityDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#6D3BD1', marginTop: 4, marginRight: 10 },
  activityTitle: { color: '#26314F', fontSize: 11, fontWeight: '800' },
  analyticsSub: { color: '#7A8498', fontSize: 10, lineHeight: 15, marginTop: 5, marginBottom: 9 },
  analyticsBarRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
  analyticsLabel: { color: '#56627A', fontSize: 10, fontWeight: '700', width: 76 },
  analyticsTrack: { flex: 1, height: 9, borderRadius: 6, backgroundColor: '#EEEAF8', overflow: 'hidden' },
  analyticsFill: { height: 9, borderRadius: 6, backgroundColor: '#6D3BD1' },
  analyticsCount: { color: '#26314F', fontSize: 10, fontWeight: '900', width: 22, textAlign: 'right' },
  trendGraph: { height: 76, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', paddingHorizontal: 6, paddingTop: 8 },
  trendPoint: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  trendGlyph: { color: '#6D3BD1', fontSize: 34, fontWeight: '900', lineHeight: 42 },
  trendMonth: { color: '#758197', fontSize: 9, fontWeight: '800', marginTop: 4 },
  revenueChart: { height: 150, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 7, paddingTop: 8 },
  revenueColumn: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' },
  revenueValue: { color: '#69758B', fontSize: 8, fontWeight: '700', marginBottom: 5 },
  revenueTrack: { width: '72%', flex: 1, borderRadius: 7, backgroundColor: '#F0ECF9', justifyContent: 'flex-end', overflow: 'hidden' },
  revenueFill: { width: '100%', minHeight: 2, borderRadius: 7, backgroundColor: '#6D3BD1' },
  revenueMonth: { color: '#758197', fontSize: 9, fontWeight: '800', marginTop: 6 },
  headerLogo: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#1B3558', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#385A85' },
  headerLogoText: { color: '#FFFFFF', fontSize: 19, fontWeight: '900' },
  headerBrand: { color: '#FFFFFF', fontSize: 15, fontWeight: '900', letterSpacing: 0.8 },
  headerSub: { color: '#9DB5D5', fontSize: 8, fontWeight: '800', letterSpacing: 1.7, marginTop: 3 },
  avatarButton: { width: 39, height: 39, borderRadius: 20, backgroundColor: '#E7EEFA', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#7897C1' },
  avatarText: { color: '#17365F', fontSize: 13, fontWeight: '900' },
  mainScroll: { flex: 1 },
  mainContent: { paddingHorizontal: 17, paddingTop: 22, paddingBottom: 24 },
  pageTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 },
  pageTopText: { flex: 1, paddingRight: 8 },
  overline: { color: '#718096', fontSize: 9, fontWeight: '900', letterSpacing: 1.5, marginBottom: 6 },
  pageTitle: { color: '#111C2E', fontSize: 27, fontWeight: '900', letterSpacing: -0.6 },
  pageSubtitle: { color: '#718096', fontSize: 12, marginTop: 5 },
  livePill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#EAF7EF', paddingHorizontal: 9, paddingVertical: 7, borderRadius: 20 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#16A34A' },
  liveText: { color: '#168044', fontSize: 8, fontWeight: '900', letterSpacing: 0.7 },
  welcomeCard: { backgroundColor: '#132846', borderRadius: 16, padding: 15, flexDirection: 'row', alignItems: 'center', marginBottom: 22 },
  welcomeIcon: { width: 37, height: 37, borderRadius: 12, backgroundColor: '#254B7D', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  welcomeIconText: { color: '#FFFFFF', fontSize: 20 },
  welcomeCopy: { flex: 1 },
  welcomeTitle: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  welcomeSub: { color: '#B6C9E1', fontSize: 11, marginTop: 4 },
  sectionHeadingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  sectionTitle: { color: '#182438', fontSize: 15, fontWeight: '900' },
  sectionHint: { color: '#8A97A8', fontSize: 10, fontWeight: '700' },
  statGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'stretch', rowGap: 11 },
  statCardSlot: { width: '48.3%', minWidth: 0 },
  statCard: { width: '100%', minHeight: 126, backgroundColor: '#FFFFFF', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#E8EDF4', shadowColor: '#172B4D', shadowOpacity: 0.035, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 1 },
  statIcon: { width: 31, height: 31, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 11 },
  statIconText: { color: '#34445C', fontSize: 16, fontWeight: '800' },
  statValue: { color: '#142238', fontSize: 25, fontWeight: '900', letterSpacing: -0.5 },
  statLabel: { color: '#718096', fontSize: 10, fontWeight: '700', marginTop: 4 },
  statOpenHint: { color: '#2459C5', fontSize: 9, fontWeight: '800', marginTop: 8 },
  infoCard: { marginTop: 17, backgroundColor: '#EDF4FF', borderRadius: 15, padding: 14, flexDirection: 'row', alignItems: 'center' },
  infoIcon: { width: 30, height: 30, borderRadius: 10, backgroundColor: '#D6E6FF', alignItems: 'center', justifyContent: 'center', marginRight: 11 },
  infoIconText: { color: '#2459C5', fontSize: 15, fontWeight: '900' },
  infoCopy: { flex: 1 },
  infoTitle: { color: '#244675', fontSize: 12, fontWeight: '900' },
  infoText: { color: '#587397', fontSize: 10, lineHeight: 15, marginTop: 3 },
  bottomNote: { color: '#98A3B3', fontSize: 10, textAlign: 'center', marginTop: 18 },
  bottomNav: { backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#E7ECF3', flexDirection: 'row', paddingTop: 8, paddingBottom: Platform.OS === 'ios' ? 8 : 5, paddingHorizontal: 4 },
  navButton: { flex: 1, alignItems: 'center', justifyContent: 'center', minWidth: 0, paddingVertical: 2 },
  navIconWrap: { width: 35, height: 28, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 3 },
  navIconActive: { backgroundColor: '#EAF1FF' },
  navIcon: { color: '#8995A6', fontSize: 19, fontWeight: '700' },
  navIconSelected: { color: '#2459C5' },
  navText: { color: '#8995A6', fontSize: 8, fontWeight: '700' },
  navTextActive: { color: '#2459C5', fontWeight: '900' },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  filterChip: { paddingHorizontal: 15, paddingVertical: 9, borderRadius: 20, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#DCE4EF' },
  filterChipActive: { backgroundColor: '#2459C5', borderColor: '#2459C5' },
  filterChipText: { color: '#526176', fontSize: 11, fontWeight: '800' },
  filterChipTextActive: { color: '#FFFFFF' },
  list: { paddingBottom: 18 },
  emptyCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 24, alignItems: 'center', borderWidth: 1, borderColor: '#E8EDF4' },
  emptyTitle: { color: '#1E293B', fontWeight: '900', fontSize: 14 },
  emptyText: { color: '#8491A3', textAlign: 'center', fontSize: 11, lineHeight: 17, marginTop: 6 },
  record: { backgroundColor: '#FFFFFF', borderRadius: 15, padding: 15, marginBottom: 10, borderWidth: 1, borderColor: '#E8EDF4' },
  fieldRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#F1F4F8' },
  fieldName: { color: '#7B8798', fontSize: 10, textTransform: 'capitalize', flex: 0.8, fontWeight: '700' },
  fieldValue: { color: '#253349', fontSize: 11, fontWeight: '700', flex: 1.2, flexShrink: 1, textAlign: 'right', lineHeight: 17 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(7, 16, 31, 0.62)', justifyContent: 'center', padding: 22 },
  profilePanel: { backgroundColor: '#FFFFFF', borderRadius: 22, padding: 22 },
  modalTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
  profileTitle: { color: '#142238', fontSize: 19, fontWeight: '900' },
  closeButton: { width: 31, height: 31, borderRadius: 16, backgroundColor: '#F0F3F8', alignItems: 'center', justifyContent: 'center' },
  closeText: { color: '#64748B', fontSize: 23, lineHeight: 25 },
  profileAvatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#E7EEFA', alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginBottom: 9 },
  profileAvatarText: { color: '#17365F', fontSize: 21, fontWeight: '900' },
  profileEmail: { color: '#718096', textAlign: 'center', fontSize: 11, marginBottom: 22 },
  signOutButton: { alignItems: 'center', paddingVertical: 14, marginTop: 5 },
  signOutText: { color: '#B42318', fontSize: 12, fontWeight: '800' }
});
