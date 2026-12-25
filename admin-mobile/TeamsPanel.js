import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, Text, TextInput, View, Linking } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { exchangeCodeAsync, makeRedirectUri, ResponseType, useAuthRequest, useAutoDiscovery } from 'expo-auth-session';

WebBrowser.maybeCompleteAuthSession();

const TENANT_ID = 'd9cc7ca9-9219-4357-a873-359132bb89df';
const CLIENT_ID = '00f2f3ee-fa74-41e5-b415-75c88261e624';
const REDIRECT_URI = makeRedirectUri({ scheme: 'apxadmin', path: 'auth' });
const SCOPES = ['openid', 'profile', 'User.Read', 'Calendars.ReadWrite'];

const styles = {
  wrap: { gap: 13 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 1, borderColor: '#E8EDF4', padding: 16 },
  title: { color: '#17263B', fontSize: 16, fontWeight: '900' },
  sub: { color: '#718096', fontSize: 11, lineHeight: 17, marginTop: 6 },
  label: { color: '#64748B', fontSize: 10, fontWeight: '900', letterSpacing: 1, marginTop: 13, marginBottom: 7 },
  input: { backgroundColor: '#F8FAFC', borderColor: '#DCE4EF', borderWidth: 1, borderRadius: 11, paddingHorizontal: 12, paddingVertical: 12, color: '#17263B', fontSize: 13 },
  button: { backgroundColor: '#2459C5', borderRadius: 11, minHeight: 48, alignItems: 'center', justifyContent: 'center', padding: 13, marginTop: 14 },
  buttonText: { color: '#FFFFFF', fontSize: 13, fontWeight: '900' },
  secondary: { backgroundColor: '#EAF1FF', borderRadius: 11, minHeight: 44, alignItems: 'center', justifyContent: 'center', padding: 12, marginTop: 10 },
  secondaryText: { color: '#2459C5', fontSize: 12, fontWeight: '900' },
  status: { color: '#168044', fontSize: 11, fontWeight: '800', marginTop: 8 },
  error: { color: '#B91C1C', fontSize: 11, lineHeight: 17, marginTop: 10 },
  link: { color: '#2459C5', fontSize: 12, fontWeight: '900', marginTop: 10 },
  row: { flexDirection: 'row', gap: 9 },
  half: { flex: 1 },
  divider: { height: 1, backgroundColor: '#EEF1F5', marginVertical: 13 },
};

