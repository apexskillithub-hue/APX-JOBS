import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from './supabaseClient'
import './CoordinatorPortal.css'

const today = () => new Date().toISOString().slice(0, 10)
const money = value => '₹' + Number(value || 0).toLocaleString('en-IN')
const navItems = [
  ['Overview', '▦'], ['Enquiries', '◎'], ['Students', '♙'], ['Calling & Follow-ups', '☎'],
  ['Demo Classes', '▣'], ['Class Links', '↗'], ['Admissions', '✓'], ['Attendance', '▤'],
  ['Fee Updates', '₹'], ['Reports', '▥']
]

export default function CoordinatorPortal({ session, onLogout }) {
  const [active, setActive] = useState('Overview')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [assignments, setAssignments] = useState([])
  const [enquiries, setEnquiries] = useState([])
  const [students, setStudents] = useState([])
  const [calls, setCalls] = useState([])
  const [demos, setDemos] = useState([])
  const [payments, setPayments] = useState([])
  const [studentForm, setStudentForm] = useState({ full_name:'', mobile:'', email:'', training_category:'Non-IT', course_name:'Non-IT Career Training', course_fee:'9999', reference_source:'', batch_name:'' })
  const [callForm, setCallForm] = useState({ enquiry_id:'', call_status:'Connected', remarks:'', follow_up_at:'' })
  const [demoForm, setDemoForm] = useState({ full_name:'', mobile:'', email:'', course_name:'', demo_date:today(), meeting_url:'', notes:'' })
  const [feeForm, setFeeForm] = useState({ student_id:'', amount:'', payment_date:today(), payment_method:'UPI', reference_no:'', notes:'' })
  const [attendanceForm, setAttendanceForm] = useState({ student_id:'', attendance_date:today(), attendance_status:'Present', notes:'' })
  const [search, setSearch] = useState('')

  const email = session?.user?.email?.toLowerCase() || ''
  const displayName = session?.user?.user_metadata?.full_name || email.split('@')[0] || 'Coordinator'

  const refresh = useCallback(async () => {
    if (!email) return
    setBusy(true); setError('')
    try {
      const { data: assigned, error: assignmentError } = await supabase.from('apx_coordinator_assignments')
        .select('record_id,record_type').eq('coordinator_email', email)
      if (assignmentError) throw assignmentError
      const rows = assigned || []
      setAssignments(rows)
      const enquiryIds = rows.filter(x => x.record_type === 'enquiry').map(x => x.record_id)
      const studentIds = rows.filter(x => x.record_type === 'student').map(x => x.record_id)
      const [e, s, c, d, p] = await Promise.all([
        enquiryIds.length ? supabase.from('course_enquiries').select('*').in('id', enquiryIds).order('created_at',{ascending:false}) : Promise.resolve({data:[],error:null}),
        studentIds.length ? supabase.from('training_students').select('*').in('id', studentIds).order('created_at',{ascending:false}) : Promise.resolve({data:[],error:null}),
        supabase.from('apx_coordinator_call_logs').select('*').eq('coordinator_email',email).order('created_at',{ascending:false}),
        supabase.from('apx_demo_sessions').select('*').eq('created_by',session.user.id).order('demo_date',{ascending:false}),
        studentIds.length ? supabase.from('training_payments').select('*').in('student_id',studentIds).order('payment_date',{ascending:false}) : Promise.resolve({data:[],error:null})
      ])
      const failed = [e,s,c,d,p].find(x => x.error)
      if (failed) throw failed.error
      setEnquiries(e.data || []); setStudents(s.data || []); setCalls(c.data || [])
      setDemos(d.data || []); setPayments(p.data || [])
    } catch (err) { setError(err.message || 'Could not load coordinator data.') }
    finally { setBusy(false) }
  }, [email, session?.user?.id])

  useEffect(() => { refresh() }, [refresh])

  const paidByStudent = useMemo(() => payments.reduce((acc,p) => ({...acc,[p.student_id]:(acc[p.student_id]||0)+Number(p.amount||0)}),{}),[payments])
  const followUps = calls.filter(c => c.follow_up_at && new Date(c.follow_up_at) >= new Date())
  const todayCalls = calls.filter(c => c.created_at?.slice(0,10) === today())
  const filteredStudents = students.filter(s => [s.full_name,s.mobile,s.course_name].join(' ').toLowerCase().includes(search.toLowerCase()))
  const filteredEnquiries = enquiries.filter(s => [s.full_name,s.mobile,s.program_name].join(' ').toLowerCase().includes(search.toLowerCase()))

  async function submitStudent(event) {
    event.preventDefault(); setBusy(true); setError(''); setSuccess('')
    try {
      const payload = { ...studentForm, course_fee:Number(studentForm.course_fee), enrollment_date:today(), status:'Active', created_by:session.user.id, updated_at:new Date().toISOString() }
      const { data, error: insertError } = await supabase.from('training_students').insert(payload).select().single()
      if (insertError) throw insertError
      const { error: assignError } = await supabase.from('apx_coordinator_assignments').insert({ coordinator_email:email, record_type:'student', record_id:data.id, assigned_by:session.user.id })
      if (assignError) throw assignError
      setStudentForm({ full_name:'', mobile:'', email:'', training_category:'Non-IT', course_name:'Non-IT Career Training', course_fee:'9999', reference_source:'', batch_name:'' })
      setSuccess('Student added successfully. Admin dashboard lo sync avuthundi.')
      await refresh()
    } catch(err) { setError(err.message || 'Student save failed.') }
    finally { setBusy(false) }
  }

  async function submitCall(event) {
    event.preventDefault(); setBusy(true); setError(''); setSuccess('')
    try {
      const { error: insertError } = await supabase.from('apx_coordinator_call_logs').insert({
        enquiry_id:callForm.enquiry_id, coordinator_email:email, call_status:callForm.call_status,
        remarks:callForm.remarks || null, follow_up_at:callForm.follow_up_at ? new Date(callForm.follow_up_at).toISOString() : null
      })
      if (insertError) throw insertError
      setCallForm({ enquiry_id:'', call_status:'Connected', remarks:'', follow_up_at:'' })
      setSuccess('Call activity saved.')
      await refresh()
    } catch(err) { setError(err.message || 'Call log save failed.') }
    finally { setBusy(false) }
  }

  async function submitDemo(event) {
    event.preventDefault(); setBusy(true); setError(''); setSuccess('')
    try {
      const { error: insertError } = await supabase.from('apx_demo_sessions').insert({
        full_name:demoForm.full_name, mobile:demoForm.mobile, email:demoForm.email || null,
        course_name:demoForm.course_name || null, demo_date:demoForm.demo_date,
        attendance_status:'Scheduled', status:'Scheduled', notes:demoForm.notes || null,
        meeting_url:demoForm.meeting_url || null, created_by:session.user.id
      })
      if (insertError) throw insertError
      setDemoForm({ full_name:'', mobile:'', email:'', course_name:'', demo_date:today(), meeting_url:'', notes:'' })
      setSuccess('Demo class saved.')
      await refresh()
    } catch(err) { setError(err.message || 'Demo class save failed.') }
    finally { setBusy(false) }
  }

  async function submitFee(event) {
    event.preventDefault(); setBusy(true); setError(''); setSuccess('')
    try {
      const { error: insertError } = await supabase.from('training_payments').insert({
        student_id:feeForm.student_id, amount:Number(feeForm.amount), payment_date:feeForm.payment_date,
        payment_method:feeForm.payment_method, reference_no:feeForm.reference_no || null,
        notes:feeForm.notes || null, recorded_by:session.user.id
      })
      if (insertError) throw insertError
      setFeeForm({ student_id:'', amount:'', payment_date:today(), payment_method:'UPI', reference_no:'', notes:'' })
      setSuccess('Fee update submitted. Admin verification/financial control remains with Admin.')
      await refresh()
    } catch(err) { setError(err.message || 'Fee update failed.') }
    finally { setBusy(false) }
  }

  async function submitAttendance(event) {
    event.preventDefault(); setBusy(true); setError(''); setSuccess('')
    try {
      const { error: insertError } = await supabase.from('training_attendance').insert({
        student_id:attendanceForm.student_id, attendance_date:attendanceForm.attendance_date,
        attendance_status:attendanceForm.attendance_status, notes:attendanceForm.notes || null,
        recorded_by:session.user.id
      })
      if (insertError) throw insertError
      setSuccess('Attendance saved.')
    } catch(err) { setError(err.message || 'Attendance save failed. Coordinator attendance permission may need admin enablement.') }
    finally { setBusy(false) }
  }

  const heading = {
    'Overview':'Coordinator Overview','Enquiries':'Assigned Enquiries','Students':'Student Management',
    'Calling & Follow-ups':'Calling & Follow-ups','Demo Classes':'Demo Class Scheduling',
    'Class Links':'Class Links','Admissions':'Admissions Tracking','Attendance':'Student Attendance',
    'Fee Updates':'Fee Collection Updates','Reports':'Daily Performance Reports'
  }[active]

  return <div className="apx-coordinator">
    <aside className="apx-coordinator-sidebar">
      <div className="apx-coordinator-brand"><div className="apx-coordinator-mark">A</div><div><b>APX WORKS</b><small>COORDINATOR WORKSPACE</small></div></div>
      <div className="apx-coordinator-profile"><span className="apx-coordinator-avatar">{displayName.slice(0,1).toUpperCase()}</span><div><b>{displayName}</b><small>WFH Coordinator</small></div></div>
      <nav>{navItems.map(([label,icon])=><button key={label} className={active===label?'active':''} onClick={()=>{setActive(label);setSearch('')}}><span>{icon}</span>{label}</button>)}</nav>
      <div className="apx-coordinator-sidefoot"><small>Secure Employee Access</small><button onClick={onLogout}>↪ Log out</button></div>
    </aside>
    <main className="apx-coordinator-main">
      <header className="apx-coordinator-top"><div><small>APX WORKS / COORDINATOR</small><h1>{heading}</h1></div><button className="apx-coordinator-refresh" onClick={refresh}>↻ Refresh</button></header>
      {error && <div className="apx-coordinator-alert error">{error}</div>}
      {success && <div className="apx-coordinator-alert success">{success}</div>}
      {busy && <div className="apx-coordinator-loading">Updating workspace…</div>}
      {active==='Overview' && <>
        <div className="apx-coordinator-welcome"><div><span>WORK FROM HOME · OPERATIONS</span><h2>Good day, {displayName} 👋</h2><p>Manage student enquiries, calls, demos, admissions and fee updates in one place.</p></div><div className="apx-coordinator-date">{new Date().toLocaleDateString('en-IN',{weekday:'short',day:'2-digit',month:'short',year:'numeric'})}</div></div>
        <div className="apx-coordinator-kpis">
          {[['Assigned Enquiries',enquiries.length,'◎'],['My Students',students.length,'♙'],["Today's Calls",todayCalls.length,'☎'],['Upcoming Follow-ups',followUps.length,'◷']].map(x=><article key={x[0]}><span>{x[2]}</span><small>{x[0]}</small><b>{x[1]}</b></article>)}
        </div>
        <div className="apx-coordinator-panels"><section className="apx-coordinator-panel"><h3>Quick actions</h3><div className="apx-coordinator-quick">{[['Add Student','Students'],['Log a Call','Calling & Follow-ups'],['Schedule Demo','Demo Classes'],['Record Fee','Fee Updates']].map(([label,target])=><button key={label} onClick={()=>setActive(target)}>{label} <span>→</span></button>)}</div></section><section className="apx-coordinator-panel"><h3>Recent call activity</h3>{calls.slice(0,5).map(c=><div className="apx-coordinator-listrow" key={c.id}><b>{c.call_status}</b><small>{c.remarks || 'No remarks'} · {new Date(c.created_at).toLocaleString('en-IN')}</small></div>)}{!calls.length&&<p className="apx-coordinator-muted">No calls logged yet.</p>}</section></div>
      </>}
      {active==='Enquiries' && <section className="apx-coordinator-panel"><div className="apx-coordinator-sectionhead"><div><h3>Assigned enquiries</h3><p>Only enquiries assigned to your account are shown.</p></div><input placeholder="Search name / mobile / course" value={search} onChange={e=>setSearch(e.target.value)}/></div><div className="apx-coordinator-tablewrap"><table><thead><tr><th>Student</th><th>Mobile</th><th>Program</th><th>Status</th><th>Received</th></tr></thead><tbody>{filteredEnquiries.map(e=><tr key={e.id}><td>{e.full_name}</td><td><a href={'tel:'+e.mobile}>{e.mobile}</a></td><td>{e.program_name}</td><td>{e.status}</td><td>{e.created_at?new Date(e.created_at).toLocaleDateString('en-IN'):'—'}</td></tr>)}</tbody></table>{!filteredEnquiries.length&&<p className="apx-coordinator-muted">No assigned enquiries found.</p>}</div></section>}
      {active==='Students' && <><section className="apx-coordinator-panel"><h3>Add new student</h3><form className="apx-coordinator-form" onSubmit={submitStudent}><label>Full name<input required value={studentForm.full_name} onChange={e=>setStudentForm({...studentForm,full_name:e.target.value})}/></label><label>Mobile<input required value={studentForm.mobile} onChange={e=>setStudentForm({...studentForm,mobile:e.target.value})}/></label><label>Email<input type="email" value={studentForm.email} onChange={e=>setStudentForm({...studentForm,email:e.target.value})}/></label><label>Category<select value={studentForm.training_category} onChange={e=>{const v=e.target.value;setStudentForm({...studentForm,training_category:v,course_name:v==='IT'?'Java + AI':v==='HR'?'HR Training':'Non-IT Career Training',course_fee:v==='IT'?'14999':'9999'})}}><option>Non-IT</option><option>IT</option><option>HR</option></select></label><label>Course<input required value={studentForm.course_name} onChange={e=>setStudentForm({...studentForm,course_name:e.target.value})}/></label><label>Course fee (₹)<input type="number" min="0" required value={studentForm.course_fee} onChange={e=>setStudentForm({...studentForm,course_fee:e.target.value})}/></label><label>Reference source<input value={studentForm.reference_source} onChange={e=>setStudentForm({...studentForm,reference_source:e.target.value})}/></label><label>Batch<input value={studentForm.batch_name} onChange={e=>setStudentForm({...studentForm,batch_name:e.target.value})}/></label><button disabled={busy}>Save student</button></form></section><section className="apx-coordinator-panel"><div className="apx-coordinator-sectionhead"><h3>My students ({students.length})</h3><input placeholder="Search students" value={search} onChange={e=>setSearch(e.target.value)}/></div><div className="apx-coordinator-tablewrap"><table><thead><tr><th>Student</th><th>Course</th><th>Fee</th><th>Paid</th><th>Balance</th><th>Status</th></tr></thead><tbody>{filteredStudents.map(s=><tr key={s.id}><td>{s.full_name}<small>{s.mobile}</small></td><td>{s.course_name}</td><td>{money(s.course_fee)}</td><td>{money(paidByStudent[s.id])}</td><td>{money(Math.max(0,Number(s.course_fee)-Number(paidByStudent[s.id]||0)))}</td><td>{s.status}</td></tr>)}</tbody></table></div></section></>}
      {active==='Calling & Follow-ups' && <><section className="apx-coordinator-panel"><h3>Log a call</h3><form className="apx-coordinator-form" onSubmit={submitCall}><label>Assigned enquiry<select required value={callForm.enquiry_id} onChange={e=>setCallForm({...callForm,enquiry_id:e.target.value})}><option value="">Select enquiry</option>{enquiries.map(e=><option key={e.id} value={e.id}>{e.full_name} — {e.mobile}</option>)}</select></label><label>Call outcome<select value={callForm.call_status} onChange={e=>setCallForm({...callForm,call_status:e.target.value})}>{['Connected','No Answer','Busy','Call Back','Interested','Not Interested'].map(x=><option>{x}</option>)}</select></label><label>Next follow-up<input type="datetime-local" value={callForm.follow_up_at} onChange={e=>setCallForm({...callForm,follow_up_at:e.target.value})}/></label><label className="wide">Call notes<textarea value={callForm.remarks} onChange={e=>setCallForm({...callForm,remarks:e.target.value})}/></label><button disabled={busy}>Save call log</button></form></section><section className="apx-coordinator-panel"><h3>Call history</h3>{calls.map(c=><div className="apx-coordinator-listrow" key={c.id}><b>{c.call_status}</b><small>{c.remarks || 'No notes'} · {c.follow_up_at?new Date(c.follow_up_at).toLocaleString('en-IN'):'No follow-up'}</small></div>)}</section></>}
      {active==='Demo Classes' && <section className="apx-coordinator-panel"><h3>Schedule demo class</h3><form className="apx-coordinator-form" onSubmit={submitDemo}><label>Student name<input required value={demoForm.full_name} onChange={e=>setDemoForm({...demoForm,full_name:e.target.value})}/></label><label>Mobile<input required value={demoForm.mobile} onChange={e=>setDemoForm({...demoForm,mobile:e.target.value})}/></label><label>Email<input type="email" value={demoForm.email} onChange={e=>setDemoForm({...demoForm,email:e.target.value})}/></label><label>Course<input value={demoForm.course_name} onChange={e=>setDemoForm({...demoForm,course_name:e.target.value})}/></label><label>Date<input type="date" required value={demoForm.demo_date} onChange={e=>setDemoForm({...demoForm,demo_date:e.target.value})}/></label><label>Meeting link<input type="url" placeholder="Paste Google Meet / Zoom link" value={demoForm.meeting_url} onChange={e=>setDemoForm({...demoForm,meeting_url:e.target.value})}/></label><label className="wide">Notes<textarea value={demoForm.notes} onChange={e=>setDemoForm({...demoForm,notes:e.target.value})}/></label><button disabled={busy}>Create demo session</button></form><p className="apx-coordinator-muted">Meeting provider link paste chesi student ki share cheyyachu.</p></section>}
      {active==='Class Links' && <section className="apx-coordinator-panel"><h3>Created class & demo links</h3>{demos.filter(d=>d.meeting_url).map(d=><div className="apx-coordinator-linkrow" key={d.id}><div><b>{d.full_name} · {d.course_name||'Demo class'}</b><small>{d.demo_date}</small></div><a href={d.meeting_url} target="_blank" rel="noreferrer">Open link ↗</a><button onClick={()=>navigator.clipboard?.writeText(d.meeting_url)}>Copy</button></div>)}{!demos.some(d=>d.meeting_url)&&<p className="apx-coordinator-muted">No class links yet. Demo Classes lo create cheyyandi.</p>}</section>}
      {active==='Admissions' && <section className="apx-coordinator-panel"><h3>Admission & joining tracker</h3><p>Student status updates are restricted to records assigned to you. Admin retains final admission and offer approvals.</p><div className="apx-coordinator-tablewrap"><table><thead><tr><th>Student</th><th>Course</th><th>Joining date</th><th>Status</th></tr></thead><tbody>{students.map(s=><tr key={s.id}><td>{s.full_name}</td><td>{s.course_name}</td><td>{s.enrollment_date||'—'}</td><td>{s.status}</td></tr>)}</tbody></table></div></section>}
      {active==='Attendance' && <section className="apx-coordinator-panel"><h3>Attendance update</h3><form className="apx-coordinator-form" onSubmit={submitAttendance}><label>Student<select required value={attendanceForm.student_id} onChange={e=>setAttendanceForm({...attendanceForm,student_id:e.target.value})}><option value="">Select student</option>{students.map(s=><option value={s.id}>{s.full_name}</option>)}</select></label><label>Date<input type="date" value={attendanceForm.attendance_date} onChange={e=>setAttendanceForm({...attendanceForm,attendance_date:e.target.value})}/></label><label>Status<select value={attendanceForm.attendance_status} onChange={e=>setAttendanceForm({...attendanceForm,attendance_status:e.target.value})}><option>Present</option><option>Absent</option><option>Late</option></select></label><label>Notes<input value={attendanceForm.notes} onChange={e=>setAttendanceForm({...attendanceForm,notes:e.target.value})}/></label><button disabled={busy}>Save attendance</button></form></section>}
      {active==='Fee Updates' && <><section className="apx-coordinator-panel"><h3>Submit fee payment update</h3><form className="apx-coordinator-form" onSubmit={submitFee}><label>Student<select required value={feeForm.student_id} onChange={e=>setFeeForm({...feeForm,student_id:e.target.value})}><option value="">Select student</option>{students.map(s=><option value={s.id}>{s.full_name} — {s.course_name}</option>)}</select></label><label>Amount received (₹)<input type="number" min="1" required value={feeForm.amount} onChange={e=>setFeeForm({...feeForm,amount:e.target.value})}/></label><label>Payment date<input type="date" required value={feeForm.payment_date} onChange={e=>setFeeForm({...feeForm,payment_date:e.target.value})}/></label><label>Payment mode<select value={feeForm.payment_method} onChange={e=>setFeeForm({...feeForm,payment_method:e.target.value})}><option>UPI</option><option>Bank Transfer</option><option>Cash</option></select></label><label>UPI / transaction reference<input value={feeForm.reference_no} onChange={e=>setFeeForm({...feeForm,reference_no:e.target.value})}/></label><label>Notes<input value={feeForm.notes} onChange={e=>setFeeForm({...feeForm,notes:e.target.value})}/></label><button disabled={busy}>Submit fee update</button></form><p className="apx-coordinator-muted">Coordinator records payment details only. Admin retains final verification and finance controls.</p></section><section className="apx-coordinator-panel"><h3>Student fee summary</h3><div className="apx-coordinator-tablewrap"><table><thead><tr><th>Student</th><th>Total fee</th><th>Paid</th><th>Balance</th></tr></thead><tbody>{students.map(s=><tr key={s.id}><td>{s.full_name}</td><td>{money(s.course_fee)}</td><td>{money(paidByStudent[s.id])}</td><td>{money(Math.max(0,Number(s.course_fee)-Number(paidByStudent[s.id]||0)))}</td></tr>)}</tbody></table></div></section></>}
      {active==='Reports' && <section className="apx-coordinator-panel"><h3>Daily & monthly performance</h3><div className="apx-coordinator-kpis"><article><small>Total calls</small><b>{calls.length}</b></article><article><small>Connected</small><b>{calls.filter(c=>c.call_status==='Connected').length}</b></article><article><small>Students added</small><b>{students.length}</b></article><article><small>Fee entries</small><b>{payments.length}</b></article></div><p className="apx-coordinator-muted">Report data refreshes from APX shared database.</p></section>}
    </main>
  </div>
}