export default function TeamsPanel() {
  const discovery = useAutoDiscovery(`https://login.microsoftonline.com/${TENANT_ID}/v2.0`);
  const [request, response, promptAsync] = useAuthRequest({
    clientId: CLIENT_ID,
    scopes: SCOPES,
    redirectUri: REDIRECT_URI,
    responseType: ResponseType.Code,
    usePKCE: true,
  }, discovery);

  const [accessToken, setAccessToken] = useState('');
  const [accountName, setAccountName] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [subject, setSubject] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('10:30');
  const [attendees, setAttendees] = useState('');
  const [description, setDescription] = useState('');
  const [createdMeeting, setCreatedMeeting] = useState(null);

  useEffect(() => {
    let active = true;
    async function finishLogin() {
      if (response?.type !== 'success' || !response.params?.code || !request || !discovery) {
        if (response?.type === 'error') setError(response.error?.message || 'Microsoft sign-in failed.');
        return;
      }
      setAuthBusy(true);
      setError('');
      try {
        const tokenResult = await exchangeCodeAsync({
          clientId: CLIENT_ID,
          code: response.params.code,
          redirectUri: REDIRECT_URI,
          extraParams: { code_verifier: request.codeVerifier || '' },
          scopes: SCOPES,
        }, discovery);
        if (!active) return;
        setAccessToken(tokenResult.accessToken || '');
        const profileResponse = await fetch('https://graph.microsoft.com/v1.0/me?$select=displayName,mail,userPrincipalName', {
          headers: { Authorization: `Bearer ${tokenResult.accessToken}` }
        });
        const profile = await profileResponse.json();
        if (!profileResponse.ok) throw new Error(profile.error?.message || 'Could not load Microsoft profile.');
        if (active) setAccountName(profile.displayName || profile.mail || profile.userPrincipalName || 'Microsoft 365 account');
      } catch (e) {
        if (active) setError(e.message || 'Microsoft sign-in could not be completed.');
      } finally {
        if (active) setAuthBusy(false);
      }
    }
    finishLogin();
    return () => { active = false; };
  }, [response, request, discovery]);

  const attendeesList = useMemo(() => attendees.split(/[;,\\n]/).map(x => x.trim()).filter(Boolean), [attendees]);

  async function connectMicrosoft() {
    if (!request) return;
    setError('');
    setAuthBusy(true);
    try { await promptAsync(); }
    catch (e) { setError(e.message || 'Could not open Microsoft sign-in.'); }
    finally { setAuthBusy(false); }
  }

  function disconnectMicrosoft() {
    setAccessToken('');
    setAccountName('');
    setCreatedMeeting(null);
    setError('');
  }

  async function createMeeting() {
    if (!accessToken) { setError('Connect your Microsoft 365 account first.'); return; }
    if (!subject.trim()) { setError('Enter a meeting title.'); return; }
    if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(date) || !/^([01]\\d|2[0-3]):[0-5]\\d$/.test(startTime) || !/^([01]\\d|2[0-3]):[0-5]\\d$/.test(endTime)) {
      setError('Use date YYYY-MM-DD and time HH:MM (24-hour format).'); return;
    }
    const start = new Date(`${date}T${startTime}:00`);
    const end = new Date(`${date}T${endTime}:00`);
    if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || end <= start) {
      setError('Meeting end time must be later than the start time.'); return;
    }
    const invalidEmail = attendeesList.find(x => !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(x));
    if (invalidEmail) { setError(`Check this attendee email: ${invalidEmail}`); return; }

    setSaving(true);
    setError('');
    setCreatedMeeting(null);
    try {
      const event = {
        subject: subject.trim(),
        body: { contentType: 'text', content: description.trim() },
        start: { dateTime: `${date}T${startTime}:00`, timeZone: 'India Standard Time' },
        end: { dateTime: `${date}T${endTime}:00`, timeZone: 'India Standard Time' },
        attendees: attendeesList.map(address => ({ emailAddress: { address }, type: 'required' })),
        allowNewTimeProposals: true,
        isOnlineMeeting: true,
        onlineMeetingProvider: 'teamsForBusiness',
      };
      const result = await fetch('https://graph.microsoft.com/v1.0/me/events?$select=id,subject,start,end,webLink,isOnlineMeeting,onlineMeeting', {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json', Prefer: 'outlook.timezone="India Standard Time"' },
        body: JSON.stringify(event),
      });
      const data = await result.json();
      if (!result.ok) throw new Error(data.error?.message || `Microsoft Graph returned ${result.status}.`);
      setCreatedMeeting({
        subject: data.subject || subject.trim(),
        joinUrl: data.onlineMeeting?.joinUrl || '',
        webLink: data.webLink || '',
        start: data.start?.dateTime || `${date} ${startTime}`,
      });
      setSubject('');
      setDescription('');
      setAttendees('');
      Alert.alert('Meeting created', 'The Teams meeting was added to your Outlook calendar.');
    } catch (e) {
      setError(e.message || 'Could not create the Teams meeting.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.card}>
        <Text style={styles.title}>Microsoft Teams connection</Text>
        <Text style={styles.sub}>Connect the Microsoft 365 account registered in Entra. Sign-in uses authorization code with PKCE; no client secret is stored in the app.</Text>
        {accountName ? <>
          <Text style={styles.status}>Connected · {accountName}</Text>
          <Pressable style={styles.secondary} onPress={disconnectMicrosoft}><Text style={styles.secondaryText}>Disconnect Microsoft account</Text></Pressable>
        </> : <Pressable style={[styles.button, (!request || authBusy) && { opacity: 0.55 }]} onPress={connectMicrosoft} disabled={!request || authBusy}>
          {authBusy ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.buttonText}>Connect Microsoft 365</Text>}
        </Pressable>}
        <Text style={styles.sub}>Redirect URI: {REDIRECT_URI}</Text>
      </View>

      {accountName ? <View style={styles.card}>
        <Text style={styles.title}>Create Teams meeting</Text>
        <Text style={styles.sub}>Meeting will be created as an Outlook calendar event with a Teams join link. Attendees receive calendar invitations from Microsoft 365.</Text>
        <Text style={styles.label}>MEETING TITLE</Text>
        <TextInput style={styles.input} value={subject} onChangeText={setSubject} placeholder="APX WORK'S weekly review" placeholderTextColor="#94A3B8" />
        <Text style={styles.label}>DATE (YYYY-MM-DD)</Text>
        <TextInput style={styles.input} value={date} onChangeText={setDate} placeholder="2026-12-25" placeholderTextColor="#94A3B8" />
        <View style={styles.row}>
          <View style={styles.half}><Text style={styles.label}>START (24H)</Text><TextInput style={styles.input} value={startTime} onChangeText={setStartTime} placeholder="10:00" placeholderTextColor="#94A3B8" /></View>
          <View style={styles.half}><Text style={styles.label}>END (24H)</Text><TextInput style={styles.input} value={endTime} onChangeText={setEndTime} placeholder="10:30" placeholderTextColor="#94A3B8" /></View>
        </View>
        <Text style={styles.label}>ATTENDEE EMAILS (COMMA SEPARATED)</Text>
        <TextInput style={styles.input} value={attendees} onChangeText={setAttendees} placeholder="person@example.com, team@example.com" placeholderTextColor="#94A3B8" autoCapitalize="none" keyboardType="email-address" />
        <Text style={styles.label}>AGENDA / DESCRIPTION (OPTIONAL)</Text>
        <TextInput style={[styles.input, { minHeight: 78, textAlignVertical: 'top' }]} value={description} onChangeText={setDescription} placeholder="Meeting agenda…" placeholderTextColor="#94A3B8" multiline />
        <Pressable style={[styles.button, saving && { opacity: 0.55 }]} onPress={createMeeting} disabled={saving}>
          {saving ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.buttonText}>Create Teams meeting</Text>}
        </Pressable>
        {createdMeeting ? <View style={styles.divider}>
          <Text style={styles.title}>Meeting created successfully</Text>
          <Text style={styles.sub}>{createdMeeting.subject} · {createdMeeting.start}</Text>
          {createdMeeting.joinUrl ? <Text style={styles.link} onPress={() => Linking.openURL(createdMeeting.joinUrl)}>Open Teams meeting ↗</Text> : <Text style={styles.error}>Meeting created, but Microsoft did not return a join link. Check the event in Outlook.</Text>}
          {!!createdMeeting.webLink && <Text style={styles.link} onPress={() => Linking.openURL(createdMeeting.webLink)}>Open calendar event ↗</Text>}
        </View> : null}
      </View> : null}
      {!!error && <View style={styles.card}><Text style={styles.error}>{error}</Text></View>}
    </View>
  );
}
