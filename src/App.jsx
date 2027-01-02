import WebyNestPartner from './WebyNestPartner.jsx'
import { createPortal } from 'react-dom'

import { useEffect, useRef, useState } from 'react'
import { supabase } from './supabaseClient'
import UKAdmissions from './UKAdmissions'

const ADMIN_EMAIL = 'manjunadh@apxworks.onmicrosoft.com'


function getNewYearCountdown(now) {
  const target = new Date('2027-01-01T00:00:00+05:30').getTime()
  const remaining = Math.max(0, target - now)
  return [
    { label: 'Days', value: Math.floor(remaining / 86400000) },
    { label: 'Hours', value: Math.floor((remaining % 86400000) / 3600000) },
    { label: 'Minutes', value: Math.floor((remaining % 3600000) / 60000) },
    { label: 'Seconds', value: Math.floor((remaining % 60000) / 1000) }
  ]
}

function getFestivalTheme(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(date)
  const p = Object.fromEntries(parts.map(part => [part.type, part.value]))
  const key = `${p.month}-${p.day}`
  const year = Number(p.year)

  // Show a seasonal advance greeting now, then automatically return to the usual theme.
  if ((year === 2026 && key === '12-31') || (year === 2027 && key <= '01-16')) {
    return {
      key: 'sankranti',
      title: year === 2027 && key >= '01-14' ? 'Happy Makara Sankranti!' : 'Advance Happy Makara Sankranti!',
      icons: ['🪁', '🌾', '☀️'],
      message: 'Bhogi • Makara Sankranti • Kanuma'
    }
  }

  const annual = [
    { start: '01-01', end: '01-03', key: 'new-year', title: 'Happy New Year!', icons: ['🎆', '✨', '🥳'], message: 'New Year • New Goals • New Careers' },
    { start: '01-26', end: '01-26', key: 'republic', title: 'Happy Republic Day!', icons: ['🇮🇳', '🧡', '💚'], message: 'Celebrating the spirit of India' },
    { start: '02-14', end: '02-14', key: 'valentine', title: 'Happy Valentine’s Day!', icons: ['❤️', '💝', '🌹'], message: 'Celebrate connection and kindness' },
    { start: '08-15', end: '08-15', key: 'independence', title: 'Happy Independence Day!', icons: ['🇮🇳', '🕊️', '✨'], message: 'Freedom • Unity • Progress' },
    { start: '10-02', end: '10-02', key: 'gandhi', title: 'Gandhi Jayanti', icons: ['🕊️', '🇮🇳', '🌼'], message: 'Truth • Peace • Non-violence' },
    { start: '12-29', end: '12-31', key: 'new-year', title: 'Welcome 2027 – New Beginnings.', icons: ['🎆', '✨', '🎇'], message: 'New Beginnings • New Opportunities • New Goals' }
  ]

  const festivals2027 = [
    { start: '01-14', end: '01-16', key: 'sankranti', title: 'Happy Sankranti!', icons: ['🪁', '🌾', '☀️'], message: 'Bhogi • Sankranti • Kanuma' },
    { start: '02-11', end: '02-11', key: 'vasant', title: 'Happy Vasant Panchami!', icons: ['🌼', '📚', '🌞'], message: 'A celebration of learning and new beginnings' },
    { start: '03-06', end: '03-06', key: 'shivaratri', title: 'Maha Shivaratri', icons: ['🔱', '🪔', '🙏'], message: 'May peace and positivity be with you' },
    { start: '03-10', end: '03-10', key: 'eid', title: 'Eid Mubarak!', icons: ['🌙', '⭐', '🕌'], message: 'Wishing you peace, happiness and prosperity' },
    { start: '03-22', end: '03-23', key: 'holi', title: 'Happy Holi!', icons: ['🎨', '🌈', '💐'], message: 'Colours • Joy • New Beginnings' },
    { start: '04-07', end: '04-07', key: 'ugadi', title: 'Ugadi Subhakankshalu!', icons: ['🌿', '🥭', '🪔'], message: 'A new year filled with hope and opportunity' },
    { start: '04-15', end: '04-15', key: 'ramnavami', title: 'Sri Rama Navami Subhakankshalu!', icons: ['🏹', '🪷', '🙏'], message: 'Wishing everyone peace and happiness' },
    { start: '05-17', end: '05-17', key: 'eid', title: 'Eid al-Adha Mubarak!', icons: ['🌙', '⭐', '🕌'], message: 'Wishing you peace and prosperity' },
    { start: '06-16', end: '06-16', key: 'eid', title: 'Muharram', icons: ['🌙', '⭐', '🕊️'], message: 'A day of reflection, peace and compassion' },
    { start: '08-13', end: '08-13', key: 'varalakshmi', title: 'Varalakshmi Vratham Subhakankshalu!', icons: ['🪷', '🪔', '🌺'], message: 'Wishing you happiness and prosperity' },
    { start: '08-17', end: '08-17', key: 'rakhi', title: 'Happy Raksha Bandhan!', icons: ['🧵', '❤️', '🎁'], message: 'Celebrating the bond of care and love' },
    { start: '08-25', end: '08-25', key: 'janmashtami', title: 'Krishna Janmashtami Subhakankshalu!', icons: ['🦚', '🪈', '🪔'], message: 'May joy and positivity fill your life' },
    { start: '09-04', end: '09-04', key: 'ganesh', title: 'Ganesh Chaturthi Subhakankshalu!', icons: ['🐘', '🌺', '🪔'], message: 'Wishing you success and new beginnings' },
    { start: '09-12', end: '09-12', key: 'onam', title: 'Happy Onam!', icons: ['🌸', '🌼', '🌺'], message: 'Wishing you joy and prosperity' },
    { start: '10-07', end: '10-09', key: 'dussehra', title: 'Happy Dussehra!', icons: ['🏹', '🪔', '🌼'], message: 'The victory of good over evil' },
    { start: '10-28', end: '10-29', key: 'diwali', title: 'Happy Diwali!', icons: ['🪔', '✨', '🎆'], message: 'Light • Hope • New Opportunities' }
  ]

  const events = year === 2027 ? [...annual, ...festivals2027] : annual
  const event = events.find(item => key >= item.start && key <= item.end)
  if (event) return event
  return { key: 'default', title: 'Welcome to APX JOBS', icons: ['💼', '🚀', '✨'], message: 'Build Skills • Grow Careers • Find Opportunities' }
}

const courses = [
  { name: 'Java + AI', fee: 14999, payment: '2 instalments', duration: '2 Months Training + 1 Month Mock Interviews', category: 'IT' },
  { name: 'Python & AI', fee: 14999, duration: 'Course duration as per batch', category: 'IT' },
  { name: 'Full Stack Development', fee: 14999, duration: 'Course duration as per batch', category: 'IT' },
  { name: 'Software Testing', fee: 14999, duration: 'Course duration as per batch', category: 'IT' },
  { name: 'AI Content Creation & Video Production', fee: 14999, duration: '3 Months Practical Training', category: 'IT', description: 'AI content writing, prompts, video and reels creation, AI voiceovers, video editing, social media content, AI website creation and freelancing portfolio projects.' },
  { name: 'HR Training', fee: 9999, payment: '2 instalments', duration: '1 Month Online Training', category: 'Non-IT' },
  { name: 'Non-IT Career Training', fee: 9999, payment: '₹4,999 first instalment + ₹5,000 balance', duration: '3 Weeks Training', category: 'Non-IT' }
]

const campusTracks = [
  ['Civil', 'AutoCAD & Construction Planning', 399],
  ['ECE', 'Embedded Systems & IoT', 399],
  ['EEE', 'Solar Energy & Electrical Design', 399],
  ['Mechanical', 'AutoCAD & Manufacturing', 399],
  ['CSE / IT', 'Python & Web Development', 499],
  ['AI & ML', 'Artificial Intelligence Fundamentals', 599],
  ['Data Science', 'Data Science Fundamentals', 599],
  ['MBA / HR', 'HR & Digital Marketing', 399],
  ['B.Com', 'Accounting & Excel', 399]
]
const campusFormats = [
  {
    "name": "Recorded classes",
    "price": "From ₹399 · 3 months",
    "description": "Watch pre-recorded lessons online at your own pace. Includes a digital enrolment certificate. No live classes or mentoring.",
    "cta": "Ask about recordings"
  },
  {
    "name": "Live workshops",
    "price": "From ₹399",
    "description": "Join a live online class with an instructor. Choose your branch below and ask for the next session date.",
    "cta": "Ask for dates"
  },
  {
    "name": "Internships",
    "price": "From ₹399",
    "description": "Ask about project work, supervision and eligibility before enrolling. Recorded classes alone do not qualify for an internship certificate.",
    "cta": "Ask about internships"
  }
]
const campusPriceNote = "Prices are per student for either a recorded course or a live workshop, booked separately. Select a fee to enquire."
const collegeServices = [
  ...campusFormats.map(item => ({ ...item, kind:'College program' })),
  ...campusTracks.map(([category, topic, fee]) => ({name:category+' — '+topic, category, fee, kind:'College program', description:campusPriceNote}))
]




const companyOpenings = []

const hiringServices = [
  { name: 'Job Placement Assistance', description: 'Candidate matching, interview coordination and job updates.' },
  { name: 'Company Empanelment', description: 'Simple company onboarding and hiring partnerships.' },
  { name: 'Recruitment Services', description: 'Candidate sourcing, screening and shortlisting.' },
  { name: 'Corporate Training', description: 'Practical training programs for teams.' },
  { name: 'Custom Website Development', description: 'Business websites built to match your needs.' }
]

const css = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');

*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{
  margin:0;
  font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
  background:#f8f9fc;
  color:#202124;
}
button,input,select,textarea{font:inherit}
button{cursor:pointer;font-weight:600;transition:all .2s ease}
button:hover{transform:translateY(-1px)}
a{color:#1a73e8}
.apx-nav{
  position:sticky;top:0;z-index:20;
  background:rgba(255,255,255,.92);
  backdrop-filter:blur(18px);
  border-bottom:1px solid #e8eaed;
  padding:13px 5%;
  display:flex;align-items:center;justify-content:space-between;
  gap:12px;flex-wrap:wrap;
}
.apx-logo{
  font-size:25px;font-weight:900;letter-spacing:-1px;
  background:linear-gradient(90deg,#4285f4,#34a853,#fbbc05,#ea4335);
  -webkit-background-clip:text;background-clip:text;color:transparent;
}
.apx-nav button{
  background:white;color:#3c4043;border:1px solid #dadce0;
  border-radius:22px;padding:9px 14px;margin:3px;
}
.apx-nav button:hover{background:#f1f3f4}
.apx-nav-search{flex:1;min-width:220px;max-width:520px}
.apx-nav-search .apx-input{margin:0;width:100%;border-radius:24px}
.apx-search-results{padding-top:18px;padding-bottom:0}
.apx-main{max-width:1200px;margin:auto;padding:28px 20px}
.apx-hero{
  position:relative;overflow:hidden;
  padding:75px 35px;border-radius:28px;
  text-align:center;color:#202124;
  background:linear-gradient(135deg,#e8f0fe 0%,#fce8e6 45%,#e6f4ea 100%);
  margin-bottom:28px;
  box-shadow:0 10px 35px rgba(60,64,67,.08);
}
.apx-hero:before{
  content:"";position:absolute;width:230px;height:230px;
  border-radius:50%;background:rgba(251,188,5,.22);
  top:-110px;right:7%;animation:apx-float 7s ease-in-out infinite;
}
.apx-hero:after{
  content:"";position:absolute;width:180px;height:180px;
  border-radius:50%;background:rgba(66,133,244,.13);
  bottom:-100px;left:8%;animation:apx-float 9s ease-in-out infinite reverse;
}
.apx-hero>*{position:relative;z-index:1}
.apx-hero h1{font-size:clamp(32px,5vw,52px);line-height:1.12;letter-spacing:-1.8px;margin:14px auto}
.apx-hero p{max-width:760px;margin:12px auto;line-height:1.8}
.apx-hero-tag{font-weight:800;color:#1a73e8;letter-spacing:1px}
.apx-weather{
  display:inline-flex;align-items:center;gap:9px;
  background:rgba(255,255,255,.75);border:1px solid #fff;
  border-radius:30px;padding:9px 16px;margin-bottom:12px;
  font-size:13px;color:#5f6368;
}
.apx-sun{display:inline-block;font-size:22px;animation:apx-spin 16s linear infinite}
.apx-cloud{display:inline-block;font-size:22px;animation:apx-float 3s ease-in-out infinite}
@keyframes apx-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}
@keyframes apx-spin{to{transform:rotate(360deg)}}
.apx-section{margin:38px 0}
.apx-section h2{font-size:27px;letter-spacing:-.5px}
.apx-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(235px,1fr));gap:17px}
.apx-card{
  background:white;border:1px solid #e8eaed;border-radius:20px;
  padding:21px;box-shadow:0 3px 14px rgba(60,64,67,.045);
  margin-bottom:14px;transition:transform .2s,box-shadow .2s;
}
.apx-card:hover{box-shadow:0 8px 25px rgba(60,64,67,.09)}
.apx-card h3{margin-top:0;letter-spacing:-.3px}
.apx-price{font-size:29px;font-weight:800;color:#188038;margin:12px 0}
.apx-muted{color:#70757a;font-size:14px;line-height:1.7}
.apx-btn{
  background:#1a73e8;color:white;border:0;
  padding:11px 18px;border-radius:22px;margin:4px;
}
.apx-btn:hover{background:#1558b0}
.apx-btn2{
  background:#f1f3f4;color:#3c4043;border:0;
  padding:10px 15px;border-radius:22px;margin:4px;
}
.apx-btn2:hover{background:#e8eaed}
.apx-input{
  display:block;width:100%;padding:13px 14px;
  border:1px solid #dadce0;border-radius:12px;
  margin:7px 0 15px;background:#fff;outline:none;
}
.apx-input:focus{border:1px solid #1a73e8;box-shadow:0 0 0 3px #1a73e81c}
.apx-label{font-size:14px;font-weight:600;display:block;color:#3c4043}
.apx-notice{padding:13px 16px;border-radius:12px;margin:12px 0;background:#e6f4ea;color:#137333}
.apx-error{background:#fce8e6;color:#c5221f}
.apx-tablewrap{display:block;width:100%;max-width:100%;overflow-x:auto;overscroll-behavior-x:contain}
.apx-table{width:max-content;min-width:100%;table-layout:auto;border-collapse:separate;border-spacing:0;font-size:14px}
.apx-table th,.apx-table td{box-sizing:border-box;padding:12px;text-align:left;vertical-align:middle;white-space:nowrap;word-break:normal;overflow-wrap:normal}
.apx-table th{background:#f1f3f4;font-weight:700}
.apx-table td{border-bottom:1px solid #eceff1}
.apx-section,.apx-card,.apx-grid,.apx-grid>*{min-width:0}
.apx-admin-dashboard{width:100%;max-width:100%;min-width:0}
.apx-admin-dashboard .apx-tablewrap{margin-top:8px}
.apx-admin-dashboard .apx-card{width:100%;max-width:100%}
.apx-admin-dashboard form .apx-grid>*{min-width:0}
.apx-finance-protected{-webkit-user-select:none;user-select:none}
.apx-finance-protected input,.apx-finance-protected textarea{user-select:text;-webkit-user-select:text}
@media print{.apx-finance-protected{display:none!important}}

/* Admin dashboard module tiles */
.apx-admin-dashboard{
  display:grid;
  grid-template-columns:repeat(auto-fit,minmax(min(100%,245px),1fr));
  align-items:start;
  gap:16px;
}
.apx-admin-dashboard>h2,
.apx-admin-dashboard>p,
.apx-admin-dashboard>.apx-grid,
.apx-admin-dashboard>.apx-card{
  grid-column:1/-1;
}

.apx-admin-category{
  grid-column:1/-1;display:grid;grid-template-columns:1fr;gap:12px;min-width:0;
  padding:18px;border:1px solid #e1e5ec;border-radius:18px;background:#fff;
  box-shadow:0 3px 14px rgba(60,64,67,.045);
}
.apx-admin-category>h3{grid-column:1/-1;margin:0;font-size:21px;letter-spacing:-.35px}
.apx-admin-module-grid{
  display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));
  gap:14px;align-items:start;min-width:0;
}
/* Keep expanded card headings below the sticky navigation bar. */
.apx-admin-module-grid>details.apx-card{scroll-margin-top:190px;}
.apx-admin-module-grid>details.apx-card{
  min-width:0;min-height:132px;margin:0;border:1px solid #dfe3eb;border-radius:16px;
  box-shadow:0 4px 14px rgba(32,45,70,.07);padding:12px;
}
.apx-admin-module-grid>details.apx-card>summary{
  min-height:104px;display:flex;align-items:center;gap:8px;line-height:1.45;padding:12px;
}
.apx-admin-module-grid>details.apx-card[open]{grid-column:1/-1;min-height:0}
.apx-admin-module-grid>details.apx-card[open]>summary{
  min-height:0;border-bottom:1px solid #e8eaed;margin-bottom:14px;
}
@media(max-width:640px){
  .apx-admin-category{padding:12px;gap:10px}
  .apx-admin-category>h3{font-size:18px}
  .apx-admin-module-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  .apx-admin-module-grid>details.apx-card{min-height:120px;padding:9px}
  .apx-admin-module-grid>details.apx-card>summary{min-height:96px;padding:8px;font-size:15px!important}
}

.apx-admin-dashboard>details.apx-card{
  grid-column:auto;
  min-width:0;
  min-height:148px;
  margin:0;
  border:1px solid #dfe3eb;
  border-radius:18px;
  box-shadow:0 4px 16px rgba(32,45,70,.07);
  transition:transform .2s ease,box-shadow .2s ease,border-color .2s ease;
}
.apx-admin-dashboard>details.apx-card:hover{
  transform:translateY(-3px);
  box-shadow:0 10px 24px rgba(32,45,70,.12);
  border-color:#9bbcf0;
}
.apx-admin-dashboard>details.apx-card>summary{
  min-height:104px;
  display:flex;
  align-items:center;
  gap:10px;
  line-height:1.45;
  list-style-position:inside;
  padding:16px;
  border-radius:14px;
}
.apx-admin-dashboard>details.apx-card[open]{
  grid-column:1/-1;
  min-height:0;
}
.apx-admin-dashboard>details.apx-card[open]>summary{
  min-height:0;
  border-bottom:1px solid #e8eaed;
  margin-bottom:14px;
}
.apx-admin-dashboard>.apx-training-management{
  display:grid;
  grid-template-columns:repeat(auto-fit,minmax(min(100%,245px),1fr));
  gap:14px;
  align-items:start;
}
.apx-admin-dashboard>.apx-training-management>h3,
.apx-admin-dashboard>.apx-training-management>p{
  grid-column:1/-1;
}
.apx-admin-dashboard>.apx-training-management>details.apx-training-module,
.apx-admin-dashboard>.apx-training-management>details.apx-card{
  min-width:0;
  min-height:132px;
  margin:0!important;
  border:1px solid #dfe3eb;
  border-radius:16px;
  box-shadow:0 4px 14px rgba(32,45,70,.07);
  padding:12px;
}
.apx-admin-dashboard>.apx-training-management>details.apx-training-module>summary,
.apx-admin-dashboard>.apx-training-management>details.apx-card>summary{
  min-height:104px;
  display:flex;
  align-items:center;
  line-height:1.45;
  padding:12px;
}
.apx-admin-dashboard>.apx-training-management>details[open]{
  grid-column:1/-1;
  min-height:0;
}
.apx-admin-dashboard>.apx-training-management>details[open]>summary{
  min-height:0;
  border-bottom:1px solid #e8eaed;
  margin-bottom:14px;
}
@media(max-width:640px){
  .apx-admin-dashboard>.apx-training-management{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  .apx-admin-dashboard>.apx-training-management>details.apx-training-module,
  .apx-admin-dashboard>.apx-training-management>details.apx-card{min-height:120px;padding:9px}
  .apx-admin-dashboard>.apx-training-management>details.apx-training-module>summary,
  .apx-admin-dashboard>.apx-training-management>details.apx-card>summary{min-height:96px;padding:8px;font-size:15px!important}
}
@media(max-width:640px){
  .apx-admin-dashboard{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  .apx-admin-dashboard>details.apx-card{min-height:128px;padding:12px}
  .apx-admin-dashboard>details.apx-card>summary{min-height:100px;padding:10px;font-size:15px!important}
}
@media(max-width:380px){
  .apx-admin-dashboard{grid-template-columns:1fr}
}
/* Consistent click-to-open / click-to-close cards for every admin section */
.apx-admin-dashboard details.apx-card,
.apx-admin-dashboard details.apx-training-module{
  box-sizing:border-box;
  border:1px solid #dfe3eb;
  border-radius:16px;
  background:var(--apx-card-bg, #fff);
  box-shadow:0 4px 14px rgba(32,45,70,.07);
  overflow:hidden;
  transition:box-shadow .2s ease,border-color .2s ease,transform .2s ease;
}
.apx-admin-dashboard details.apx-card:hover,
.apx-admin-dashboard details.apx-training-module:hover{
  border-color:#9bbcf0;
  box-shadow:0 8px 20px rgba(32,45,70,.11);
}
.apx-admin-dashboard details.apx-card>summary,
.apx-admin-dashboard details.apx-training-module>summary{
  cursor:pointer;
  user-select:none;
  position:relative;
  padding-right:42px!important;
}
.apx-admin-dashboard details.apx-card>summary::-webkit-details-marker,
.apx-admin-dashboard details.apx-training-module>summary::-webkit-details-marker{
  display:none;
}
.apx-admin-dashboard details.apx-card>summary::after,
.apx-admin-dashboard details.apx-training-module>summary::after{
  content:"+";
  position:absolute;
  right:14px;
  top:50%;
  transform:translateY(-50%);
  width:26px;
  height:26px;
  display:grid;
  place-items:center;
  border-radius:50%;
  background:#edf3ff;
  color:#174ea6;
  font-size:20px;
  font-weight:700;
}
.apx-admin-dashboard details.apx-card[open]>summary::after,
.apx-admin-dashboard details.apx-training-module[open]>summary::after{
  content:"−";
}
.apx-admin-dashboard details.apx-card[open],
.apx-admin-dashboard details.apx-training-module[open]{
  grid-column:1/-1;
}
@media(prefers-color-scheme:dark){
  .apx-admin-dashboard details.apx-card,
  .apx-admin-dashboard details.apx-training-module{background:#171b24;border-color:#394252}
  .apx-admin-dashboard details.apx-card>summary::after,
  .apx-admin-dashboard details.apx-training-module>summary::after{background:#26354d;color:#c8dcff}
}
/* Keep each training fee value directly beneath its own heading on narrow screens. */
.apx-training-fee-table{min-width:780px;table-layout:auto}
.apx-training-fee-table th,.apx-training-fee-table td{white-space:nowrap;vertical-align:middle}
.apx-training-fee-table td:first-child{min-width:150px}
.apx-training-fee-table td:nth-child(2){min-width:125px}
.apx-training-fee-table td:nth-child(3){min-width:135px}
.apx-footer{
  background:#fff;color:#5f6368;text-align:center;
  padding:32px 18px;margin-top:45px;border-top:1px solid #e8eaed;
}
.apx-footer b{
  font-size:22px;font-weight:900;
  background:linear-gradient(90deg,#4285f4,#34a853,#fbbc05,#ea4335);
  -webkit-background-clip:text;background-clip:text;color:transparent;
}
.apx-pill{display:inline-block;padding:5px 10px;border-radius:20px;background:#e8f0fe;color:#1967d2;font-size:12px;font-weight:700}
.apx-empty{padding:20px;color:#70757a;text-align:center}
@media(max-width:650px){
  .apx-main{padding:18px 13px}
  .apx-hero{padding:48px 18px;border-radius:20px}
  .apx-hero h1{font-size:34px}
  .apx-nav{align-items:flex-start}
  .apx-nav>div:last-child{display:flex;flex-wrap:wrap}
  .apx-nav-search{order:3;flex-basis:100%;max-width:none}
  .apx-section h2{font-size:23px}
}

/* APX JOBS — automatic India festival themes */
html,body,#root{min-height:100%;background:#f7faf8}
.apx-app{
  --fest-primary:#176b46;--fest-secondary:#b51f2e;--fest-accent:#d8ad4b;
  --fest-bg:#f7faf8;--fest-ink:#173b30;--fest-card:#fff;
  min-height:100vh;background:var(--fest-bg);color:var(--fest-ink);
  transition:background .35s ease,color .35s ease;
}
.apx-app .apx-nav{
  background:linear-gradient(100deg,var(--fest-primary),var(--fest-secondary))!important;
  border-bottom:3px solid var(--fest-accent)!important;
}

.apx-brand{display:flex;align-items:center;gap:10px;min-width:max-content}
.apx-brand-mark{width:42px;height:42px;object-fit:contain;display:block;box-sizing:border-box;padding:3px;background:#090909;border:2px solid #c90018;border-radius:7px;box-shadow:0 0 9px rgba(201,0,24,.55),0 3px 9px rgba(0,0,0,.38)}
.apx-app .apx-logo{font-size:23px;font-weight:900;letter-spacing:-.8px;background:none!important;-webkit-text-fill-color:#fff!important;color:#fff!important}
@media(max-width:650px){.apx-brand-mark{width:36px;height:36px}.apx-app .apx-logo{font-size:20px}}

.apx-app .apx-logo,.apx-app .apx-footer b{
  background:linear-gradient(90deg,var(--fest-accent),#fff,var(--fest-accent))!important;
  -webkit-background-clip:text!important;background-clip:text!important;color:transparent!important;
}
.apx-app .apx-nav .apx-brand .apx-logo{background:none!important;-webkit-text-fill-color:#000!important;color:#000!important}
.apx-app .apx-nav button{background:rgba(255,255,255,.96)!important;color:var(--fest-primary)!important;border-color:var(--fest-accent)!important}
.apx-app .apx-main{background:var(--fest-bg)!important;color:var(--fest-ink)!important}
.apx-app .apx-section h2{color:var(--fest-primary)!important}
.apx-app .apx-card{background:var(--fest-card)!important;border-color:color-mix(in srgb,var(--fest-primary) 18%,white)!important;border-top:3px solid var(--fest-primary)!important}
.apx-app .apx-price{color:#000000!important}
.apx-app .apx-btn,.apx-app .apx-btn2{background:var(--fest-secondary)!important;border:1px solid var(--fest-accent)!important;color:#fff!important}
.apx-app .apx-btn:hover,.apx-app .apx-btn2:hover{background:var(--fest-primary)!important}
.apx-app .apx-pill{background:color-mix(in srgb,var(--fest-primary) 10%,white)!important;color:var(--fest-primary)!important;border:1px solid var(--fest-accent)!important}
.apx-app .apx-success-placement{color:#000000!important;-webkit-text-fill-color:#000000!important}
.apx-app .apx-footer{background:linear-gradient(110deg,#4b1020,#861f36)!important;color:#fff!important;border-top:3px solid var(--fest-accent)!important}
.apx-app .apx-footer-brands{display:flex;justify-content:center;align-items:center;gap:12px;flex-wrap:wrap;font-size:22px;font-weight:900;letter-spacing:.4px}
.apx-app .apx-footer-works{color:#000!important;-webkit-text-fill-color:#000!important}
.apx-app .apx-footer-jobs{color:#000!important;-webkit-text-fill-color:#000!important}
.apx-app .apx-footer-divider{color:#000!important}

.apx-festival-banner{
  position:relative;overflow:hidden;text-align:center;padding:11px 14px;color:#fff;
  background:linear-gradient(100deg,var(--fest-primary),var(--fest-secondary));
  border-bottom:3px solid var(--fest-accent);font-weight:800;letter-spacing:.3px;
  text-shadow:0 1px 3px rgba(0,0,0,.25);box-shadow:0 3px 14px rgba(10,55,39,.12)
}
.apx-festival-banner span{display:inline-block;margin:0 7px}
.apx-app .apx-hero{
  border:2px solid var(--fest-accent)!important;
  background:radial-gradient(circle at 12% 20%,color-mix(in srgb,var(--fest-accent) 20%,transparent) 0 3px,transparent 4px),
    linear-gradient(125deg,color-mix(in srgb,var(--fest-primary) 12%,white),color-mix(in srgb,var(--fest-secondary) 8%,white))!important;
}
.apx-app .apx-hero h1{color:var(--fest-primary)!important}
.apx-app .apx-hero p{color:var(--fest-ink)!important}
.apx-app .apx-hero-tag{color:var(--fest-secondary)!important}
.apx-app .apx-weather{background:color-mix(in srgb,var(--fest-primary) 8%,white)!important;color:var(--fest-primary)!important;border-color:var(--fest-accent)!important}
.apx-app[data-festival="new-year"]{--fest-primary:#173b70;--fest-secondary:#6d28a8;--fest-accent:#f5c84c;--fest-bg:#f7f5ff}
.apx-app[data-festival="sankranti"]{--fest-primary:#b85b12;--fest-secondary:#d58b18;--fest-accent:#277b45;--fest-bg:#fff9ed}
.apx-app[data-festival="republic"],.apx-app[data-festival="independence"]{--fest-primary:#145b9a;--fest-secondary:#e47726;--fest-accent:#21834c;--fest-bg:#f5f9ff}
.apx-app[data-festival="valentine"]{--fest-primary:#a51e54;--fest-secondary:#e04475;--fest-accent:#f3a6bd;--fest-bg:#fff5f8}
.apx-app[data-festival="vasant"]{--fest-primary:#8a6b0c;--fest-secondary:#d3a51d;--fest-accent:#4c8b4b;--fest-bg:#fffbed}
.apx-app[data-festival="shivaratri"]{--fest-primary:#3b315f;--fest-secondary:#7547a5;--fest-accent:#e1bd70;--fest-bg:#f7f4fc}
.apx-app[data-festival="eid"]{--fest-primary:#075b4b;--fest-secondary:#137d68;--fest-accent:#d6b45e;--fest-bg:#f1fbf7}
.apx-app[data-festival="holi"]{--fest-primary:#7b2b9a;--fest-secondary:#d52f69;--fest-accent:#f0bd32;--fest-bg:#fff6fc}
.apx-app[data-festival="ugadi"]{--fest-primary:#26713f;--fest-secondary:#bd6c19;--fest-accent:#e1b844;--fest-bg:#f5fbef}
.apx-app[data-festival="ramnavami"]{--fest-primary:#a34d12;--fest-secondary:#bd2929;--fest-accent:#d8ad4b;--fest-bg:#fff8ef}
.apx-app[data-festival="varalakshmi"],.apx-app[data-festival="ganesh"]{--fest-primary:#a84c17;--fest-secondary:#c02d35;--fest-accent:#e3b947;--fest-bg:#fff8f0}
.apx-app[data-festival="rakhi"]{--fest-primary:#9c3e68;--fest-secondary:#ce7b24;--fest-accent:#e7c36a;--fest-bg:#fff7f5}
.apx-app[data-festival="janmashtami"]{--fest-primary:#214d91;--fest-secondary:#6b3b9c;--fest-accent:#e0bd55;--fest-bg:#f4f7ff}
.apx-app[data-festival="onam"]{--fest-primary:#267044;--fest-secondary:#b77b22;--fest-accent:#e0c46c;--fest-bg:#f7fbf1}
.apx-app[data-festival="dussehra"]{--fest-primary:#8e321f;--fest-secondary:#d17b18;--fest-accent:#e8c35d;--fest-bg:#fff7ee}
.apx-app[data-festival="diwali"]{--fest-primary:#51216f;--fest-secondary:#b52639;--fest-accent:#edbd43;--fest-bg:#fff8f0}
.apx-app[data-festival="christmas"]{--fest-primary:#d8efff;--fest-secondary:#1d6fa5;--fest-accent:#f4d27a;--fest-bg:#071d3b;--fest-ink:#f3f8ff;--fest-card:#12345b}
.apx-app[data-festival="christmas"] .apx-nav{background:rgba(5,27,62,.97)!important;border-bottom:2px solid #9bc9ed!important}
.apx-app[data-festival="christmas"] .apx-nav button{background:#e4f3ff!important;color:#164d79!important;border-color:#9bc9ed!important}
.apx-app[data-festival="christmas"] .apx-main{background:#092d2a!important}
.apx-app[data-festival="christmas"] .apx-section h2{color:#f0c49e!important}
.apx-app[data-festival="christmas"] .apx-card{color:#f8ead8!important;background:linear-gradient(145deg,#164779,#0b2b50)!important;border:1px solid rgba(180,220,255,.45)!important;border-top:2px solid #8fc5ee!important;box-shadow:0 12px 28px rgba(0,0,0,.2)!important}
.apx-app[data-festival="christmas"] .apx-card p,.apx-app[data-festival="christmas"] .apx-muted{color:#e2d7c6!important}
.apx-app[data-festival="christmas"] .apx-hero{min-height:570px;background-color:#082957!important;background-image:linear-gradient(180deg,rgba(3,24,58,.34) 0%,rgba(5,39,83,.08) 48%,rgba(5,39,83,.02) 100%),url('/christmas-village.svg')!important;background-size:cover!important;background-position:center bottom!important;border:1px solid rgba(228,193,138,.55)!important;box-shadow:0 18px 45px rgba(0,0,0,.3)!important}
.apx-app[data-festival="christmas"] .apx-hero h1{color:#f4fbff!important;text-shadow:0 3px 18px rgba(0,20,55,.7)!important}
.apx-app[data-festival="christmas"] .apx-hero p{color:#f1f8ff!important;text-shadow:0 2px 9px rgba(0,20,55,.8)!important}
.apx-app[data-festival="christmas"] .apx-hero-tag{color:#d7efff!important}
.apx-app[data-festival="christmas"] .apx-weather{background:rgba(8,47,42,.8)!important;color:#ffe6c9!important;border:1px solid #d8ad78!important}
.apx-app[data-festival="christmas"] .apx-festival-banner{background:linear-gradient(90deg,#092d2a,#16483e,#092d2a)!important;color:#f7d4b4!important;border-color:#d8ad78!important}
.apx-app[data-festival="christmas"] .apx-footer{background:linear-gradient(100deg,#082723,#17463d)!important;color:#f8ead8!important;border-color:#c18a59!important}
.apx-app[data-festival="christmas"] .apx-footer b{color:#f5d4b5!important;-webkit-text-fill-color:#f5d4b5!important}
.apx-app[data-festival="christmas"] .apx-btn,.apx-app[data-festival="christmas"] .apx-btn2{background:#a94d39!important;border-color:#e4c18a!important;color:#fff7eb!important}
.apx-app[data-festival="christmas"] .apx-btn:hover,.apx-app[data-festival="christmas"] .apx-btn2:hover{background:#d18a59!important}
.apx-app[data-festival="christmas"] .apx-hero{min-height:0;padding:44px 30px 0!important;display:flex;flex-direction:column;align-items:center;background-color:#092d2a!important;background-image:linear-gradient(180deg,rgba(7,49,43,.82) 0%,rgba(7,49,43,.70) 48%,rgba(7,49,43,.34) 100%),url('/christmas-village.svg')!important;background-size:cover!important;background-position:center center!important;overflow:hidden}
.apx-app[data-festival="christmas"] .apx-hero:before,.apx-app[data-festival="christmas"] .apx-hero:after{display:none!important}
.apx-app[data-festival="christmas"] .apx-weather{display:none!important}
.apx-app[data-festival="christmas"] .apx-hero-tag{font-size:13px;letter-spacing:1.2px;margin:4px auto 10px!important}
.apx-app[data-festival="christmas"] .apx-hero h1{font-size:clamp(30px,4.5vw,46px)!important;margin:8px auto 12px!important;line-height:1.16}
.apx-app[data-festival="christmas"] .apx-hero>p:not(.apx-hero-tag){max-width:680px;font-size:16px;line-height:1.65;margin:0 auto 18px!important}
.apx-app[data-festival="christmas"] .apx-hero-actions{display:flex;justify-content:center;flex-wrap:wrap;gap:10px;margin:4px auto 22px}
.apx-app[data-festival="christmas"] .apx-hero-actions .apx-btn{min-width:160px;margin:0;padding:12px 22px}
.apx-newyear-countdown{width:min(620px,100%);margin:14px auto 18px;padding:12px 16px 15px;border:1px solid rgba(231,197,145,.65);border-radius:18px;background:rgba(5,32,75,.72);box-shadow:0 8px 24px rgba(0,0,0,.18)}
.apx-newyear-countdown>p{margin:0 0 10px!important;color:#d8efff!important;font-size:12px!important;font-weight:800;letter-spacing:2px}
.apx-countdown-units{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.apx-countdown-unit{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-width:0;padding:8px 4px;border:1px solid rgba(190,225,255,.8);border-radius:50%;aspect-ratio:1;background:rgba(255,255,255,.06);color:#f3f9ff}
.apx-countdown-unit strong{font-size:clamp(20px,4vw,30px);line-height:1;font-variant-numeric:tabular-nums}
.apx-countdown-unit span{font-size:11px;letter-spacing:.5px}
.apx-christmas-scene{width:calc(100% + 60px);height:clamp(260px,38vw,460px);overflow:hidden;position:relative;margin-top:4px;line-height:0}
.apx-christmas-scene img{width:100%;height:100%;display:block;object-fit:cover;object-position:center 72%}
.apx-app[data-festival="christmas"][data-theme="light"]{--fest-bg:#f5eee2;--fest-ink:#173b34;--fest-card:#fffaf1}
.apx-app[data-festival="christmas"][data-theme="light"] .apx-main{background:#f5eee2!important;color:#173b34!important}
.apx-app[data-festival="christmas"][data-theme="light"] .apx-card{background:linear-gradient(145deg,#fffaf1,#f0e5d3)!important;color:#173b34!important;border-color:#d7b98e!important}
.apx-app[data-festival="christmas"][data-theme="light"] .apx-card p,.apx-app[data-festival="christmas"][data-theme="light"] .apx-muted{color:#52675e!important}
.apx-app[data-festival="christmas"][data-theme="light"] .apx-section h2{color:#8c4a36!important}
.apx-app[data-festival="christmas"][data-theme="light"] .apx-nav{background:#fff8eb!important}
.apx-app[data-festival="christmas"][data-theme="light"] .apx-nav .apx-logo{color:#17483e!important}
.apx-app[data-festival="christmas"][data-theme="light"] .apx-footer{background:#e9dfcf!important;color:#173b34!important}
@media(max-width:650px){
 .apx-app[data-festival="christmas"] .apx-hero{padding:34px 17px 0!important}
 .apx-app[data-festival="christmas"] .apx-hero h1{font-size:31px!important}
 .apx-app[data-festival="christmas"] .apx-hero>p:not(.apx-hero-tag){font-size:15px;line-height:1.55}
 .apx-app[data-festival="christmas"] .apx-hero-actions{width:100%;gap:8px}
 .apx-app[data-festival="christmas"] .apx-hero-actions .apx-btn{min-width:0;flex:1;padding:11px 12px;font-size:14px}
 .apx-newyear-countdown{margin:10px auto 14px;padding:10px 12px}
 .apx-countdown-units{gap:6px}
 .apx-countdown-unit{padding:6px 2px}
 .apx-countdown-unit span{font-size:10px}
}
.apx-app[data-festival="gandhi"]{--fest-primary:#42634e;--fest-secondary:#8d8d8d;--fest-accent:#d2b66b;--fest-bg:#f7f8f4}
.apx-app[data-theme="dark"]{--fest-bg:#0b1220;--fest-ink:#e8eef8;--fest-card:#121e30}
.apx-app[data-theme="dark"] .apx-card{color:#e8eef8!important}
.apx-app[data-theme="dark"] .apx-muted{color:#a8b8cc!important}
.apx-app[data-theme="dark"] .apx-input,.apx-app[data-theme="dark"] select,.apx-app[data-theme="dark"] textarea{background:#0c1728!important;color:#edf4ff!important;border-color:#3a506d!important}
.apx-app[data-theme="dark"] .apx-label{color:#dce8f7!important}
.apx-app[data-theme="dark"] .apx-hero p{color:#e8eef8!important}
.apx-app[data-theme="dark"] .apx-christmas-snow{opacity:.35}
.apx-christmas-snow{pointer-events:none;position:fixed;inset:0;z-index:30;overflow:hidden}
.apx-christmas-snow::before,.apx-christmas-snow::after{
  content:"❄   ·     ❅       ·   ❄      ·       ❅";position:absolute;top:-30px;left:0;width:100%;
  color:rgba(222,241,255,.7);font-size:19px;letter-spacing:18px;white-space:nowrap;
  animation:apx-christmas-fall 18s linear infinite
}
.apx-christmas-snow::after{left:35%;font-size:13px;animation-duration:25s;animation-delay:-9s;opacity:.65}
@keyframes apx-christmas-fall{from{transform:translateY(-30px)}to{transform:translateY(110vh)}}
@media(prefers-reduced-motion:reduce){.apx-christmas-snow::before,.apx-christmas-snow::after{animation:none!important}}
@media(prefers-color-scheme:dark){
  .apx-app[data-theme="system"]{--fest-bg:#0b1220;--fest-ink:#e8eef8;--fest-card:#121e30}
  .apx-app[data-theme="system"] .apx-card{color:#e8eef8!important}
  .apx-app[data-theme="system"] .apx-muted{color:#a8b8cc!important}
}
@media(max-width:650px){
  .apx-festival-banner{font-size:13px;padding:10px 8px}
  .apx-app .apx-hero{padding:48px 17px}
}

/* Admin dashboard refresh + mobile table usability */
.apx-tablewrap{
  display:block;width:100%;max-width:100%;overflow-x:auto;overflow-y:visible;
  -webkit-overflow-scrolling:touch;overscroll-behavior-x:contain;
  position:relative;isolation:isolate;margin-top:12px;
}
.apx-tablewrap .apx-table{min-width:760px;width:100%;table-layout:auto;border-collapse:separate;border-spacing:0}
.apx-tablewrap .apx-table th{
  position:static!important;top:auto!important;z-index:auto!important;
  white-space:nowrap;
}
.apx-tablewrap .apx-table td{white-space:nowrap;overflow-wrap:normal;vertical-align:middle}
.apx-tablewrap .apx-table select{min-width:118px;max-width:100%}
.apx-app button:disabled{opacity:.65;cursor:wait;transform:none}
@media(max-width:650px){
  .apx-app .apx-tablewrap{margin-left:-2px;margin-right:-2px;width:calc(100% + 4px)}
  .apx-app .apx-tablewrap .apx-table{min-width:760px;font-size:13px}
  .apx-app .apx-tablewrap .apx-table th,
  .apx-app .apx-tablewrap .apx-table td{padding:10px 9px}
}



/* Clean corporate landing page and simple navigation */
.apx-app .apx-clean-nav{display:flex;align-items:center;justify-content:space-between;gap:22px;padding:15px clamp(18px,5vw,76px);background:#fff!important;border:0!important;border-bottom:1px solid #e8ece9!important;box-shadow:0 4px 20px rgba(20,45,35,.04)}
.apx-clean-brand{display:flex;align-items:center;justify-content:center;border:0!important;background:transparent!important;padding:0!important;color:#123d2c!important}
.apx-brand-stack{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;line-height:1}
.apx-clean-brand .apx-brand-mark{width:104px;height:58px;max-height:58px;object-fit:contain;display:block}
.apx-brand-name{font-size:19px;font-weight:900;letter-spacing:.4px;color:#092b61!important;-webkit-text-fill-color:#092b61!important}
.apx-brand-tagline{font-size:8px;font-weight:800;letter-spacing:2px;color:#092b61!important;-webkit-text-fill-color:#092b61!important}
.apx-clean-links{display:flex;align-items:center;justify-content:flex-end;gap:7px;flex-wrap:wrap}
.apx-app .apx-clean-links button{margin:0;padding:10px 14px;border:0!important;border-radius:8px;background:transparent!important;color:#34463d!important;font-size:14px;font-weight:650}
.apx-app .apx-clean-links button:hover{background:#edf5f0!important;color:#176b46!important}
.apx-app .apx-clean-links .apx-portal-link{background:#176b46!important;color:#fff!important;padding-inline:18px}
.apx-home-hero{max-width:1200px;margin:30px auto 0;padding:clamp(34px,6vw,76px);min-height:430px;border-radius:20px;background:linear-gradient(112deg,#f1f7f3 0%,#f7faf8 54%,#e7f1eb 100%);display:grid;grid-template-columns:1.15fr .85fr;align-items:center;gap:24px;overflow:hidden}
.apx-home-hero-copy{max-width:640px;position:relative;z-index:2}
.apx-home-hero .apx-hero-tag,.apx-home-eyebrow{font-size:12px;font-weight:800;letter-spacing:1.7px;color:#24734e;margin:0 0 15px}
.apx-home-hero h1{font-size:clamp(38px,5.2vw,64px);line-height:1.06;letter-spacing:-2.8px;color:#153d2d;margin:0 0 20px;font-weight:800}
.apx-home-hero-copy>p:not(.apx-hero-tag){max-width:560px;color:#596b61;line-height:1.8;font-size:17px}
.apx-home-hero .apx-hero-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:28px}
.apx-app .apx-home-hero .apx-btn{background:#176b46!important;color:#fff!important;border:1px solid #176b46!important;border-radius:8px;padding:13px 20px}
.apx-app .apx-home-hero .apx-btn2{background:transparent!important;color:#176b46!important;border:1px solid #b9cfc1!important;border-radius:8px;padding:13px 20px}
.apx-home-hero-art{position:relative;min-height:290px;display:grid;place-items:center}
.apx-home-monogram{width:190px;height:190px;border-radius:42px;display:grid;place-items:center;font-size:150px;line-height:1;font-weight:900;color:#fff;background:linear-gradient(145deg,#1a7650,#0e4932);box-shadow:0 24px 65px rgba(21,87,57,.24);transform:rotate(-8deg);z-index:2}
.apx-home-orbit{position:absolute;border:1px solid rgba(33,112,75,.18);border-radius:50%;width:290px;height:290px}
.apx-home-orbit-two{width:350px;height:210px;transform:rotate(-32deg)}
.apx-home-dot{position:absolute;width:15px;height:15px;border-radius:50%;background:#d4ad55;z-index:3}
.apx-home-dot-one{top:38px;right:18%}.apx-home-dot-two{bottom:28px;left:15%;width:10px;height:10px;background:#2c8b60}
.apx-home-intro{max-width:850px;margin:78px auto 66px;text-align:center;padding:0 20px}
.apx-home-intro h2,.apx-home-section-heading h2,.apx-home-about h2,.apx-home-contact h2{font-size:clamp(28px,3.5vw,42px);line-height:1.2;letter-spacing:-1.2px;color:#173f2e;margin:0 0 16px;font-weight:750}
.apx-home-intro>p:last-child{font-size:16px;line-height:1.8;color:#66756c;max-width:690px;margin:auto}
.apx-home-services{max-width:1200px;margin:0 auto;padding:0 20px 66px}
.apx-home-section-heading{text-align:center;margin-bottom:28px}
.apx-home-service-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}
.apx-home-service{background:#fff;border:1px solid #e7eee9;border-radius:13px;padding:24px 21px;min-height:235px;display:flex;flex-direction:column;align-items:flex-start;box-shadow:0 6px 24px rgba(24,63,44,.035)}
.apx-home-service-number{font-size:12px;font-weight:800;color:#b28b39;letter-spacing:1px;margin-bottom:22px}
.apx-home-service h3{font-size:19px;line-height:1.3;color:#1a4331;margin:0 0 10px}
.apx-home-service p{font-size:14px;line-height:1.7;color:#69766e;margin:0 0 18px}
.apx-home-service button{margin:auto 0 0;padding:0;border:0;background:transparent;color:#176b46;font-size:14px;font-weight:750}
.apx-home-service button span{margin-left:5px}
.apx-home-about{max-width:1160px;margin:0 auto 70px;padding:42px clamp(22px,5vw,58px);background:#f0f6f2;border-radius:16px;display:grid;grid-template-columns:1fr 1fr;gap:35px;align-items:center}
.apx-home-about>div:last-child p,.apx-home-about li{color:#5e7065;line-height:1.8;font-size:15px}
.apx-home-about ul{padding-left:20px;margin-bottom:0}
.apx-home-contact{max-width:1160px;margin:0 auto 40px;padding:38px clamp(22px,5vw,55px);border-radius:15px;background:#153f2e;display:flex;align-items:center;justify-content:space-between;gap:24px}
.apx-home-contact h2{color:#fff;margin-bottom:8px}
.apx-home-contact p:last-child{color:#d5e5db;line-height:1.7}
.apx-home-contact .apx-home-eyebrow{color:#d9bd79}
.apx-app .apx-home-contact .apx-btn{background:#fff!important;color:#175b3d!important;border:0!important;border-radius:8px;padding:13px 21px;white-space:nowrap}
.apx-page-intro{padding:44px 24px;margin:0 0 32px;text-align:center;border-radius:16px;background:#f0f6f2}
.apx-page-intro h1{font-size:clamp(32px,4vw,48px);color:#173f2e;margin:0 0 10px;font-weight:800}
.apx-page-intro p:last-child{color:#66756c;line-height:1.7}
.apx-app .apx-courses-page .apx-card,.apx-app .apx-training-page .apx-card{border:1px solid #e7eee9!important;border-top:1px solid #e7eee9!important;border-radius:13px;box-shadow:0 5px 20px rgba(24,63,44,.04)}
.apx-app .apx-courses-page .apx-btn,.apx-app .apx-training-page .apx-btn{background:#176b46!important;border:1px solid #176b46!important;border-radius:8px}
.apx-app .apx-courses-page .apx-section h2,.apx-training-page>h2{color:#173f2e!important}
@media(max-width:900px){.apx-home-service-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.apx-home-hero{grid-template-columns:1fr .7fr}.apx-home-monogram{width:150px;height:150px;font-size:118px}}
@media(max-width:650px){
 .apx-app .apx-clean-brand .apx-brand-mark{width:88px;height:48px;max-height:48px}
 .apx-app .apx-clean-nav{padding:10px 14px;gap:10px}
 .apx-brand-name{font-size:16px}
 .apx-brand-tagline{font-size:7px;letter-spacing:1.6px}
 .apx-clean-links{width:100%;justify-content:flex-start;gap:3px}
 .apx-app .apx-clean-links button{padding:8px 10px;font-size:13px}
 .apx-home-hero{margin:14px 12px 0;padding:34px 22px;grid-template-columns:1fr;min-height:auto}
 .apx-home-hero h1{font-size:39px;letter-spacing:-1.8px}
 .apx-home-hero-art{min-height:190px}
 .apx-home-monogram{width:128px;height:128px;font-size:100px;border-radius:28px}
 .apx-home-orbit{width:220px;height:220px}.apx-home-orbit-two{width:265px;height:160px}
 .apx-home-intro{margin:52px auto 45px}
 .apx-home-service-grid{grid-template-columns:1fr}
 .apx-home-service{min-height:0}
 .apx-home-about{margin:0 12px 45px;grid-template-columns:1fr;gap:10px;padding:28px 23px}
 .apx-home-contact{margin:0 12px 30px;align-items:flex-start;flex-direction:column}
 .apx-page-intro{padding:32px 16px}
}

/* Premium New Year 2027 seasonal experience */
.apx-festive-banner{
  position:relative;isolation:isolate;overflow:hidden;
  margin:0;padding:22px 18px 20px;text-align:center;color:#fff;
  background:radial-gradient(ellipse at 18% 15%,rgba(52,116,196,.38),transparent 35%),radial-gradient(ellipse at 82% 20%,rgba(184,137,54,.28),transparent 32%),linear-gradient(112deg,#071426 0%,#102b4e 52%,#080f20 100%);
  border-bottom:3px solid #d9b45b;
}
.apx-festive-banner:before{
  content:"✦  ✨  ✧  🎆  ✦  ✨  ✧  🎇  ✦";
  position:absolute;inset:8px 0 auto;white-space:nowrap;
  color:rgba(255,255,255,.34);font-size:18px;letter-spacing:clamp(8px,4vw,42px);
  animation:apx-festive-glimmer 5s ease-in-out infinite;
}
.apx-festive-banner:after{
  content:"";position:absolute;inset:auto -10% -70px;height:110px;
  background:radial-gradient(ellipse,rgba(255,255,255,.16),transparent 68%);
  pointer-events:none;
}
.apx-festive-inner{position:relative;z-index:1;max-width:1000px;margin:auto}
.apx-festive-icons{font-size:25px;letter-spacing:12px;margin-bottom:5px}
.apx-festive-banner h2{font-size:clamp(22px,4vw,34px);margin:5px 0;color:#fff;letter-spacing:.2px}
.apx-festive-banner p{margin:6px 0;color:#fff;font-size:14px}
.apx-festive-countdown{display:flex;justify-content:center;gap:9px;margin:14px auto 0;flex-wrap:wrap}
.apx-festive-countdown span{
  min-width:65px;padding:8px 11px;border:1px solid rgba(255,230,160,.55);
  border-radius:12px;background:rgba(0,0,0,.2);color:#fff;font-size:11px;
  text-transform:uppercase;letter-spacing:.8px
}
.apx-festive-countdown b{display:block;font-size:22px;color:#ffe5a1;line-height:1.25}
@keyframes apx-festive-glimmer{0%,100%{opacity:.45;transform:translateY(0)}50%{opacity:1;transform:translateY(3px)}}
.apx-app[data-festival="new-year"] .apx-clean-nav{
  background:rgba(7,20,38,.97);border-bottom:1px solid rgba(225,190,120,.55)
}
.apx-app[data-festival="new-year"] .apx-clean-links button{
  color:#fff;background:rgba(255,255,255,.09);border-color:rgba(255,255,255,.25)
}
.apx-app[data-festival="new-year"] .apx-logo{
  background:linear-gradient(90deg,#fff1bf,#fff,#e8c66e);
  -webkit-background-clip:text;background-clip:text;color:transparent
}
.apx-app[data-festival="new-year"] .apx-home-hero{
  background:linear-gradient(125deg,#eaf2ff 0%,#f8f5ed 52%,#e8eefb 100%);
  border:1px solid #d6b979
}
.apx-app[data-festival="new-year"] .apx-footer{
  background:linear-gradient(110deg,#071426,#142c4c);color:#fff;
  border-top:3px solid #d9b45b
}
.apx-app[data-festival="new-year"] .apx-footer p,
.apx-app[data-festival="new-year"] .apx-footer strong{color:#fff}
@media(max-width:600px){
  .apx-festive-banner{padding:19px 12px}
  .apx-festive-icons{font-size:21px;letter-spacing:7px}
  .apx-festive-countdown span{min-width:58px;padding:7px}
  .apx-festive-countdown b{font-size:19px}
}

/* APX global contrast system: every component follows the active light/dark theme */
.apx-app{min-height:100vh;transition:background-color .2s ease,color .2s ease}
.apx-app[data-theme="light"]{color:#17212b;background:#f7f9fc;color-scheme:light}
.apx-app[data-theme="light"] .apx-main{background:#f7f9fc;color:#17212b}
.apx-app[data-theme="light"] .apx-card,
.apx-app[data-theme="light"] .apx-home-service,
.apx-app[data-theme="light"] .apx-home-intro,
.apx-app[data-theme="light"] .apx-home-about,
.apx-app[data-theme="light"] .apx-home-contact,
.apx-app[data-theme="light"] details.apx-card{background:#fff;color:#17212b;border-color:#e1e7ef}
.apx-app[data-theme="light"] h1,
.apx-app[data-theme="light"] h2,
.apx-app[data-theme="light"] h3,
.apx-app[data-theme="light"] h4,
.apx-app[data-theme="light"] strong,
.apx-app[data-theme="light"] label,
.apx-app[data-theme="light"] td,
.apx-app[data-theme="light"] th{color:#17212b}
.apx-app[data-theme="light"] p,
.apx-app[data-theme="light"] li,
.apx-app[data-theme="light"] .apx-home-about,
.apx-app[data-theme="light"] .apx-home-service p{color:#344256}
.apx-app[data-theme="light"] .apx-muted{color:#5d6878!important}
.apx-app[data-theme="light"] .apx-nav{background:rgba(255,255,255,.97);color:#17212b;border-color:#e1e7ef}
.apx-app[data-theme="light"] .apx-nav button,
.apx-app[data-theme="light"] .apx-btn2{background:#eef2f7;color:#243247;border-color:#d7dee8}
.apx-app[data-theme="light"] .apx-input,
.apx-app[data-theme="light"] input,
.apx-app[data-theme="light"] select,
.apx-app[data-theme="light"] textarea{background:#fff;color:#17212b;border-color:#cbd5e1;color-scheme:light}
.apx-app[data-theme="light"] .apx-label{color:#27364a}
.apx-app[data-theme="light"] .apx-table th{background:#edf1f6;color:#26364b}
.apx-app[data-theme="light"] .apx-table td{color:#26364b;border-color:#e1e7ef}
.apx-app[data-theme="light"] .apx-footer{color:#fff}
.apx-app[data-theme="light"] .apx-footer p,
.apx-app[data-theme="light"] .apx-footer strong{color:#fff}
.apx-app[data-theme="dark"]{color:#e8eef7;background:#0b1220;color-scheme:dark}
.apx-app[data-theme="dark"] .apx-main{background:#0b1220;color:#e8eef7}
.apx-app[data-theme="dark"] .apx-card,
.apx-app[data-theme="dark"] .apx-home-service,
.apx-app[data-theme="dark"] .apx-home-intro,
.apx-app[data-theme="dark"] .apx-home-about,
.apx-app[data-theme="dark"] .apx-home-contact,
.apx-app[data-theme="dark"] details.apx-card{background:#141f30;color:#e8eef7;border-color:#304158}
.apx-app[data-theme="dark"] h1,
.apx-app[data-theme="dark"] h2,
.apx-app[data-theme="dark"] h3,
.apx-app[data-theme="dark"] h4,
.apx-app[data-theme="dark"] strong,
.apx-app[data-theme="dark"] label,
.apx-app[data-theme="dark"] td,
.apx-app[data-theme="dark"] th{color:#f1f5fb}
.apx-app[data-theme="dark"] p,
.apx-app[data-theme="dark"] li,
.apx-app[data-theme="dark"] .apx-home-about,
.apx-app[data-theme="dark"] .apx-home-service p{color:#d0dbea}
.apx-app[data-theme="dark"] .apx-muted{color:#aebdd0!important}
.apx-app[data-theme="dark"] .apx-nav{background:rgba(11,18,32,.97);color:#f1f5fb;border-color:#304158}
.apx-app[data-theme="dark"] .apx-nav button,
.apx-app[data-theme="dark"] .apx-btn2{background:#243247;color:#f1f5fb;border-color:#40536c}
.apx-app[data-theme="dark"] .apx-input,
.apx-app[data-theme="dark"] input,
.apx-app[data-theme="dark"] select,
.apx-app[data-theme="dark"] textarea{background:#0c1728;color:#f1f5fb;border-color:#40536c;color-scheme:dark}
.apx-app[data-theme="dark"] .apx-label{color:#e3ebf5}
.apx-app[data-theme="dark"] .apx-table th{background:#243247;color:#f1f5fb}
.apx-app[data-theme="dark"] .apx-table td{color:#e0e8f2;border-color:#304158}
.apx-app[data-theme="dark"] .apx-notice{background:#123d2c;color:#c8f5d8}
.apx-app[data-theme="dark"] .apx-error{background:#4b2025;color:#ffd9dc}
.apx-app[data-theme="dark"] .apx-footer{background:linear-gradient(110deg,#071c18,#25121b);color:#fff;border-color:#6c5630}
.apx-app[data-theme="dark"] .apx-footer p,
.apx-app[data-theme="dark"] .apx-footer strong{color:#fff}
.apx-app[data-theme="dark"] .apx-home-hero{background:linear-gradient(125deg,#172c42,#352832 55%,#17382f);color:#f1f5fb;border-color:#40536c}
.apx-app[data-theme="dark"] .apx-home-hero h1,
.apx-app[data-theme="dark"] .apx-home-hero p{color:#f1f5fb}
.apx-app[data-theme="dark"] .apx-home-hero .apx-hero-tag,
.apx-app[data-theme="dark"] .apx-home-eyebrow{color:#9ec5ff}
.apx-app[data-theme="dark"] .apx-price{color:#72d69a}
.apx-app[data-theme="dark"] a{color:#8abaff}
.apx-app[data-theme="dark"] .apx-btn{background:#2868bd;color:#fff}
.apx-app[data-theme="light"] .apx-btn{background:#1767c2;color:#fff}
/* Festival-specific colours retain their identity while text contrast stays readable */
.apx-app[data-theme="dark"][data-festival="christmas"] .apx-card{background:linear-gradient(145deg,#164779,#0b2b50)!important;color:#f8ead8!important}
.apx-app[data-theme="dark"][data-festival="christmas"] .apx-card p,
.apx-app[data-theme="dark"][data-festival="christmas"] .apx-muted{color:#e2d7c6!important}
.apx-app[data-theme="light"][data-festival="christmas"] .apx-card{background:linear-gradient(145deg,#fffaf1,#f0e5d3)!important;color:#173b34!important}
.apx-app[data-theme="light"][data-festival="christmas"] .apx-card p,
.apx-app[data-theme="light"][data-festival="christmas"] .apx-muted{color:#52675e!important}
.apx-app[data-theme="light"] .apx-home-hero h1,
.apx-app[data-theme="light"] .apx-home-hero p{color:#17212b}
.apx-app button:focus-visible,.apx-app a:focus-visible,.apx-app input:focus-visible,.apx-app select:focus-visible,.apx-app textarea:focus-visible{outline:3px solid #f4b942;outline-offset:2px}

/* APX Christmas: snow-white and ice-blue palette only — no green */
.apx-app[data-festival="christmas"]{
  --fest-primary:#17466d;--fest-secondary:#397eae;--fest-accent:#b9d9ef;
  --fest-bg:#edf6fc;--fest-ink:#17344c;--fest-card:#ffffff;
  background:#edf6fc!important;color:#17344c!important
}
.apx-app[data-festival="christmas"] .apx-nav,
.apx-app[data-festival="christmas"] .apx-clean-nav{
  background:rgba(247,252,255,.97)!important;border-bottom:1px solid #b9d9ef!important
}
.apx-app[data-festival="christmas"] .apx-nav button,
.apx-app[data-festival="christmas"] .apx-clean-links button{
  color:#17466d!important;background:#fff!important;border:1px solid #c8deed!important
}
.apx-app[data-festival="christmas"] .apx-logo{
  background:linear-gradient(90deg,#17466d,#4d94c5,#9bbfd8);
  -webkit-background-clip:text;background-clip:text;color:transparent
}
.apx-app[data-festival="christmas"] .apx-main{background:#edf6fc!important;color:#17344c!important}
.apx-app[data-festival="christmas"] .apx-section h2,
.apx-app[data-festival="christmas"] .apx-home-intro h2,
.apx-app[data-festival="christmas"] .apx-home-section-heading h2,
.apx-app[data-festival="christmas"] .apx-home-about h2,
.apx-app[data-festival="christmas"] .apx-home-contact h2{color:#173f5c!important}
.apx-app[data-festival="christmas"] .apx-card,
.apx-app[data-festival="christmas"] .apx-home-service{
  background:linear-gradient(145deg,#fff,#f1f8fd)!important;color:#17344c!important;
  border:1px solid #c8deed!important;box-shadow:0 10px 28px rgba(36,91,128,.09)!important
}
.apx-app[data-festival="christmas"] .apx-card p,
.apx-app[data-festival="christmas"] .apx-card .apx-muted,
.apx-app[data-festival="christmas"] .apx-muted,
.apx-app[data-festival="christmas"] .apx-home-intro>p:last-child,
.apx-app[data-festival="christmas"] .apx-home-service p{color:#526d82!important}
.apx-app[data-festival="christmas"] .apx-home-hero{
  background:linear-gradient(135deg,#fff 0%,#edf7fd 58%,#dceefa 100%)!important;
  border:1px solid #c5deef!important
}
.apx-app[data-festival="christmas"] .apx-home-hero h1,
.apx-app[data-festival="christmas"] .apx-home-hero .apx-hero-tag,
.apx-app[data-festival="christmas"] .apx-home-eyebrow{color:#245b80!important}
.apx-app[data-festival="christmas"] .apx-home-hero-copy>p:not(.apx-hero-tag){color:#526d82!important}
.apx-app[data-festival="christmas"] .apx-home-monogram{
  background:linear-gradient(145deg,#397eae,#173f68)!important;
  box-shadow:0 24px 65px rgba(32,91,132,.2)!important
}
.apx-app[data-festival="christmas"] .apx-home-orbit{border-color:rgba(57,126,174,.22)!important}
.apx-app[data-festival="christmas"] .apx-home-dot-two{background:#8ab9d8!important}
.apx-app[data-festival="christmas"] .apx-btn,
.apx-app[data-festival="christmas"] .apx-home-hero .apx-btn{
  background:#286b9d!important;color:#fff!important;border:1px solid #286b9d!important
}
.apx-app[data-festival="christmas"] .apx-btn2,
.apx-app[data-festival="christmas"] .apx-home-hero .apx-btn2{
  background:#fff!important;color:#245b80!important;border:1px solid #b9d5e8!important
}
.apx-app[data-festival="christmas"] .apx-festive-banner{
  background:linear-gradient(110deg,#fafdff 0%,#dceefa 48%,#f8fcff 100%)!important;
  color:#173f5c!important;border-bottom:2px solid #b9d9ef!important
}
.apx-app[data-festival="christmas"] .apx-festive-banner h2,
.apx-app[data-festival="christmas"] .apx-festive-banner p{color:#173f5c!important}
.apx-app[data-festival="christmas"] .apx-festive-banner:before{color:rgba(67,132,177,.24)!important}
.apx-app[data-festival="christmas"] .apx-festive-countdown span{
  background:rgba(255,255,255,.8)!important;color:#245b80!important;border-color:#b9d9ef!important
}
.apx-app[data-festival="christmas"] .apx-festive-countdown b{color:#17466d!important}
.apx-app[data-festival="christmas"] .apx-hero{
  min-height:0!important;padding:44px 30px 0!important;display:flex;flex-direction:column;align-items:center;
  background-color:#eaf5fc!important;
  background-image:radial-gradient(circle at 12% 18%,rgba(255,255,255,.98) 0 2px,transparent 3px),
    radial-gradient(circle at 82% 26%,rgba(255,255,255,.9) 0 2px,transparent 3px),
    linear-gradient(145deg,#173f68 0%,#286b9d 52%,#dceefa 100%)!important;
  background-size:90px 90px,130px 130px,cover!important;background-position:0 0,35px 45px,center!important;
  border:1px solid #b9d9ef!important;overflow:hidden
}
.apx-app[data-festival="christmas"] .apx-hero h1{color:#fff!important;text-shadow:0 2px 12px rgba(10,40,68,.55)!important}
.apx-app[data-festival="christmas"] .apx-hero p{color:#f4faff!important;text-shadow:0 1px 8px rgba(10,40,68,.6)!important}
.apx-app[data-festival="christmas"] .apx-hero-tag{color:#dff2ff!important}
.apx-app[data-festival="christmas"] .apx-weather{display:none!important}
.apx-app[data-festival="christmas"] .apx-footer{
  background:linear-gradient(110deg,#173f68,#285f88)!important;color:#fff!important;border-top:2px solid #b9d9ef!important
}
.apx-app[data-festival="christmas"] .apx-footer p,
.apx-app[data-festival="christmas"] .apx-footer strong{color:#fff!important}
.apx-app[data-festival="christmas"] .apx-christmas-snow{opacity:.72}
.apx-app[data-festival="christmas"] .apx-christmas-snow:before,
.apx-app[data-festival="christmas"] .apx-christmas-snow:after{color:rgba(255,255,255,.82)!important}
.apx-app[data-festival="christmas"][data-theme="light"] .apx-main{background:#edf6fc!important;color:#17344c!important}
.apx-app[data-festival="christmas"][data-theme="light"] .apx-card{background:linear-gradient(145deg,#fff,#f1f8fd)!important;color:#17344c!important}
.apx-app[data-festival="christmas"][data-theme="light"] .apx-card p,
.apx-app[data-festival="christmas"][data-theme="light"] .apx-muted{color:#526d82!important}
.apx-app[data-festival="christmas"][data-theme="dark"] .apx-main{background:#10283d!important;color:#edf7ff!important}
.apx-app[data-festival="christmas"][data-theme="dark"] .apx-card{background:linear-gradient(145deg,#183c59,#102b43)!important;color:#f0f8ff!important}
.apx-app[data-festival="christmas"][data-theme="dark"] .apx-card p,
.apx-app[data-festival="christmas"][data-theme="dark"] .apx-muted{color:#c3d9e9!important}
.apx-app[data-festival="christmas"][data-theme="dark"] .apx-nav{background:rgba(15,39,60,.98)!important}
.apx-app[data-festival="christmas"][data-theme="dark"] .apx-nav button{background:#eaf5fc!important;color:#17466d!important}
.apx-app[data-festival="christmas"] .apx-christmas-snow{
  pointer-events:none;position:fixed;inset:0;z-index:30;overflow:hidden
}
.apx-app[data-festival="christmas"] .apx-christmas-snow:before,
.apx-app[data-festival="christmas"] .apx-christmas-snow:after{
  content:"❄     ❅       ·      ❄        ❅      ·       ❄";
  position:absolute;top:-35px;left:0;width:100%;white-space:nowrap;
  color:rgba(255,255,255,.82);font-size:18px;letter-spacing:clamp(10px,3vw,28px);
  text-shadow:0 1px 5px rgba(62,125,170,.25);animation:apx-christmas-fall 19s linear infinite
}
.apx-app[data-festival="christmas"] .apx-christmas-snow:after{
  left:32%;font-size:13px;animation-duration:27s;animation-delay:-11s;opacity:.7
}
@media(prefers-reduced-motion:reduce){
  .apx-app[data-festival="christmas"] .apx-christmas-snow:before,
  .apx-app[data-festival="christmas"] .apx-christmas-snow:after{animation:none!important}
}
@media(max-width:650px){
  .apx-app[data-festival="christmas"] .apx-hero{padding:34px 17px 0!important}
  .apx-app[data-festival="christmas"] .apx-hero h1{font-size:31px!important}
}


/* APX premium corporate refresh — monochrome, electric blue, high contrast */
.apx-app{
  --apx-ink:#101820;--apx-muted:#586575;--apx-blue:#1769e0;
  --apx-blue-dark:#0e4fb5;--apx-line:#dce2e9;--apx-paper:#f5f7fa;
  background:var(--apx-paper)!important;color:var(--apx-ink)!important;
}
.apx-app .apx-main{max-width:1320px;background:var(--apx-paper)!important;color:var(--apx-ink)!important}
.apx-app .apx-clean-nav{
  background:rgba(255,255,255,.96)!important;color:var(--apx-ink)!important;
  border-bottom:1px solid var(--apx-line)!important;box-shadow:0 5px 24px rgba(16,24,32,.055)!important;
  padding:16px clamp(18px,5vw,78px)!important
}
.apx-app .apx-clean-brand .apx-logo{
  color:#101820!important;-webkit-text-fill-color:#101820!important;
  background:none!important;font-weight:900!important;letter-spacing:-1px!important
}
.apx-app .apx-clean-links button{
  color:#253142!important;background:transparent!important;border:1px solid transparent!important;
  border-radius:5px!important;font-weight:650!important;transition:background .22s ease,color .22s ease,transform .22s ease!important
}
.apx-app .apx-clean-links button:hover{background:#edf3fc!important;color:var(--apx-blue)!important;transform:translateY(-2px)}
.apx-app .apx-clean-links .apx-portal-link{
  background:#101820!important;color:#fff!important;border:1px solid #101820!important;border-radius:5px!important
}
.apx-app .apx-clean-links .apx-portal-link:hover{background:var(--apx-blue)!important;border-color:var(--apx-blue)!important}
.apx-app .apx-home-hero{
  position:relative;isolation:isolate;max-width:none;margin:0;padding:clamp(38px,7vw,100px) clamp(24px,7vw,100px);
  min-height:530px;border-radius:0!important;border:0!important;
  background:radial-gradient(circle at 82% 42%,rgba(39,112,226,.28),transparent 28%),linear-gradient(115deg,#0a1018 0%,#111d2b 58%,#142c48 100%)!important;
  color:#fff!important;overflow:hidden
}
.apx-app .apx-home-hero:after{
  content:"";position:absolute;z-index:-1;width:460px;height:460px;right:-130px;top:-170px;
  border:1px solid rgba(164,199,255,.18);border-radius:50%;
  box-shadow:0 0 0 48px rgba(164,199,255,.035),0 0 0 100px rgba(164,199,255,.025);
  animation:apx-corporate-orbit 22s linear infinite
}
.apx-app .apx-home-hero-copy{max-width:720px}
.apx-app .apx-home-hero .apx-hero-tag,.apx-app .apx-home-eyebrow{
  color:#78aefc!important;font-size:12px;font-weight:800;letter-spacing:2px
}
.apx-app .apx-home-hero h1{
  color:#fff!important;font-size:clamp(42px,6.2vw,78px)!important;line-height:1.02!important;
  letter-spacing:-3.6px!important;font-weight:800!important;max-width:760px
}
.apx-app .apx-home-hero-copy>p:not(.apx-hero-tag){color:#d1dbe8!important;font-size:17px;line-height:1.85;max-width:600px}
.apx-app .apx-home-hero .apx-btn{
  background:#fff!important;color:#101820!important;border:1px solid #fff!important;
  border-radius:5px!important;padding:14px 22px!important;font-weight:750
}
.apx-app .apx-home-hero .apx-btn:hover{background:#dceaff!important;border-color:#dceaff!important}
.apx-app .apx-home-hero .apx-btn2{
  background:transparent!important;color:#fff!important;border:1px solid rgba(255,255,255,.55)!important;
  border-radius:5px!important;padding:14px 22px!important
}
.apx-app .apx-home-hero .apx-btn2:hover{background:rgba(255,255,255,.12)!important}
.apx-app .apx-home-hero-art{min-height:320px}
.apx-app .apx-home-monogram{
  background:linear-gradient(145deg,#f7fbff,#a9c9f7)!important;color:#101820!important;
  border:1px solid rgba(255,255,255,.65);box-shadow:0 28px 80px rgba(0,0,0,.35)!important;
  animation:apx-monogram-float 6s ease-in-out infinite
}
.apx-app .apx-home-orbit{border-color:rgba(148,190,255,.38)!important}
.apx-app .apx-home-dot{background:#78aefc!important;box-shadow:0 0 22px rgba(120,174,252,.7)}
.apx-app .apx-home-intro{max-width:900px;margin:90px auto 76px;padding:0 22px;text-align:center}
.apx-app .apx-home-intro h2,.apx-app .apx-home-section-heading h2,
.apx-app .apx-home-about h2,.apx-app .apx-home-contact h2{
  color:#101820!important;font-size:clamp(30px,4vw,46px)!important;line-height:1.12;letter-spacing:-1.6px;font-weight:800
}
.apx-app .apx-home-intro>p:last-child,.apx-app .apx-home-service p,
.apx-app .apx-home-about p,.apx-app .apx-home-about li,.apx-app .apx-home-contact p{
  color:#586575!important;line-height:1.8
}
.apx-app .apx-home-services{padding:70px clamp(18px,5vw,70px);background:#fff;border-top:1px solid #e7ebf0;border-bottom:1px solid #e7ebf0}
.apx-app .apx-home-section-heading{max-width:1320px;margin:0 auto 28px}
.apx-app .apx-home-service-grid{max-width:1320px;margin:auto;gap:16px}
.apx-app .apx-home-service{
  min-height:260px;background:#f7f9fc!important;color:#101820!important;
  border:1px solid #e1e6ed!important;border-radius:8px!important;padding:27px!important;
  box-shadow:none!important;transition:transform .28s ease,box-shadow .28s ease,border-color .28s ease!important
}
.apx-app .apx-home-service:hover{
  transform:translateY(-7px)!important;border-color:#9bbdf0!important;
  box-shadow:0 18px 38px rgba(19,52,94,.10)!important
}
.apx-app .apx-home-service-number{color:var(--apx-blue)!important;font-weight:800;letter-spacing:1px}
.apx-app .apx-home-service h3{color:#101820!important;font-size:22px;letter-spacing:-.5px}
.apx-app .apx-home-service button{
  color:var(--apx-blue)!important;background:transparent!important;border:0!important;
  padding:10px 0!important;font-weight:800;transition:gap .2s ease,transform .2s ease
}
.apx-app .apx-home-service button:hover{transform:translateX(5px)}
.apx-app .apx-home-about{
  margin:70px auto;padding:clamp(30px,5vw,64px);max-width:1180px;
  background:#eaf0f7!important;border:1px solid #d9e2ee;border-radius:8px!important;
  grid-template-columns:1fr 1fr;gap:50px
}
.apx-app .apx-home-about h2{color:#101820!important}
.apx-app .apx-home-about li::marker{color:var(--apx-blue)}
.apx-app .apx-home-contact{
  margin:70px auto 45px;padding:clamp(28px,5vw,60px);max-width:1180px;
  background:#101820!important;color:#fff!important;border-radius:8px!important;
  border:1px solid #101820
}
.apx-app .apx-home-contact h2,.apx-app .apx-home-contact p{color:#fff!important}
.apx-app .apx-home-contact .apx-home-eyebrow{color:#8bb8ff!important}
.apx-app .apx-home-contact .apx-btn{
  background:#fff!important;color:#101820!important;border:1px solid #fff!important;border-radius:5px!important
}
.apx-app .apx-footer{
  background:#080d14!important;color:#e8eef6!important;border-top:1px solid #26364b!important;
  padding:42px 18px!important
}
.apx-app .apx-footer p,.apx-app .apx-footer strong{color:#e8eef6!important}
.apx-app .apx-footer-works,.apx-app .apx-footer-jobs{color:#fff!important;-webkit-text-fill-color:#fff!important}
.apx-app .apx-footer-divider{color:#6f91bb!important}
.apx-app .apx-card{
  background:#fff!important;color:#101820!important;border:1px solid #e0e6ee!important;
  border-top:1px solid #e0e6ee!important;border-radius:8px!important;
  box-shadow:0 5px 20px rgba(16,24,32,.045)!important;
  transition:transform .24s ease,box-shadow .24s ease,border-color .24s ease!important
}
.apx-app .apx-card:hover{transform:translateY(-3px);box-shadow:0 14px 32px rgba(16,24,32,.09)!important;border-color:#b7c9e2!important}
.apx-app .apx-card h1,.apx-app .apx-card h2,.apx-app .apx-card h3,
.apx-app .apx-section h1,.apx-app .apx-section h2{color:#101820!important}
.apx-app .apx-card p,.apx-app .apx-muted{color:#586575!important}
.apx-app .apx-btn,.apx-app .apx-section .apx-btn{
  background:#1769e0!important;color:#fff!important;border:1px solid #1769e0!important;border-radius:5px!important
}
.apx-app .apx-btn:hover{background:#0e4fb5!important;border-color:#0e4fb5!important}
.apx-app .apx-btn2{background:#edf2f8!important;color:#1b2b40!important;border:1px solid #d5deea!important;border-radius:5px!important}
.apx-app .apx-btn2:hover{background:#dce8f7!important}
.apx-app .apx-price{color:#101820!important}
.apx-app .apx-pill{background:#e8f0ff!important;color:#1456b8!important;border:1px solid #cbdcf9!important}
.apx-app .apx-input,.apx-app input,.apx-app select,.apx-app textarea{
  background:#fff!important;color:#172536!important;border:1px solid #cbd5e1!important;border-radius:6px!important
}
.apx-app .apx-label{color:#26364a!important}
.apx-app .apx-input:focus,.apx-app input:focus,.apx-app select:focus,.apx-app textarea:focus{
  border-color:#1769e0!important;box-shadow:0 0 0 3px rgba(23,105,224,.14)!important
}
.apx-app .apx-table th{background:#edf2f8!important;color:#1b2b40!important}
.apx-app .apx-table td{color:#26364a!important;border-color:#e3e8ef!important}
.apx-app .apx-page-intro{background:linear-gradient(120deg,#101820,#1b2e45)!important;border-radius:8px!important;padding:clamp(30px,5vw,58px)!important}
.apx-app .apx-page-intro h1,.apx-app .apx-page-intro p{color:#fff!important}
.apx-app .apx-page-intro .apx-home-eyebrow{color:#8bb8ff!important}
.apx-app .apx-festive-banner{
  background:linear-gradient(100deg,#edf4fc,#fff)!important;color:#172536!important;
  border-bottom:1px solid #d9e2ee!important
}
.apx-app .apx-festive-banner h2,.apx-app .apx-festive-banner p{color:#172536!important}
.apx-app .apx-festive-countdown span{background:#fff!important;color:#172536!important;border-color:#cbd8e8!important}
.apx-app .apx-festive-countdown b{color:#1769e0!important}
.apx-app[data-festival="christmas"] .apx-christmas-snow{opacity:.38!important}
.apx-app[data-festival="christmas"] .apx-christmas-snow:before,
.apx-app[data-festival="christmas"] .apx-christmas-snow:after{color:rgba(100,145,195,.55)!important}
.apx-app[data-theme="dark"] .apx-home-intro h2,
.apx-app[data-theme="dark"] .apx-home-section-heading h2,
.apx-app[data-theme="dark"] .apx-home-about h2{color:#f1f5fb!important}
.apx-app[data-theme="dark"] .apx-home-intro>p:last-child,
.apx-app[data-theme="dark"] .apx-home-service p,
.apx-app[data-theme="dark"] .apx-home-about p,
.apx-app[data-theme="dark"] .apx-home-about li{color:#d0dbea!important}
.apx-app[data-theme="dark"] .apx-home-services{background:#0e1724!important;border-color:#26364b!important}
.apx-app[data-theme="dark"] .apx-home-service{background:#141f30!important;color:#f1f5fb!important;border-color:#304158!important}
.apx-app[data-theme="dark"] .apx-home-service h3{color:#f1f5fb!important}
.apx-app[data-theme="dark"] .apx-home-about{background:#172638!important;border-color:#304158!important}
.apx-app[data-theme="dark"] .apx-home-contact{background:#050a10!important}
.apx-app[data-theme="dark"] .apx-card{background:#141f30!important;color:#f1f5fb!important;border-color:#304158!important}
.apx-app[data-theme="dark"] .apx-card h1,.apx-app[data-theme="dark"] .apx-card h2,
.apx-app[data-theme="dark"] .apx-card h3,.apx-app[data-theme="dark"] .apx-section h1,
.apx-app[data-theme="dark"] .apx-section h2{color:#f1f5fb!important}
.apx-app[data-theme="dark"] .apx-card p,.apx-app[data-theme="dark"] .apx-muted{color:#c0ccdb!important}
.apx-app[data-theme="dark"] .apx-clean-nav{background:rgba(10,16,25,.97)!important;border-color:#26364b!important}
.apx-app[data-theme="dark"] .apx-clean-brand .apx-brand-mark{filter:none}
.apx-app[data-theme="dark"] .apx-clean-links button{color:#e7eef8!important}
.apx-app[data-theme="dark"] .apx-clean-links button:hover{background:#1a2a40!important;color:#9fc4ff!important}
.apx-app[data-theme="dark"] .apx-page-intro{background:linear-gradient(120deg,#050a10,#172b43)!important}
.apx-app[data-theme="dark"] .apx-footer{background:#05090f!important}
@keyframes apx-monogram-float{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-12px) rotate(1deg)}}
@keyframes apx-corporate-orbit{to{transform:rotate(360deg)}}
@keyframes apx-enter-up{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}
.apx-app .apx-home-hero-copy{animation:apx-enter-up .8s cubic-bezier(.2,.7,.2,1) both}
.apx-app .apx-home-hero-art{animation:apx-enter-up 1s .15s cubic-bezier(.2,.7,.2,1) both}
.apx-app .apx-home-intro{animation:apx-enter-up .8s .12s both}
.apx-app .apx-home-service{animation:apx-enter-up .7s both}
.apx-app .apx-home-service:nth-child(2){animation-delay:.08s}
.apx-app .apx-home-service:nth-child(3){animation-delay:.16s}
.apx-app .apx-home-service:nth-child(4){animation-delay:.24s}
@supports (animation-timeline:view()){
  .apx-app .apx-home-about,.apx-app .apx-home-contact{
    animation:apx-enter-up linear both;animation-timeline:view();animation-range:entry 0% entry 35%
  }
}
@media(max-width:900px){
  .apx-app .apx-home-hero{min-height:460px}
  .apx-app .apx-home-about{gap:22px}
}
@media(max-width:650px){
  .apx-app .apx-home-hero{margin:0;padding:42px 22px;min-height:0;grid-template-columns:1fr}
  .apx-app .apx-home-hero h1{font-size:42px!important;letter-spacing:-2px!important}
  .apx-app .apx-home-hero-art{min-height:220px}
  .apx-app .apx-home-intro{margin:56px auto 48px}
  .apx-app .apx-home-services{padding:48px 14px}
  .apx-app .apx-home-about{margin:42px 13px;padding:27px 22px;grid-template-columns:1fr}
  .apx-app .apx-home-contact{margin:42px 13px 28px;flex-direction:column;align-items:flex-start}
  .apx-app .apx-clean-links{gap:2px}
  .apx-app .apx-clean-links button{padding:8px 9px;font-size:12px}
}
@media(prefers-reduced-motion:reduce){
  .apx-app *, .apx-app *:before,.apx-app *:after{animation-duration:.01ms!important;animation-iteration-count:1!important;scroll-behavior:auto!important;transition-duration:.01ms!important}
}


/* APX editorial corporate experience — visual-only refresh; preserve all copy and workflows */
.apx-app{
  --apx-ink:#111820;--apx-muted:#566273;--apx-blue:#1769e0;--apx-blue-deep:#0d2b52;
  --apx-line:#dce3ec;--apx-paper:#f4f6f9;--apx-white:#fff;
  background:#f4f6f9!important;color:var(--apx-ink)!important;
  font-family:"Inter","Helvetica Neue",Arial,sans-serif!important;
}
.apx-app .apx-clean-nav{
  position:sticky;top:0;z-index:50;min-height:78px;padding:13px clamp(18px,5vw,82px)!important;
  display:flex;gap:24px;align-items:center;justify-content:space-between;
  background:rgba(255,255,255,.94)!important;border:0!important;border-bottom:1px solid #dfe5ed!important;
  box-shadow:0 5px 28px rgba(12,27,46,.06)!important;backdrop-filter:blur(18px);
}
.apx-app .apx-clean-brand{gap:13px!important}
.apx-app .apx-clean-brand .apx-brand-mark{width:46px;height:46px;border-radius:0!important;border:0!important;outline:0!important;background:transparent!important;box-shadow:none!important}
.apx-app .apx-clean-brand .apx-logo{
  color:#101820!important;-webkit-text-fill-color:#101820!important;background:none!important;
  font-size:23px!important;font-weight:850!important;letter-spacing:-1.1px!important
}
.apx-app .apx-clean-links{gap:4px!important}
.apx-app .apx-clean-links button{
  position:relative;margin:0!important;padding:12px 13px!important;border:0!important;border-radius:2px!important;
  background:transparent!important;color:#263447!important;font-size:13px!important;font-weight:650!important;
  letter-spacing:.1px;transition:color .22s ease,background .22s ease!important
}
.apx-app .apx-clean-links button:after{
  content:"";position:absolute;left:13px;right:13px;bottom:5px;height:2px;background:#1769e0;
  transform:scaleX(0);transform-origin:left;transition:transform .25s ease
}
.apx-app .apx-clean-links button:hover{background:#eef3fa!important;color:#0d4da8!important}
.apx-app .apx-clean-links button:hover:after{transform:scaleX(1)}
.apx-app .apx-clean-links .apx-portal-link{background:#101820!important;color:#fff!important;padding-inline:19px!important}
.apx-app .apx-clean-links .apx-portal-link:after{display:none}
.apx-app .apx-main{max-width:none!important;padding:0!important;background:#f4f6f9!important}
.apx-app .apx-home-hero{
  position:relative;isolation:isolate;max-width:none!important;min-height:570px!important;
  margin:0!important;padding:clamp(52px,8vw,116px) clamp(24px,9vw,145px)!important;
  grid-template-columns:minmax(0,1.08fr) minmax(300px,.92fr)!important;gap:4vw!important;
  border-radius:0!important;overflow:hidden;background:#0d1b2b!important;color:#fff!important;
}
.apx-app .apx-home-hero:before{
  content:"";position:absolute;inset:0;z-index:-2;
  background:radial-gradient(ellipse at 78% 28%,rgba(35,110,210,.38),transparent 34%),
    linear-gradient(110deg,#0b1725 0%,#112b49 58%,#0b1b30 100%);
}
.apx-app .apx-home-hero:after{
  content:"";position:absolute;z-index:-1;right:-10vw;top:-25vw;width:58vw;height:58vw;
  border:1px solid rgba(184,211,244,.18);border-radius:50%;
  box-shadow:0 0 0 48px rgba(184,211,244,.035),0 0 0 96px rgba(184,211,244,.025);
  animation:apx-editorial-orbit 34s linear infinite
}
.apx-app .apx-home-hero-copy{max-width:760px}
.apx-app .apx-home-hero .apx-hero-tag,.apx-app .apx-home-eyebrow{
  color:#8dbaff!important;font-size:11px!important;font-weight:800!important;letter-spacing:2.2px!important
}
.apx-app .apx-home-hero h1{
  max-width:760px;color:#fff!important;font-size:clamp(46px,6.6vw,88px)!important;
  line-height:.99!important;letter-spacing:-4.6px!important;font-weight:760!important;margin:18px 0 26px!important
}
.apx-app .apx-home-hero-copy>p:not(.apx-hero-tag){
  max-width:630px;color:#d6e0ec!important;font-size:clamp(16px,1.4vw,19px)!important;line-height:1.8!important
}
.apx-app .apx-home-hero .apx-hero-actions{gap:12px!important;margin-top:32px!important}
.apx-app .apx-home-hero .apx-btn{
  padding:15px 23px!important;border:1px solid #fff!important;border-radius:2px!important;
  background:#fff!important;color:#101820!important;font-weight:750!important
}
.apx-app .apx-home-hero .apx-btn2{
  padding:15px 23px!important;border:1px solid rgba(255,255,255,.55)!important;border-radius:2px!important;
  background:transparent!important;color:#fff!important
}
.apx-app .apx-home-hero .apx-btn:hover{background:#dceaff!important;border-color:#dceaff!important}
.apx-app .apx-home-hero .apx-btn2:hover{background:rgba(255,255,255,.12)!important}
.apx-app .apx-home-hero-art{min-height:370px!important}
.apx-app .apx-home-monogram{
  width:clamp(180px,19vw,270px)!important;height:clamp(180px,19vw,270px)!important;
  border-radius:3px!important;transform:rotate(-6deg)!important;
  background:linear-gradient(145deg,#1e6fd1,#0c2e58)!important;
  color:#fff!important;font-size:clamp(140px,15vw,220px)!important;
  box-shadow:22px 26px 0 rgba(255,255,255,.08),0 30px 90px rgba(0,0,0,.28)!important;
  animation:apx-editorial-float 7s ease-in-out infinite
}
.apx-app .apx-home-orbit{border-color:rgba(183,211,245,.28)!important}
.apx-app .apx-home-dot{background:#9fc7ff!important;box-shadow:0 0 22px rgba(159,199,255,.7)}
.apx-app .apx-home-intro{
  max-width:1050px!important;margin:0 auto!important;padding:105px 28px 88px!important;text-align:left!important
}
.apx-app .apx-home-intro h2,.apx-app .apx-home-section-heading h2,
.apx-app .apx-home-about h2,.apx-app .apx-home-contact h2{
  color:#111820!important;font-size:clamp(34px,4.3vw,58px)!important;line-height:1.08!important;
  letter-spacing:-2.1px!important;font-weight:730!important
}
.apx-app .apx-home-intro>p:last-child{max-width:790px!important;margin:0!important;color:#596779!important;font-size:18px!important;line-height:1.85!important}
.apx-app .apx-home-services{
  max-width:none!important;padding:82px clamp(20px,8vw,125px) 100px!important;
  background:#fff!important;border-top:1px solid #e4e9ef;border-bottom:1px solid #e4e9ef
}
.apx-app .apx-home-section-heading{text-align:left!important;margin:0 0 36px!important}
.apx-app .apx-home-service-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:0!important;border-top:1px solid #dce3ec;border-left:1px solid #dce3ec}
.apx-app .apx-home-service{
  position:relative;min-height:270px!important;padding:34px 36px!important;
  border:0!important;border-right:1px solid #dce3ec!important;border-bottom:1px solid #dce3ec!important;
  border-radius:0!important;background:#fff!important;box-shadow:none!important;overflow:hidden
}
.apx-app .apx-home-service:after{
  content:"";position:absolute;right:-55px;bottom:-90px;width:180px;height:180px;border:1px solid #e1eaf5;
  border-radius:50%;transition:transform .45s ease,border-color .45s ease
}
.apx-app .apx-home-service:hover{transform:translateY(-4px)!important;box-shadow:0 18px 42px rgba(14,35,60,.09)!important;z-index:1}
.apx-app .apx-home-service:hover:after{transform:scale(1.45);border-color:#a9c9f3}
.apx-app .apx-home-service-number{color:#1769e0!important;font-size:12px!important;letter-spacing:2px!important;margin-bottom:35px!important}
.apx-app .apx-home-service h3{color:#111820!important;font-size:clamp(22px,2vw,28px)!important;letter-spacing:-.7px!important}
.apx-app .apx-home-service p{max-width:460px;color:#5b6878!important;font-size:15px!important;line-height:1.8!important}
.apx-app .apx-home-service button{color:#155ebd!important;font-size:14px!important}
.apx-app .apx-home-service button span{display:inline-block;transition:transform .2s ease}
.apx-app .apx-home-service button:hover span{transform:translateX(6px)}
.apx-app .apx-home-about{
  max-width:none!important;margin:0!important;padding:95px clamp(22px,9vw,145px)!important;
  border-radius:0!important;background:#eaf0f7!important;grid-template-columns:1fr 1fr!important;gap:8vw!important
}
.apx-app .apx-home-about>div:last-child p,.apx-app .apx-home-about li{color:#435164!important;font-size:16px!important;line-height:1.9!important}
.apx-app .apx-home-contact{
  max-width:none!important;margin:0!important;padding:75px clamp(22px,9vw,145px)!important;
  border-radius:0!important;background:#10243b!important
}
.apx-app .apx-home-contact h2{color:#fff!important}
.apx-app .apx-home-contact p:last-child{color:#d5e1ef!important}
.apx-app .apx-home-contact .apx-home-eyebrow{color:#9fc5fa!important}
.apx-app .apx-home-contact .apx-btn{background:#fff!important;color:#101820!important;border-radius:2px!important;padding:15px 23px!important}
.apx-app .apx-section{max-width:1240px;margin:0 auto!important;padding:58px clamp(16px,4vw,38px)!important}
.apx-app .apx-page-intro{
  margin:0 0 42px!important;padding:clamp(38px,6vw,75px)!important;text-align:left!important;
  border-radius:0!important;background:linear-gradient(115deg,#0d1b2b,#183c65)!important
}
.apx-app .apx-page-intro h1{font-size:clamp(38px,5vw,64px)!important;letter-spacing:-2.5px!important}
.apx-app .apx-page-intro p:last-child{max-width:760px;color:#d6e0ec!important;font-size:17px!important}
.apx-app .apx-card{
  border:1px solid #dfe5ed!important;border-radius:3px!important;background:#fff!important;
  box-shadow:0 4px 18px rgba(15,32,54,.045)!important;padding:25px!important
}
.apx-app .apx-card:hover{border-color:#b8cce6!important;box-shadow:0 16px 38px rgba(15,32,54,.09)!important}
.apx-app .apx-card h1,.apx-app .apx-card h2,.apx-app .apx-card h3,
.apx-app .apx-section h1,.apx-app .apx-section h2{color:#111820!important}
.apx-app .apx-card p,.apx-app .apx-muted{color:#586575!important}
.apx-app .apx-btn,.apx-app .apx-section .apx-btn{
  border-radius:2px!important;background:#1769e0!important;color:#fff!important;
  border:1px solid #1769e0!important;padding:12px 19px!important
}
.apx-app .apx-btn:hover{background:#0d4da8!important;border-color:#0d4da8!important}
.apx-app .apx-btn2{border-radius:2px!important;background:#edf2f8!important;color:#1b2b40!important;border:1px solid #d5deea!important}
.apx-app .apx-input,.apx-app input,.apx-app select,.apx-app textarea{
  border-radius:2px!important;background:#fff!important;color:#172536!important;border:1px solid #cbd5e1!important
}
.apx-app .apx-label{color:#26364a!important}
.apx-app .apx-table th{background:#eaf0f7!important;color:#1b2b40!important}
.apx-app .apx-table td{color:#26364a!important;border-color:#e3e8ef!important}
.apx-app .apx-footer{
  margin-top:0!important;padding:55px 20px!important;background:#091522!important;color:#e7eef8!important;
  border:0!important;text-align:left!important
}
.apx-app .apx-footer-brands,.apx-app .apx-footer>p{max-width:1160px;margin-left:auto!important;margin-right:auto!important;text-align:left!important}
.apx-app .apx-footer-works,.apx-app .apx-footer-jobs{color:#fff!important;-webkit-text-fill-color:#fff!important}
.apx-app .apx-footer-divider{color:#8dbaff!important}
.apx-app .apx-footer p{color:#bdc9d8!important}
.apx-app .apx-festive-banner{background:#eaf1f9!important;color:#172536!important;border-bottom:1px solid #d3dfed!important}
.apx-app .apx-festive-banner h2,.apx-app .apx-festive-banner p{color:#172536!important}
.apx-app .apx-festive-countdown span{background:#fff!important;color:#172536!important;border-color:#cbd8e8!important}
.apx-app .apx-festive-countdown b{color:#1769e0!important}
.apx-app[data-festival="christmas"] .apx-home-hero:before{background:radial-gradient(ellipse at 78% 28%,rgba(35,110,210,.38),transparent 34%),linear-gradient(110deg,#0b1725,#112b49 58%,#0b1b30)}
.apx-app[data-festival="christmas"] .apx-home-hero h1{color:#fff!important}
.apx-app[data-festival="christmas"] .apx-home-hero-copy>p:not(.apx-hero-tag){color:#d6e0ec!important}
.apx-app[data-festival="christmas"] .apx-home-services{background:#fff!important}
.apx-app[data-festival="christmas"] .apx-home-service{background:#fff!important}
.apx-app[data-festival="christmas"] .apx-home-about{background:#eaf0f7!important}
.apx-app[data-festival="christmas"] .apx-home-contact{background:#10243b!important}
.apx-app[data-festival="christmas"] .apx-footer{background:#091522!important}
.apx-app[data-theme="dark"] .apx-home-intro h2,
.apx-app[data-theme="dark"] .apx-home-section-heading h2,
.apx-app[data-theme="dark"] .apx-home-about h2{color:#f1f5fb!important}
.apx-app[data-theme="dark"] .apx-home-intro>p:last-child,
.apx-app[data-theme="dark"] .apx-home-service p,
.apx-app[data-theme="dark"] .apx-home-about p,
.apx-app[data-theme="dark"] .apx-home-about li{color:#d0dbea!important}
.apx-app[data-theme="dark"] .apx-home-services,
.apx-app[data-theme="dark"] .apx-home-service{background:#121e2e!important}
.apx-app[data-theme="dark"] .apx-home-service{border-color:#304158!important}
.apx-app[data-theme="dark"] .apx-home-service h3{color:#f1f5fb!important}
.apx-app[data-theme="dark"] .apx-home-about{background:#172638!important}
.apx-app[data-theme="dark"] .apx-home-contact{background:#050a10!important}
.apx-app[data-theme="dark"] .apx-clean-nav{background:rgba(10,16,25,.97)!important;border-color:#26364b!important}
.apx-app[data-theme="dark"] .apx-clean-brand .apx-logo{color:#fff!important;-webkit-text-fill-color:#fff!important}
.apx-app[data-theme="dark"] .apx-clean-links button{color:#e7eef8!important}
.apx-app[data-theme="dark"] .apx-card{background:#141f30!important;color:#f1f5fb!important;border-color:#304158!important}
.apx-app[data-theme="dark"] .apx-card h1,.apx-app[data-theme="dark"] .apx-card h2,
.apx-app[data-theme="dark"] .apx-card h3,.apx-app[data-theme="dark"] .apx-section h1,
.apx-app[data-theme="dark"] .apx-section h2{color:#f1f5fb!important}
.apx-app[data-theme="dark"] .apx-card p,.apx-app[data-theme="dark"] .apx-muted{color:#c0ccdb!important}
@keyframes apx-editorial-orbit{to{transform:rotate(360deg)}}
@keyframes apx-editorial-float{0%,100%{translate:0 0}50%{translate:0 -13px}}
@media(max-width:900px){
 .apx-app .apx-home-hero{grid-template-columns:1fr .72fr!important;min-height:500px!important}
 .apx-app .apx-home-service-grid{grid-template-columns:1fr 1fr!important}
}
@media(max-width:650px){
 .apx-app .apx-clean-nav{padding:12px 14px!important;gap:10px!important}
 .apx-app .apx-clean-brand .apx-brand-mark{width:36px;height:36px}
 .apx-app .apx-clean-brand .apx-logo{font-size:19px!important}
 .apx-app .apx-clean-links{width:100%;justify-content:flex-start!important;overflow-x:auto;flex-wrap:nowrap!important;padding-bottom:3px}
 .apx-app .apx-clean-links button{white-space:nowrap;padding:10px 11px!important;font-size:12px!important}
 .apx-app .apx-home-hero{grid-template-columns:1fr!important;min-height:0!important;padding:55px 22px 32px!important}
 .apx-app .apx-home-hero h1{font-size:clamp(42px,12vw,58px)!important;letter-spacing:-2.8px!important}
 .apx-app .apx-home-hero-art{min-height:230px!important}
 .apx-app .apx-home-monogram{width:145px!important;height:145px!important;font-size:112px!important}
 .apx-app .apx-home-intro{padding:68px 22px!important;margin:0!important}
 .apx-app .apx-home-services{padding:58px 14px 68px!important}
 .apx-app .apx-home-service-grid{grid-template-columns:1fr!important}
 .apx-app .apx-home-service{min-height:0!important;padding:28px 23px!important}
 .apx-app .apx-home-about{margin:0!important;padding:62px 23px!important;grid-template-columns:1fr!important}
 .apx-app .apx-home-contact{margin:0!important;padding:55px 23px!important;align-items:flex-start!important;flex-direction:column!important}
 .apx-app .apx-section{padding:28px 13px!important}
 .apx-app .apx-page-intro{padding:36px 22px!important}
 .apx-app .apx-footer{padding:42px 22px!important}
}
@media(prefers-reduced-motion:reduce){
 .apx-app .apx-home-hero:after,.apx-app .apx-home-monogram{animation:none!important}
}


/* High-contrast contact CTA: separate foreground from background */
.apx-app .apx-home-contact{
  background:#edf2f8!important;
  border-top:1px solid #d7e0eb!important;
  border-bottom:1px solid #d7e0eb!important;
}
.apx-app .apx-home-contact .apx-home-eyebrow{
  color:#145bb4!important;
  -webkit-text-fill-color:#145bb4!important;
  opacity:1!important;
}
.apx-app .apx-home-contact h2{
  color:#101820!important;
  -webkit-text-fill-color:#101820!important;
  opacity:1!important;
}
.apx-app .apx-home-contact p:not(.apx-home-eyebrow){
  color:#435164!important;
  -webkit-text-fill-color:#435164!important;
  opacity:1!important;
}
.apx-app .apx-home-contact .apx-btn{
  background:#145fc2!important;color:#fff!important;
  border:1px solid #145fc2!important;
}
.apx-app .apx-home-contact .apx-btn:hover{
  background:#0b438d!important;border-color:#0b438d!important;
}
.apx-app[data-theme="dark"] .apx-home-contact{
  background:#edf2f8!important;
}
.apx-app[data-theme="dark"] .apx-home-contact .apx-home-eyebrow{
  color:#145bb4!important;-webkit-text-fill-color:#145bb4!important;
}
.apx-app[data-theme="dark"] .apx-home-contact h2{
  color:#101820!important;-webkit-text-fill-color:#101820!important;
}
.apx-app[data-theme="dark"] .apx-home-contact p:not(.apx-home-eyebrow){
  color:#435164!important;-webkit-text-fill-color:#435164!important;
}


/* Final mobile contrast override: keep CTA and footer readable in every theme */
#root .apx-app section.apx-home-contact{
  background-color:#edf2f8!important;
  background-image:none!important;
  border:1px solid #d5dfeb!important;
  color:#172536!important;
}
#root .apx-app section.apx-home-contact .apx-home-eyebrow{
  color:#145bb4!important;-webkit-text-fill-color:#145bb4!important;
}
#root .apx-app section.apx-home-contact h2{
  color:#101820!important;-webkit-text-fill-color:#101820!important;
  text-shadow:none!important;
}
#root .apx-app section.apx-home-contact p{
  color:#435164!important;-webkit-text-fill-color:#435164!important;
  text-shadow:none!important;
}
#root .apx-app section.apx-home-contact button.apx-btn{
  background:#145fc2!important;background-image:none!important;
  color:#fff!important;-webkit-text-fill-color:#fff!important;
  border:1px solid #145fc2!important;
}
#root .apx-app footer.apx-footer{
  background:#f1f4f8!important;background-image:none!important;
  color:#263548!important;border-top:1px solid #d5dfeb!important;
}
#root .apx-app footer.apx-footer .apx-footer-works,
#root .apx-app footer.apx-footer .apx-footer-jobs,
#root .apx-app footer.apx-footer .apx-footer-divider{
  color:#101820!important;-webkit-text-fill-color:#101820!important;
  background:none!important;
}
#root .apx-app footer.apx-footer p{
  color:#435164!important;-webkit-text-fill-color:#435164!important;
}


/* Keep APX WORK'S logo area fully transparent in every theme */
#root .apx-app .apx-clean-brand,
#root .apx-app .apx-clean-brand .apx-brand-mark,
#root .apx-app .apx-clean-brand .apx-brand-stack,
#root .apx-app .apx-clean-brand .apx-brand-name,
#root .apx-app .apx-clean-brand .apx-brand-tagline{
  background:transparent!important;
  background-image:none!important;
  box-shadow:none!important;
  border:0!important;
  outline:0!important;
}

/* Dark-mode-only contrast corrections for brand, about and contact sections */
#root .apx-app[data-theme="dark"] .apx-clean-nav{
  background:#10243a!important;color:#edf4ff!important;
  border-bottom:1px solid #29435e!important;
}
#root .apx-app[data-theme="dark"] .apx-clean-brand{
  color:#101820!important;background:transparent!important;
}
#root .apx-app[data-theme="dark"] .apx-clean-brand .apx-logo{
  color:#101820!important;-webkit-text-fill-color:#101820!important;
  background:#f3f7fc!important;background-image:none!important;
  border-radius:0 28px 28px 0!important;padding:5px 10px!important;
  text-shadow:none!important;opacity:1!important;
}
#root .apx-app[data-theme="dark"] .apx-home-about{
  background:#1b2c41!important;border:1px solid #344b66!important;
  color:#edf4ff!important;
}
#root .apx-app[data-theme="dark"] .apx-home-about h2,
#root .apx-app[data-theme="dark"] .apx-home-about>div:last-child p,
#root .apx-app[data-theme="dark"] .apx-home-about li{
  color:#edf4ff!important;-webkit-text-fill-color:#edf4ff!important;
  opacity:1!important;text-shadow:none!important;
}
#root .apx-app[data-theme="dark"] section.apx-home-contact{
  background:#172b42!important;background-image:none!important;
  border:1px solid #3a5673!important;color:#f4f8ff!important;
}
#root .apx-app[data-theme="dark"] section.apx-home-contact .apx-home-eyebrow{
  color:#9fc8ff!important;-webkit-text-fill-color:#9fc8ff!important;
}
#root .apx-app[data-theme="dark"] section.apx-home-contact h2{
  color:#ffffff!important;-webkit-text-fill-color:#ffffff!important;
  text-shadow:none!important;opacity:1!important;
}
#root .apx-app[data-theme="dark"] section.apx-home-contact p{
  color:#e0eaf6!important;-webkit-text-fill-color:#e0eaf6!important;
  text-shadow:none!important;opacity:1!important;
}
#root .apx-app[data-theme="dark"] section.apx-home-contact button.apx-btn{
  background:#f5f8fc!important;color:#10243a!important;
  -webkit-text-fill-color:#10243a!important;border:1px solid #f5f8fc!important;
}
#root .apx-app[data-theme="dark"] footer.apx-footer{
  background:#0d1b2b!important;background-image:none!important;
  color:#eaf1fb!important;border-top:1px solid #35506c!important;
}
#root .apx-app[data-theme="dark"] footer.apx-footer .apx-footer-works,
#root .apx-app[data-theme="dark"] footer.apx-footer .apx-footer-jobs,
#root .apx-app[data-theme="dark"] footer.apx-footer p{
  color:#f4f8ff!important;-webkit-text-fill-color:#f4f8ff!important;
}


/* Hero eyebrow contrast: keep Careers / Training / Recruitment readable on navy */
#root .apx-app .apx-home-hero .apx-hero-tag{
  display:inline-flex!important;
  align-items:center!important;
  width:fit-content!important;
  max-width:100%!important;
  padding:9px 13px!important;
  border:1px solid rgba(220,235,255,.38)!important;
  border-radius:4px!important;
  background:rgba(255,255,255,.12)!important;
  color:#f4f8ff!important;
  -webkit-text-fill-color:#f4f8ff!important;
  opacity:1!important;
  text-shadow:none!important;
  font-size:12px!important;
  font-weight:850!important;
  letter-spacing:1.8px!important;
}

/* Footer alignment: stack and center all footer content consistently */
#root .apx-app footer.apx-footer{
  display:flex!important;
  flex-direction:column!important;
  align-items:center!important;
  justify-content:center!important;
  text-align:center!important;
  gap:10px!important;
  padding:30px 20px!important;
}
#root .apx-app footer.apx-footer .apx-footer-brands{
  display:flex!important;
  justify-content:center!important;
  align-items:center!important;
  width:100%!important;
  text-align:center!important;
  margin:0 auto!important;
}
#root .apx-app footer.apx-footer p{
  display:block!important;
  width:100%!important;
  max-width:100%!important;
  text-align:center!important;
  margin:0 auto!important;
  line-height:1.6!important;
}
@media(max-width:650px){
  #root .apx-app footer.apx-footer{padding:24px 14px!important;gap:9px!important}
  #root .apx-app footer.apx-footer .apx-footer-brands{font-size:19px!important}
}


/* APX premium corporate refresh — inspired by APXWorks reference, tailored to APX services */
#root .apx-app{background:#f5f4f1!important;color:#171717!important}
#root .apx-app .apx-main{max-width:1440px!important;padding:30px clamp(18px,5vw,76px) 72px!important}
#root .apx-app .apx-home-hero{
  min-height:590px!important;display:grid!important;grid-template-columns:minmax(0,1.1fr) minmax(280px,.9fr)!important;
  align-items:center!important;gap:34px!important;text-align:left!important;
  padding:clamp(38px,6vw,88px)!important;margin:20px 0 78px!important;border-radius:2px!important;
  color:#fff!important;background:#111315!important;box-shadow:none!important;overflow:hidden!important;
}
#root .apx-app .apx-home-hero:before{width:540px!important;height:540px!important;right:-150px!important;top:-210px!important;background:radial-gradient(circle,rgba(198,166,119,.25),transparent 68%)!important}
#root .apx-app .apx-home-hero:after{width:420px!important;height:420px!important;left:auto!important;right:12%!important;bottom:-300px!important;background:radial-gradient(circle,rgba(255,255,255,.12),transparent 70%)!important}
#root .apx-app .apx-home-hero-copy{max-width:720px!important}
#root .apx-app .apx-home-hero .apx-hero-tag{border:0!important;background:transparent!important;padding:0!important;color:#c6a677!important;-webkit-text-fill-color:#c6a677!important;letter-spacing:2.4px!important;font-size:11px!important}
#root .apx-app .apx-home-hero h1{font-size:clamp(46px,6.2vw,82px)!important;line-height:1.02!important;letter-spacing:-3.6px!important;font-weight:650!important;max-width:760px!important;margin:25px 0!important;color:#fff!important}
#root .apx-app .apx-home-hero-copy>p:not(.apx-hero-tag){font-size:17px!important;line-height:1.85!important;color:#c5c6c7!important;max-width:600px!important;margin:0!important}
#root .apx-app .apx-hero-actions{display:flex!important;flex-wrap:wrap!important;gap:12px!important;margin-top:32px!important}
#root .apx-app .apx-home-hero .apx-btn{background:#c6a677!important;color:#111!important;border:1px solid #c6a677!important;border-radius:2px!important;padding:14px 22px!important}
#root .apx-app .apx-home-hero .apx-btn2{background:transparent!important;color:#fff!important;border:1px solid rgba(255,255,255,.4)!important;border-radius:2px!important;padding:14px 22px!important}
#root .apx-app .apx-home-hero-art{min-height:360px!important;display:grid!important;place-items:center!important;position:relative!important}
#root .apx-app .apx-home-orbit{border-color:rgba(198,166,119,.42)!important;border-width:1px!important}
#root .apx-app .apx-home-orbit-one{width:min(31vw,360px)!important;height:min(31vw,360px)!important}
#root .apx-app .apx-home-orbit-two{width:min(23vw,270px)!important;height:min(23vw,270px)!important}
#root .apx-app .apx-home-monogram{font-size:clamp(130px,20vw,250px)!important;font-weight:800!important;color:#c6a677!important;line-height:1!important;text-shadow:0 20px 70px rgba(0,0,0,.4)!important}
#root .apx-app .apx-home-intro{max-width:900px!important;margin:0 auto 88px!important;text-align:center!important;padding:0 18px!important}
#root .apx-app .apx-home-eyebrow{color:#a17e4d!important;letter-spacing:2.3px!important;font-size:11px!important;font-weight:800!important}
#root .apx-app .apx-home-intro h2,#root .apx-app .apx-home-section-heading h2{font-size:clamp(34px,4vw,54px)!important;line-height:1.12!important;letter-spacing:-2px!important;font-weight:650!important;color:#171717!important}
#root .apx-app .apx-home-intro>p:last-child{font-size:17px!important;line-height:1.9!important;color:#666!important;max-width:740px!important;margin:18px auto!important}
#root .apx-app .apx-home-services{margin:0 0 88px!important}
#root .apx-app .apx-home-section-heading{margin-bottom:28px!important}
#root .apx-app .apx-home-service-grid{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:1px!important;background:#dedbd5!important;border:1px solid #dedbd5!important}
#root .apx-app .apx-home-service{background:#fff!important;border:0!important;border-radius:0!important;padding:30px 25px!important;min-height:280px!important;box-shadow:none!important;transition:background .25s ease,transform .25s ease!important}
#root .apx-app .apx-home-service:hover{background:#f0ece5!important;transform:translateY(-4px)!important}
#root .apx-app .apx-home-service-number{color:#a17e4d!important;font-size:12px!important;letter-spacing:1.5px!important}
#root .apx-app .apx-home-service h3{font-size:21px!important;line-height:1.25!important;letter-spacing:-.5px!important;color:#171717!important;margin:32px 0 12px!important}
#root .apx-app .apx-home-service p{color:#666!important;line-height:1.75!important}
#root .apx-app .apx-home-service button{padding:12px 0!important;background:transparent!important;border:0!important;border-radius:0!important;color:#8b6b42!important}
#root .apx-app .apx-home-about{display:grid!important;grid-template-columns:1fr 1fr!important;gap:8vw!important;padding:clamp(30px,6vw,78px)!important;margin:0 0 72px!important;background:#eae7e1!important;border-radius:2px!important}
#root .apx-app .apx-home-about h2{font-size:clamp(34px,4.2vw,56px)!important;line-height:1.1!important;letter-spacing:-2px!important;color:#171717!important}
#root .apx-app .apx-home-about p,#root .apx-app .apx-home-about li{color:#555!important;line-height:1.85!important;font-size:15px!important}
#root .apx-app .apx-home-about ul{padding-left:20px!important}
#root .apx-app .apx-home-contact{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:24px!important;padding:clamp(30px,5vw,64px)!important;background:#17191b!important;color:#fff!important;border-radius:2px!important}
#root .apx-app .apx-home-contact h2{font-size:clamp(34px,4vw,52px)!important;letter-spacing:-1.8px!important;color:#fff!important}
#root .apx-app .apx-home-contact p:not(.apx-home-eyebrow){color:#c4c4c4!important;line-height:1.8!important}
#root .apx-app .apx-home-contact .apx-btn{background:#c6a677!important;color:#111!important;border:1px solid #c6a677!important;border-radius:2px!important;padding:15px 24px!important;white-space:nowrap!important}
#root .apx-app .apx-nav{background:rgba(250,249,246,.94)!important;border-bottom:1px solid #e5e1d9!important;backdrop-filter:blur(16px)!important}
#root .apx-app .apx-nav button{border-radius:2px!important}
#root .apx-app footer.apx-footer{background:#111315!important;color:#eee!important;border-top:0!important}
#root .apx-app footer.apx-footer p{color:#b9b9b9!important}
@media(max-width:900px){
 #root .apx-app .apx-home-hero{grid-template-columns:1fr!important;min-height:0!important;margin:10px 0 58px!important}
 #root .apx-app .apx-home-hero-art{min-height:230px!important}
 #root .apx-app .apx-home-orbit-one{width:220px!important;height:220px!important}
 #root .apx-app .apx-home-orbit-two{width:165px!important;height:165px!important}
 #root .apx-app .apx-home-monogram{font-size:150px!important}
 #root .apx-app .apx-home-service-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}
}
@media(max-width:600px){
 #root .apx-app .apx-main{padding:14px 14px 48px!important}
 #root .apx-app .apx-home-hero{padding:34px 24px!important;gap:12px!important}
 #root .apx-app .apx-home-hero h1{font-size:46px!important;letter-spacing:-2.2px!important}
 #root .apx-app .apx-home-hero-copy>p:not(.apx-hero-tag){font-size:15px!important}
 #root .apx-app .apx-home-hero-art{min-height:190px!important}
 #root .apx-app .apx-home-orbit-one{width:185px!important;height:185px!important}
 #root .apx-app .apx-home-orbit-two{width:140px!important;height:140px!important}
 #root .apx-app .apx-home-monogram{font-size:125px!important}
 #root .apx-app .apx-home-intro{margin-bottom:58px!important}
 #root .apx-app .apx-home-service-grid{grid-template-columns:1fr!important}
 #root .apx-app .apx-home-service{min-height:0!important;padding:26px 22px!important}
 #root .apx-app .apx-home-service h3{margin-top:20px!important}
 #root .apx-app .apx-home-about{grid-template-columns:1fr!important;gap:12px!important;margin-bottom:48px!important}
 #root .apx-app .apx-home-contact{align-items:flex-start!important;flex-direction:column!important}
}

/* Explicitly remove any frame around the APX header logo artwork */
#root .apx-app header.apx-clean-nav button.apx-clean-brand img.apx-brand-mark{
  border:0!important;outline:0!important;box-shadow:none!important;
  background:transparent!important;border-radius:0!important;
}


/* Final dark-theme readability pass: enforce contrast across all public and portal content */
#root .apx-app[data-theme="dark"]{
  background:#0b1420!important;color:#edf3fb!important;
}
#root .apx-app[data-theme="dark"] .apx-main,
#root .apx-app[data-theme="dark"] .apx-section,
#root .apx-app[data-theme="dark"] .apx-home-intro{
  color:#edf3fb!important;
}
#root .apx-app[data-theme="dark"] .apx-card,
#root .apx-app[data-theme="dark"] .apx-admin-category,
#root .apx-app[data-theme="dark"] .apx-admin-module-grid>details,
#root .apx-app[data-theme="dark"] .apx-training-management>details{
  background:#142235!important;color:#edf3fb!important;
  border-color:#344a63!important;
}
#root .apx-app[data-theme="dark"] .apx-card h1,
#root .apx-app[data-theme="dark"] .apx-card h2,
#root .apx-app[data-theme="dark"] .apx-card h3,
#root .apx-app[data-theme="dark"] .apx-section h1,
#root .apx-app[data-theme="dark"] .apx-section h2,
#root .apx-app[data-theme="dark"] .apx-section h3,
#root .apx-app[data-theme="dark"] .apx-admin-category h3,
#root .apx-app[data-theme="dark"] .apx-admin-dashboard summary{
  color:#f4f7fc!important;-webkit-text-fill-color:#f4f7fc!important;
}
#root .apx-app[data-theme="dark"] .apx-card p,
#root .apx-app[data-theme="dark"] .apx-card li,
#root .apx-app[data-theme="dark"] .apx-card label,
#root .apx-app[data-theme="dark"] .apx-section p,
#root .apx-app[data-theme="dark"] .apx-section li,
#root .apx-app[data-theme="dark"] .apx-muted,
#root .apx-app[data-theme="dark"] .apx-label{
  color:#cbd7e6!important;-webkit-text-fill-color:#cbd7e6!important;
}
#root .apx-app[data-theme="dark"] .apx-input,
#root .apx-app[data-theme="dark"] input,
#root .apx-app[data-theme="dark"] select,
#root .apx-app[data-theme="dark"] textarea{
  background:#f7f9fc!important;color:#172536!important;
  -webkit-text-fill-color:#172536!important;border-color:#aab9ca!important;
}
#root .apx-app[data-theme="dark"] .apx-input::placeholder,
#root .apx-app[data-theme="dark"] input::placeholder,
#root .apx-app[data-theme="dark"] textarea::placeholder{
  color:#65758a!important;-webkit-text-fill-color:#65758a!important;opacity:1!important;
}
#root .apx-app[data-theme="dark"] .apx-table th{
  background:#263a52!important;color:#f4f7fc!important;
}
#root .apx-app[data-theme="dark"] .apx-table td{
  color:#e2eaf4!important;border-color:#344a63!important;
}
#root .apx-app[data-theme="dark"] .apx-btn2{
  background:#dce7f4!important;color:#172536!important;-webkit-text-fill-color:#172536!important;
}
#root .apx-app[data-theme="dark"] a{color:#9fc8ff!important;}
#root .apx-app[data-theme="dark"] .apx-home-service{
  background:#142235!important;border-color:#344a63!important;
}
#root .apx-app[data-theme="dark"] .apx-home-service h3,
#root .apx-app[data-theme="dark"] .apx-home-service p,
#root .apx-app[data-theme="dark"] .apx-home-intro h2,
#root .apx-app[data-theme="dark"] .apx-home-intro>p:last-child{
  color:#edf3fb!important;-webkit-text-fill-color:#edf3fb!important;
}
#root .apx-app[data-theme="dark"] .apx-home-hero{
  background:linear-gradient(135deg,#142b46 0%,#20283b 52%,#17352f 100%)!important;
  color:#f4f7fc!important;
}
#root .apx-app[data-theme="dark"] .apx-home-hero h1,
#root .apx-app[data-theme="dark"] .apx-home-hero-copy>p:not(.apx-hero-tag){
  color:#f4f7fc!important;-webkit-text-fill-color:#f4f7fc!important;
}


/* Center the APX brand in the header while keeping navigation to the right. */
.apx-app .apx-clean-nav{position:sticky;top:0;justify-content:flex-end;min-height:88px}
.apx-app .apx-clean-brand{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);margin:0;z-index:2}
.apx-app .apx-clean-brand:hover{transform:translate(-50%,-50%)}
.apx-app .apx-clean-links{margin-left:auto;position:relative;z-index:3}
@media(max-width:760px){
  .apx-app .apx-clean-nav{position:sticky;flex-direction:column;justify-content:center;gap:8px;padding:10px 12px}
  .apx-app .apx-clean-brand{position:relative;left:auto;top:auto;transform:none;width:100%;margin:0 auto}
  .apx-app .apx-clean-brand:hover{transform:none}
  .apx-app .apx-clean-links{width:100%;justify-content:center;gap:2px}
  .apx-app .apx-clean-links button{padding:8px 9px;font-size:12px}
}

/* Netlify APX WORKS public-site sections */
.apx-app .apx-netlify-hero{position:relative;isolation:isolate;overflow:hidden;display:grid;grid-template-columns:minmax(0,1.25fr) minmax(240px,.75fr);align-items:center;gap:32px;min-height:540px;padding:clamp(42px,7vw,94px) clamp(24px,7vw,90px);background:#f3f5f7!important;color:#172033!important;border-bottom:1px solid #e4e7ec}
.apx-netlify-hero:before{content:"";position:absolute;z-index:-1;width:540px;height:540px;border:1px solid rgba(21,43,75,.09);border-radius:50%;right:-90px;top:-100px;box-shadow:0 0 0 48px rgba(21,43,75,.025),0 0 0 96px rgba(21,43,75,.02)}
.apx-netlify-hero-inner{max-width:720px}.apx-netlify-eyebrow{margin:0 0 16px!important;color:#8a6b43!important;font-size:11px!important;font-weight:800!important;letter-spacing:2.1px!important;text-transform:uppercase}
.apx-netlify-hero h1{margin:0 0 22px!important;color:#111827!important;font-size:clamp(42px,6vw,76px)!important;line-height:1.04!important;letter-spacing:-3.6px!important}
.apx-netlify-hero h1 span{color:#8a6b43!important}.apx-netlify-hero p:not(.apx-netlify-eyebrow){max-width:630px;color:#596273!important;font-size:17px!important;line-height:1.85!important}
.apx-netlify-actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px}.apx-app .apx-netlify-primary,.apx-app .apx-netlify-secondary{padding:13px 21px;border-radius:4px;font-size:13px;font-weight:750;letter-spacing:.2px}
.apx-app .apx-netlify-primary{border:1px solid #172033;background:#172033;color:#fff}.apx-app .apx-netlify-primary:hover{background:#8a6b43;border-color:#8a6b43}.apx-app .apx-netlify-secondary{border:1px solid #c7ccd4;background:transparent;color:#172033}.apx-app .apx-netlify-secondary:hover{background:#fff}
.apx-netlify-hero-note{margin-top:30px;color:#7a8492;font-size:11px;letter-spacing:.8px;text-transform:uppercase}
.apx-netlify-hero-art{position:relative;display:grid;place-items:center;min-height:300px}.apx-netlify-hero-art span{display:grid;place-items:center;width:210px;height:210px;border:1px solid #c8b99f;border-radius:50%;color:#172033;font-size:56px;font-weight:900;letter-spacing:-5px;box-shadow:0 0 0 25px rgba(138,107,67,.045),0 0 0 50px rgba(138,107,67,.025)}
.apx-netlify-hero-art i,.apx-netlify-hero-art b{position:absolute;width:280px;height:280px;border:1px solid rgba(138,107,67,.25);border-radius:50%;transform:rotate(-32deg) scaleX(.58)}.apx-netlify-hero-art b{transform:rotate(32deg) scaleX(.58)}
.apx-netlify-section{padding:clamp(58px,8vw,100px) clamp(20px,6vw,76px);background:#fff!important;color:#172033!important}.apx-netlify-heading{max-width:760px;margin:0 auto 38px;text-align:center}.apx-netlify-heading h2,.apx-netlify-about h2,.apx-netlify-careers h2,.apx-netlify-hire h2,.apx-netlify-contact h2{margin:0 0 14px!important;color:#172033!important;font-size:clamp(30px,4vw,46px)!important;line-height:1.14!important;letter-spacing:-1.5px!important}.apx-netlify-heading>p:not(.apx-netlify-eyebrow){color:#687282!important;line-height:1.8}
.apx-netlify-grid{display:grid;gap:18px;max-width:1180px;margin:0 auto}.apx-netlify-three{grid-template-columns:repeat(3,minmax(0,1fr))}
.apx-netlify-card{position:relative;min-height:240px;padding:30px;background:#fbfbfa!important;border:1px solid #e7e5e0!important;border-radius:3px;box-shadow:none!important;color:#172033!important}.apx-netlify-card h3,.apx-netlify-step h3{margin:20px 0 12px;color:#172033!important;font-size:21px!important}.apx-netlify-card p,.apx-netlify-step p{color:#687282!important;font-size:14px!important;line-height:1.8!important}.apx-netlify-index{color:#a18a69;font-size:12px;font-weight:800;letter-spacing:1px}.apx-netlify-card button{margin-top:15px;padding:0;border:0;background:none;color:#8a6b43;font-size:13px;font-weight:800}.apx-netlify-card button span{margin-left:8px}
.apx-netlify-about{display:grid;grid-template-columns:1fr 1fr;gap:60px;align-items:start;padding:clamp(60px,8vw,100px) clamp(20px,8vw,110px);background:#f4f3f0!important;color:#172033!important}.apx-netlify-about h2{max-width:540px}.apx-netlify-about>div:nth-child(2)>p,.apx-netlify-about li{color:#596273!important;line-height:1.9}.apx-netlify-about ul{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding-left:18px}
.apx-netlify-training{background:#fff!important}.apx-netlify-feature{display:grid;grid-template-columns:1.2fr .8fr;max-width:1100px;margin:auto;overflow:hidden;background:#f4f3f0;border:1px solid #e7e5e0}.apx-netlify-feature>div:first-child{padding:clamp(28px,5vw,58px)}.apx-netlify-pill{display:inline-block;padding:8px 11px;border:1px solid #d8cbb8;color:#8a6b43;font-size:10px;font-weight:800;letter-spacing:1.2px}.apx-netlify-feature h3{margin:24px 0 12px;color:#172033;font-size:clamp(25px,3vw,36px);letter-spacing:-1px}.apx-netlify-feature p{color:#687282;line-height:1.8}.apx-netlify-muted{color:#7d8794!important;font-size:12px!important}.apx-netlify-feature-art{display:flex;flex-direction:column;justify-content:space-between;padding:35px;background:#172033;color:#d8c5a8;font-size:14px;letter-spacing:2px}.apx-netlify-feature-art span{align-self:flex-end;font-size:clamp(30px,4vw,48px);font-weight:800;line-height:1.2;text-align:right}
.apx-netlify-training .apx-netlify-heading h2{letter-spacing:-.4px!important;line-height:1.28!important;margin-bottom:20px!important}.apx-netlify-training .apx-netlify-heading>p:not(.apx-netlify-eyebrow){margin:14px auto 0;line-height:1.95!important;max-width:650px}.apx-netlify-training .apx-netlify-feature>div:first-child{display:flex;flex-direction:column;align-items:flex-start;gap:16px}.apx-netlify-training .apx-netlify-feature h3{margin:12px 0 4px;line-height:1.3;letter-spacing:-.35px}.apx-netlify-training .apx-netlify-feature p{margin:0;line-height:1.95!important}.apx-netlify-training .apx-netlify-feature .apx-netlify-primary{margin-top:8px}.apx-netlify-solutions{background:#f8f8f7!important}.apx-netlify-careers{display:grid;grid-template-columns:1.1fr .9fr;gap:40px;align-items:center;padding:clamp(60px,8vw,100px) clamp(20px,8vw,110px);background:#172033!important;color:#fff!important}.apx-netlify-careers h2{color:#fff!important}.apx-netlify-careers>div:first-child>p:not(.apx-netlify-eyebrow){max-width:620px;color:#c7ced8;line-height:1.8}.apx-netlify-career-tags{color:#e0c9a6!important;font-size:13px;letter-spacing:.5px}.apx-netlify-careers a{color:#e0c9a6}.apx-netlify-career-panel{padding:30px;background:#fff;color:#172033}.apx-netlify-career-panel h3{margin:0 0 12px;color:#172033}.apx-netlify-career-panel p{color:#687282;font-size:13px;line-height:1.8}
.apx-netlify-hire{display:grid;grid-template-columns:1.1fr .9fr;gap:36px;align-items:center;max-width:1120px;margin:auto;padding:42px;background:#f4f3f0}.apx-netlify-hire>div:first-child>p:not(.apx-netlify-eyebrow){color:#687282;line-height:1.8}.apx-netlify-hire-panel{padding:26px;background:#fff;border:1px solid #e7e5e0}.apx-netlify-hire-panel h3{color:#172033}.apx-netlify-hire-panel p{color:#687282;font-size:13px;line-height:1.7}
.apx-netlify-process{background:#fff!important}.apx-netlify-step{padding:25px 28px;border-top:2px solid #c7b18f;background:#fbfbfa}.apx-netlify-step>span{color:#a18a69;font-weight:800;font-size:12px;letter-spacing:1px}
.apx-netlify-pathways{padding:clamp(60px,8vw,90px) clamp(20px,6vw,76px);background:#f4f3f0!important;color:#172033!important}.apx-netlify-pathways .apx-netlify-heading h2{color:#172033!important}.apx-netlify-pathways article{padding:28px;background:#fff;border:1px solid #e7e5e0}.apx-netlify-pathways article>span{color:#8a6b43;font-size:10px;font-weight:800;letter-spacing:1.2px}.apx-netlify-pathways h3{color:#172033;font-size:20px}.apx-netlify-pathways article p{color:#687282;font-size:13px;line-height:1.8}
.apx-netlify-faq{max-width:none}.apx-netlify-faq details{max-width:900px;margin:0 auto;border-bottom:1px solid #e7e5e0;padding:19px 4px}.apx-netlify-faq summary{color:#172033;font-weight:700;cursor:pointer;list-style:none}.apx-netlify-faq summary:after{content:"+";float:right;color:#8a6b43;font-size:20px}.apx-netlify-faq details[open] summary:after{content:"−"}.apx-netlify-faq details p{color:#687282;line-height:1.8;font-size:14px}.apx-netlify-faq a{color:#8a6b43}
.apx-netlify-contact{display:grid;grid-template-columns:1.1fr .9fr;gap:48px;align-items:center;padding:clamp(60px,8vw,100px) clamp(20px,8vw,110px);background:#172033!important;color:#fff!important}.apx-netlify-contact h2{color:#fff!important}.apx-netlify-contact>div:first-child>p:not(.apx-netlify-eyebrow){color:#c7ced8;line-height:1.8}.apx-netlify-contact-details{display:grid;gap:13px}.apx-netlify-contact-details p{display:flex;flex-direction:column;gap:5px;margin:0;padding:12px 0;border-bottom:1px solid #344052}.apx-netlify-contact-details span{color:#bda783;font-size:10px;font-weight:800;letter-spacing:1.3px}.apx-netlify-contact-details a{color:#fff;text-decoration:none;font-size:14px}
.apx-netlify-legal{display:grid;grid-template-columns:1fr 1fr 1fr;gap:28px;padding:46px clamp(20px,6vw,76px);background:#f8f8f7!important;color:#172033!important}.apx-netlify-legal h2,.apx-netlify-legal h3{color:#172033!important}.apx-netlify-legal p{color:#687282!important;font-size:12px!important;line-height:1.8!important}.apx-netlify-legal a{color:#8a6b43}
.apx-app .apx-footer{background:#111a28!important;color:#d5dbe4!important;border-top:0!important}.apx-app .apx-footer p{color:#aeb8c6!important}.apx-app .apx-footer a{color:#e0c9a6!important}
@media(max-width:760px){.apx-app .apx-netlify-hero{grid-template-columns:1fr;min-height:0;padding:58px 24px}.apx-netlify-hero-art{min-height:190px}.apx-netlify-hero-art span{width:145px;height:145px;font-size:40px}.apx-netlify-hero-art i,.apx-netlify-hero-art b{width:200px;height:200px}.apx-netlify-three{grid-template-columns:1fr}.apx-netlify-card{min-height:0}.apx-netlify-about,.apx-netlify-careers,.apx-netlify-hire,.apx-netlify-contact{grid-template-columns:1fr;gap:26px}.apx-netlify-feature{grid-template-columns:1fr}.apx-netlify-feature-art{min-height:180px}.apx-netlify-legal{grid-template-columns:1fr;gap:12px}.apx-netlify-about ul{grid-template-columns:1fr 1fr}.apx-netlify-hire{padding:25px}.apx-netlify-hero h1{letter-spacing:-2px!important}}
@media(prefers-reduced-motion:no-preference){.apx-netlify-card,.apx-netlify-step,.apx-netlify-pathways article{transition:transform .2s ease,border-color .2s ease}.apx-netlify-card:hover,.apx-netlify-step:hover,.apx-netlify-pathways article:hover{transform:translateY(-3px);border-color:#c7b18f}}


/* Training Programs contrast fix: keep the title panel light and text clearly separated. */
.apx-app .apx-section.apx-training-page{
  background:#f4f6f9!important;color:#172033!important;
}
.apx-app .apx-section.apx-training-page .apx-page-intro{
  background:#fff!important;background-image:none!important;
  border:1px solid #e1e6ee!important;border-radius:14px!important;
  box-shadow:0 8px 24px rgba(15,23,42,.06)!important;
  text-align:center!important;
}
.apx-app .apx-section.apx-training-page .apx-page-intro h1{
  color:#111827!important;-webkit-text-fill-color:#111827!important;
  text-shadow:none!important;line-height:1.15!important;
}
.apx-app .apx-section.apx-training-page .apx-page-intro p:not(.apx-home-eyebrow){
  color:#536176!important;-webkit-text-fill-color:#536176!important;
}
.apx-app .apx-section.apx-training-page .apx-page-intro .apx-home-eyebrow{
  color:#1769e0!important;-webkit-text-fill-color:#1769e0!important;
}
.apx-app .apx-section.apx-training-page>h2{
  color:#172033!important;-webkit-text-fill-color:#172033!important;
}
.apx-app .apx-section.apx-training-page>.apx-muted{
  color:#5b6677!important;-webkit-text-fill-color:#5b6677!important;
}


`

function Field({ label, value, onChange, type = 'text', required = false, placeholder = '' }) {
  return (
    <label className="apx-label">
      {label}
      <input
        className="apx-input"
        type={type}
        value={value ?? ''}
        required={required}
        placeholder={placeholder}
        onChange={e => onChange(e.target.value)}
      />
    </label>
  )
}


const apxChartColors=['#176ce3','#0baf9d','#7c6aeb','#e5a43b','#8aa4bf','#d66b76','#4b97cc']
const apxMoney=(amount,currency='INR')=>new Intl.NumberFormat(currency==='GBP'?'en-GB':'en-IN',{style:'currency',currency,maximumFractionDigits:2}).format(Number(amount)||0)
const apxMonthBuckets=(count=6)=>Array.from({length:count},(_,i)=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-(count-1-i));return {key:d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'),label:d.toLocaleDateString('en-IN',{month:'short',year:'2-digit'})}})
const apxDate=(v)=>v?String(v).slice(0,10):'—'
const apxRowsBy=(rows,field)=>Object.entries(rows.reduce((acc,r)=>{const key=r[field]||'Unspecified';acc[key]=(acc[key]||0)+1;return acc},{})).map(([label,value])=>({label,value}))
function ApxChartPanel({title,subtitle,children,wide=false}) {
  return <section className={'apx-admin-panel apx-analytics-panel'+(wide?' apx-analytics-wide':'')}><h3>{title}</h3>{subtitle&&<p className="apx-analytics-caption">{subtitle}</p>}{children}</section>
}
function ApxBars({items,series=[{key:'value',label:'Records'}],format=v=>String(v),horizontal=false}) {
  const max=Math.max(1,...items.flatMap(item=>series.map(k=>Number(item[k.key])||0)))
  const empty=!items.length||items.every(item=>series.every(k=>!Number(item[k.key])))
  return <div className="apx-chart"><div className={horizontal?'apx-horizontal-bars':'apx-vertical-bars'} role="img" aria-label={items.map(item=>item.label+': '+series.map(k=>k.label+' '+format(item[k.key]||0)).join(', ')).join('; ')||'No records'}>
    {items.map((item,i)=><div key={item.label+i} className="apx-bar-item"><span className="apx-bar-label">{item.label}</span><div className="apx-bar-series">{series.map((k,j)=><div key={k.key} className="apx-bar-unit"><span className="apx-bar-value">{format(item[k.key]||0)}</span><div className="apx-bar-fill" style={{'--bar-size':Math.max(Number(item[k.key])>0?2:0,(Number(item[k.key])||0)/max*100)+'%','--bar-color':k.color||apxChartColors[j]}}/></div>)}</div></div>)}
    </div>{empty&&<p className="apx-chart-empty">No records to display yet.</p>}{series.length>1&&<div className="apx-chart-legend">{series.map((k,i)=><span key={k.key}><i style={{background:k.color||apxChartColors[i]}}/>{k.label}</span>)}</div>}</div>
}
function ApxTrend({items,series=[{key:'value',label:'Records'}],format=v=>String(v)}) {
  const W=600,H=210,L=42,R=20,T=17,B=34,rawMax=Math.max(0,...items.flatMap(item=>series.map(k=>Number(item[k.key])||0))),max=Math.max(4,Math.ceil(rawMax/4)*4)
  const x=i=>L+(W-L-R)*(items.length<=1 ? .5 : i/(items.length-1)),y=v=>H-B-(Number(v)||0)/max*(H-T-B)
  return <div className="apx-chart"><svg className="apx-trend-svg" viewBox={'0 0 '+W+' '+H} role="img" aria-label={items.map(row=>row.label+': '+series.map(k=>k.label+' '+format(row[k.key]||0)).join(', ')).join('; ')||'No records'}>
    {[0,1,2,3,4].map(i=><g key={i}><line x1={L} y1={y(max*i/4)} x2={W-R} y2={y(max*i/4)} stroke="var(--dash-line)" strokeWidth="1"/><text x={L-8} y={y(max*i/4)+4} textAnchor="end" className="apx-axis-text">{format(max*i/4)}</text></g>)}
    {items.map((row,i)=><text key={row.label} x={x(i)} y={H-10} className="apx-axis-text" textAnchor="middle">{row.label}</text>)}
    {series.map((k,j)=><g key={k.key}><polyline fill="none" stroke={k.color||apxChartColors[j]} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" points={items.map((row,i)=>x(i)+','+y(row[k.key])).join(' ')}/>{items.map((row,i)=><circle key={i} cx={x(i)} cy={y(row[k.key])} r="4" fill={k.color||apxChartColors[j]} stroke="var(--dash-surface)" strokeWidth="1.5"><title>{row.label+' · '+k.label+': '+format(row[k.key]||0)}</title></circle>)}</g>)}
    </svg>{!rawMax&&<p className="apx-chart-empty">No records in this period.</p>}<div className="apx-chart-legend">{series.map((k,i)=><span key={k.key}><i style={{background:k.color||apxChartColors[i]}}/>{k.label}</span>)}</div></div>
}
function ApxRing({items,totalLabel='Total',format=v=>String(v)}) {
  const total=items.reduce((n,item)=>n+Math.max(0,Number(item.value)||0),0)
  let offset=0
  const stops=items.map((item,i)=>{const start=offset;offset+=total?Math.max(0,Number(item.value)||0)/total*100:0;const color=item.color||apxChartColors[i%apxChartColors.length];return color+' '+start+'% '+offset+'%'})
  return <div className="apx-ring-wrap"><div className="apx-ring" role="img" aria-label={totalLabel+': '+format(total)} style={{background:total?'conic-gradient('+stops.join(',')+')':'var(--dash-line)'}}><div><strong>{format(total)}</strong><span>{totalLabel}</span></div></div><div className="apx-ring-legend">{items.map((item,i)=><div key={item.label}><i style={{background:item.color||apxChartColors[i%apxChartColors.length]}}/><span>{item.label}</span><b>{format(item.value||0)}</b></div>)}</div></div>
}
function ApxEmpty({text='No records yet.'}) { return <p className="apx-chart-empty">{text}</p> }

const employeeIdCardCss = `
.apx-id-pair{display:flex;justify-content:center;align-items:flex-start;flex-wrap:wrap;gap:18px;font-family:Inter,Arial,sans-serif;padding:10px 0}
.apx-id-side{width:272px;max-width:100%;display:flex;flex-direction:column;gap:8px}
.apx-id-side-label{font-size:13px;font-weight:700;color:var(--dash-muted,#56647a)}
.apx-id-face{box-sizing:border-box;position:relative;overflow:hidden;isolation:isolate;background:#fff!important;color:#182c45!important;border-radius:13px;border:1px solid #d5dce7;box-shadow:0 9px 18px #071a301b;display:flex;flex-direction:column;align-items:center;height:432px;width:272px;max-width:100%;text-align:center}
.apx-id-face *{box-sizing:border-box}
.apx-id-face :is(strong,b,span,div,p,small){color:inherit}
.apx-id-front:before{content:"";position:absolute;left:0;right:0;top:0;height:185px;z-index:-1;background:linear-gradient(142deg,#edf4ff,#fff 48%,#e9fcf6);clip-path:polygon(0 0,100% 0,100% 65%,0 100%)}
.apx-id-slot{position:absolute;top:10px;width:43px;height:7px;border-radius:8px;left:50%;transform:translateX(-50%);background:#e5eaf1;border:1px solid #cbd3df}
.apx-id-brand{display:flex;align-items:center;gap:9px;margin-top:26px;line-height:.9}
.apx-id-brand img{width:44px;height:44px;object-fit:contain}
.apx-id-face .apx-id-brand strong{display:block;font-size:33px;font-weight:900;letter-spacing:-1.8px;line-height:.9;color:#182c45!important;-webkit-text-fill-color:#182c45!important}
.apx-id-face .apx-id-brand span{display:block;font-size:10px;letter-spacing:4.6px;font-weight:850;color:#385c80!important;-webkit-text-fill-color:#385c80!important;margin-top:5px}
.apx-id-face .apx-id-type{font-size:10px;letter-spacing:.11em;font-weight:800;color:#536c85!important;-webkit-text-fill-color:#536c85!important;margin-top:12px}
.apx-id-photo{position:relative;width:105px;height:111px;flex-shrink:0;border:3px solid white;border-radius:12px;box-shadow:0 0 0 2px #3b80d3,0 5px 12px #123d6b23;background:#dce9f4!important;overflow:hidden;margin:17px auto 12px;display:grid;place-items:center}
.apx-id-photo img{width:100%;height:100%;display:block;object-fit:cover}
.apx-id-photo span{font-size:11px;font-weight:700;color:#47627d!important;-webkit-text-fill-color:#47627d!important}
.apx-id-face .apx-id-name{font-size:18px;max-width:calc(100% - 16px);font-weight:850;letter-spacing:-.02em;text-align:center;color:#182c45!important;-webkit-text-fill-color:#182c45!important;margin-top:5px;line-height:1.2;overflow-wrap:anywhere}
.apx-id-face .apx-id-role{color:#1765b0!important;-webkit-text-fill-color:#1765b0!important;font-size:14px;font-weight:700;margin:5px 12px 16px;line-height:1.2;max-width:calc(100% - 20px);overflow-wrap:anywhere}
.apx-id-information{width:calc(100% - 42px);display:grid;gap:7px;text-align:left;padding:11px 12px;border-top:1px solid #e0e9f1;border-bottom:1px solid #e0e9f1;background:#f5f8fc!important;border-radius:7px;margin-bottom:12px}
.apx-id-information>div{display:flex;justify-content:space-between;gap:7px;align-items:center}
.apx-id-face .apx-id-information span{font-size:10px;color:#64758b!important;-webkit-text-fill-color:#64758b!important;white-space:nowrap}
.apx-id-face .apx-id-information strong{font-size:11px;font-weight:750;color:#182c45!important;-webkit-text-fill-color:#182c45!important;text-align:right;overflow-wrap:anywhere}
.apx-id-face .apx-id-bottom{margin-top:auto;position:relative;background:#142a45!important;color:#fff!important;width:100%;display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:9px;padding:14px 12px 12px;min-height:42px;line-height:1.2}
.apx-id-face .apx-id-bottom :is(strong,span){font-size:9px;letter-spacing:.04em;font-weight:750;color:#fff!important;-webkit-text-fill-color:#fff!important}
.apx-id-colorline{position:absolute;inset:0 0 auto;height:4px;background:linear-gradient(90deg,#ea4335 0 20%,#f4b400 20% 40%,#34a853 40% 60%,#4285f4 60% 80%,#00a6a6 80%)}
.apx-id-back-brand{width:100%;display:flex;align-items:center;justify-content:center;gap:9px;margin-top:26px;padding:0 12px 14px;border-bottom:1px solid #dce5ee}
.apx-id-back-brand img{width:37px;height:37px}
.apx-id-face .apx-id-back-brand strong{font-size:19px;font-weight:850;letter-spacing:-.03em;color:#182c45!important;-webkit-text-fill-color:#182c45!important}
.apx-id-back-body{width:100%;padding:15px 20px 10px;display:flex;flex-direction:column;align-items:flex-start;gap:12px;text-align:left}
.apx-id-face .apx-id-valid{align-self:stretch;display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px;align-items:center;background:#e8f3fd!important;border-radius:6px;padding:9px;font-size:12px;color:#174e85!important}
.apx-id-face .apx-id-valid :is(small,b){color:#174e85!important;-webkit-text-fill-color:#174e85!important}.apx-id-valid small{font-size:10px;font-weight:800;letter-spacing:.04em}.apx-id-valid b{font-weight:700}
.apx-id-face .apx-id-back-body p{font-size:12px;line-height:1.4;color:#40556d!important;-webkit-text-fill-color:#40556d!important;margin:0}
.apx-id-contact{display:flex;flex-direction:column;width:100%;gap:3px;overflow-wrap:anywhere;padding-top:9px;border-top:1px solid #dce5ee;text-align:left}
.apx-id-face .apx-id-contact strong{font-size:10px;letter-spacing:.06em;color:#1765b0!important;-webkit-text-fill-color:#1765b0!important;font-weight:800;margin-top:4px}
.apx-id-face .apx-id-contact span{font-size:11px;color:#283e59!important;-webkit-text-fill-color:#283e59!important;line-height:1.3}
.apx-id-face .apx-id-sign{align-self:flex-end;text-align:center;margin-top:3px;color:#576d86!important;-webkit-text-fill-color:#576d86!important;font-size:10px}
.apx-id-sign div{border-bottom:1px solid #69829b;width:112px;height:21px;margin-bottom:4px}
.apx-id-workspace-form{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(185px,1fr));align-items:end}
.apx-id-workspace-form .apx-id-full{grid-column:1/-1}
.apx-id-actions{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}
#root .apx-app.is-admin .apx-id-face :is(.apx-id-brand strong,.apx-id-name,.apx-id-information strong,.apx-id-back-brand strong){color:#182c45!important;-webkit-text-fill-color:#182c45!important}
#root .apx-app.is-admin .apx-id-face .apx-id-brand span{color:#385c80!important;-webkit-text-fill-color:#385c80!important}
#root .apx-app.is-admin .apx-id-face .apx-id-role{color:#1765b0!important;-webkit-text-fill-color:#1765b0!important}
#root .apx-app.is-admin .apx-id-face .apx-id-bottom :is(strong,span){color:#fff!important;-webkit-text-fill-color:#fff!important}
#root .apx-app.is-admin .apx-id-face .apx-id-valid :is(small,b){color:#174e85!important;-webkit-text-fill-color:#174e85!important}
#root .apx-app.is-admin .apx-id-face .apx-id-back-body p{color:#40556d!important;-webkit-text-fill-color:#40556d!important}
#root .apx-app.is-admin .apx-id-face .apx-id-contact strong{color:#1765b0!important;-webkit-text-fill-color:#1765b0!important}
#root .apx-app.is-admin .apx-id-face .apx-id-contact span{color:#283e59!important;-webkit-text-fill-color:#283e59!important}
#root .apx-app.is-admin .apx-id-face .apx-id-sign{color:#576d86!important;-webkit-text-fill-color:#576d86!important}
@media(max-width:350px){.apx-id-side,.apx-id-face{width:255px}}
@media print{@page{size:A4;margin:12mm}html,body{margin:0;background:white;color:#182c45}.apx-id-pair{display:flex;gap:8mm;justify-content:flex-start;padding:0;align-items:flex-start;flex-wrap:nowrap}.apx-id-side{width:272px;flex:0 0 auto;zoom:.75}.apx-id-side-label{display:none}.apx-id-face{box-shadow:none;-webkit-print-color-adjust:exact;print-color-adjust:exact;border-radius:10px;break-inside:avoid}}
`
function ApxEmployeeIdCard({employee,card}) {
  const zoom=Math.min(3,Math.max(1,Number(card.photo_zoom)||1))
  const pos=Math.min(100,Math.max(0,Number(card.photo_position??35)))
  const safePhoto=typeof card.photo_data==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(card.photo_data)?card.photo_data:null
  const validity=card.valid_until ? card.valid_until.split('-').reverse().join('/') : 'Not specified'
  return <div className="apx-id-pair" id="apx-employee-id-print">
    <div className="apx-id-side"><div className="apx-id-side-label">Front</div><article className="apx-id-face apx-id-front" aria-label="Employee ID card front">
      <div className="apx-id-slot" aria-hidden="true"/>
      <div className="apx-id-brand"><img src="/apx-logo.svg" alt="APX original logo"/><div><strong>APX</strong><span>WORKS</span></div></div>
      <div className="apx-id-type">EMPLOYEE IDENTITY CARD</div>
      <div className="apx-id-photo">{safePhoto?<img src={safePhoto} alt="Employee portrait" style={{objectPosition:'50% '+pos+'%',transform:'scale('+zoom+')',transformOrigin:'50% '+pos+'%'}}/>:<span>PHOTO</span>}</div>
      <div className="apx-id-name">{card.display_name||employee.full_name}</div><div className="apx-id-role">{card.designation||employee.designation||'Employee'}</div>
      <div className="apx-id-information"><div><span>Employee ID</span><strong>{employee.employee_code||'Not assigned'}</strong></div>{employee.department&&<div><span>Department</span><strong>{employee.department}</strong></div>}</div>
      <div className="apx-id-bottom"><span className="apx-id-colorline"/><span>apx-jobs.vercel.app</span><strong>APX WORKS</strong></div>
    </article></div>
    <div className="apx-id-side"><div className="apx-id-side-label">Back</div><article className="apx-id-face apx-id-back" aria-label="Employee ID card back">
      <div className="apx-id-slot" aria-hidden="true"/><div className="apx-id-back-brand"><img src="/apx-logo.svg" alt="APX original logo"/><strong>APX WORKS</strong></div>
      <div className="apx-id-back-body"><div className="apx-id-valid"><small>VALID UNTIL</small><b>{validity}</b></div>
        <p>This card is the property of APX WORKS and must be returned when employment ends.</p><p>If found, please contact our HR team.</p>
        <div className="apx-id-contact"><strong>HR CONTACT</strong><span>hr@apxworks.onmicrosoft.com</span><strong>WEBSITE</strong><span>apx-jobs.vercel.app</span><strong>OPERATIONS</strong><span>Hyderabad, India</span></div>
        <div className="apx-id-sign"><div/><span>Authorised Signatory</span></div>
      </div><div className="apx-id-bottom"><span className="apx-id-colorline"/><span>APX WORKS</span><strong>EMPLOYEE ID</strong></div>
    </article></div>
  </div>
}

function UKMenu({page, navigate}) {
  const trigger = useRef(null)
  const panel = useRef(null)
  const [position, setPosition] = useState(null)
  const open = !!position
  function place() {
    const rect = trigger.current.getBoundingClientRect()
    const width = Math.min(216, window.innerWidth - 24)
    setPosition({top: rect.bottom + 6, left: Math.max(12, Math.min(rect.left, window.innerWidth-width-12)), width})
  }
  useEffect(() => {
    if (!open) return
    panel.current.querySelector('button')?.focus({preventScroll:true})
    const close = () => setPosition(null)
    function outside(e) {
      if (!trigger.current?.contains(e.target) && !panel.current?.contains(e.target)) close()
    }
    function escape(e) {
      if (e.key === 'Escape') {
        close()
        trigger.current?.focus({preventScroll:true})
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape)
    window.addEventListener('resize', close)
    const bar = trigger.current.parentElement
    bar.addEventListener('scroll', close)
    window.addEventListener('scroll', close)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', escape)
      window.removeEventListener('resize', close)
      window.removeEventListener('scroll', close)
      bar.removeEventListener('scroll', close)
    }
  }, [open])
  return <>
    <button ref={trigger} type="button" aria-expanded={open} aria-controls={open?'apx-uk-options':undefined}
      onClick={() => open ? setPosition(null) : place()}>UK <span aria-hidden="true">{open?'▴':'▾'}</span></button>
    {open && createPortal(
      <div ref={panel} id="apx-uk-options" role="group" aria-label="UK" style={{...position,position:'fixed',zIndex:2147483646,maxHeight:'calc(100dvh - '+(position.top+10)+'px)',overflowY:'auto'}}>
        <style>{`
          #apx-uk-options{background:#fff;padding:6px;border:1px solid #cdd8e5;box-sizing:border-box;border-radius:12px;box-shadow:0 12px 34px #07182d33}
          #apx-uk-options button{display:block;width:100%;margin:0;text-align:left;cursor:pointer;color:#102640;background:transparent;border:0;border-radius:7px;font:600 14px/1.4 system-ui;padding:13px}
          #apx-uk-options button:is(:hover,:focus-visible,[aria-current=page]){background:#e7effc;color:#094b9b}
          @media(prefers-color-scheme:dark){#apx-uk-options{background:#11233a;border-color:#394e68}#apx-uk-options button{color:#edf5ff}#apx-uk-options button:is(:hover,:focus-visible,[aria-current=page]){background:#254261;color:white}}
        `}</style>
        {[['uk-programmes','UK Programmes'],['uk-admissions','UK Admissions']].map(([key,label])=>
          <button key={key} type="button" aria-current={page===key?'page':undefined} onClick={()=>{setPosition(null);navigate(key)}}>{label}</button>
        )}
      </div>,document.body)}
  </>
}

function App() {
  const [page, setPage] = useState(() => { const path = window.location.pathname.replace(/\/+$/, ''); return path === '/college-programs' ? 'college' : path === '/careers' ? 'jobs' : path === '/thank-you' ? 'thank-you' : path === '/enquiry' ? 'enquiry' : path === '/uk-admissions' ? 'uk-admissions' : 'home' })
  // Page-specific SEO metadata. The deployed sitemap's existing host remains canonical.
  useEffect(() => {
    const path = page === 'uk-admissions' ? '/uk-admissions' : '/'
    const title = page === 'uk-admissions' ? 'UK Admissions Guidance | APX WORKS' : "APX WORKS | Recruitment, IT Training & Business Solutions"
    const description = page === 'uk-admissions' ? 'Explore UK university courses and intakes, registration guidance and application support with APX WORKS. Submit an admissions enquiry.' : "APX WORKS is a Hyderabad-based cloud-first business offering recruitment support, IT and Non-IT training, college programmes, business technology and UK admissions guidance."
    document.title = title
    document.querySelector('meta[name="description"]')?.setAttribute('content', description)
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', title)
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description)
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', "https://apx-jobs.vercel.app" + path)
    let canonical = document.querySelector('link[rel="canonical"]')
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical) }
    canonical.href = "https://apx-jobs.vercel.app" + path
  }, [page])

  const [dashboardSection, setDashboardSection] = useState('Dashboard')
  const [dashboardSearch, setDashboardSearch] = useState('')
  const [expandedAdminCard, setExpandedAdminCard] = useState('Employee Management')
  const [trainingTab, setTrainingTab] = useState('Students')
  const [trainingSearch, setTrainingSearch] = useState('')
  const pageHistoryReady = useRef(false)
  const skipPageHistoryPush = useRef(false)
  const [deviceTheme, setDeviceTheme] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  const themeMode = deviceTheme
  const [festivalTheme, setFestivalTheme] = useState(() => getFestivalTheme())
  const [countdownNow, setCountdownNow] = useState(() => Date.now())
  const newYearMoment = new Date('2027-01-01T00:00:00+05:30').getTime()
  const showNewYearStrip = countdownNow >= new Date('2026-12-31T00:00:00+05:30').getTime() && countdownNow < new Date('2027-01-04T00:00:00+05:30').getTime()
  const publicSeasonalPage = page !== 'jobs' && !['admin','staff','candidate','company','recruiter','auth','profile-setup','thank-you'].includes(page)
  const [session, setSession] = useState(null)
  // Admin sessions are valid only after an explicit login in this page instance.
  const adminLoginAllowed = useRef(false)
  const adminLogoutPending = useRef(null)
  const [role, setRole] = useState('')
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)

  const [authMode, setAuthMode] = useState('login')
  const [authRole, setAuthRole] = useState('candidate')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [mobile, setMobile] = useState('')
  const [companyName, setCompanyName] = useState('')

  const [jobs, setJobs] = useState([])
  const [search, setSearch] = useState('')
  const [siteSearch, setSiteSearch] = useState('')
  const [location, setLocation] = useState('')
  const [jobType, setJobType] = useState('All')

  const [candidate, setCandidate] = useState({
    full_name: '', mobile: '', email: '', qualification: '',
    skills: '', preferred_location: '', resume_url: ''
  })

  const [company, setCompany] = useState({
    company_name: '', contact_person: '', official_email: '', mobile: '', location: ''
  })

  const [jobForm, setJobForm] = useState({
    title: '', description: '', location: '', salary: '',
    job_type: 'Full Time', openings: 1
  })

  const [myJobs, setMyJobs] = useState([])
  const [applications, setApplications] = useState([])
  const [savedJobs, setSavedJobs] = useState([])
  const [applicants, setApplicants] = useState([])
  const [notifications, setNotifications] = useState([])
  const [interviewSchedules, setInterviewSchedules] = useState([])
  const [enquiries, setEnquiries] = useState([])
  const [ukCases, setUkCases] = useState([])
  const [ukPayments, setUkPayments] = useState([])
  const [ukTab, setUkTab] = useState('Training Enquiries')
  const [ukSearch, setUkSearch] = useState('')
  const [ukCaseForm, setUkCaseForm] = useState(null)
  const [ukPaymentForm, setUkPaymentForm] = useState({ case_id:'', amount_gbp:'', payment_date:new Date().toISOString().slice(0,10), installment_no:'1', payment_method:'Bank Transfer', reference_no:'', notes:'' })
  const [adminJobTab,setAdminJobTab] = useState('Active Jobs')
  const [adminJobSearch,setAdminJobSearch] = useState('')
  const [adminJobEdit,setAdminJobEdit] = useState(null)
  const [adminRange,setAdminRange] = useState('6 months')
  const [financeCurrency,setFinanceCurrency] = useState('INR')
  const [adminPasswordForm,setAdminPasswordForm] = useState({ password:'', confirm:'' })
  const [placementSearch,setPlacementSearch] = useState('')
  const [placementEditing,setPlacementEditing] = useState(null)
  const [trainingFilter,setTrainingFilter] = useState('All')
  const [collegeSearch,setCollegeSearch] = useState('')
  const [employeeSearch,setEmployeeSearch] = useState('')
  const [allJobs, setAllJobs] = useState([])
  const [companies, setCompanies] = useState([])
  const [adminCandidates, setAdminCandidates] = useState([])
  const [adminApplications, setAdminApplications] = useState([])
  const [placementRecords, setPlacementRecords] = useState([])
  const [placementForm, setPlacementForm] = useState({ candidate_name: '', email: '', mobile: '', course_name: '', company_name: '', job_role: '', package_lpa: '', placement_status: 'In Progress', interview_date: '', joining_date: '', notes: '' })
  const [adminStats, setAdminStats] = useState({
    candidates: 0, companies: 0, jobs: 0, applications: 0
  })
  const [adminLoading, setAdminLoading] = useState(false)
  const [trainingActivity, setTrainingActivity] = useState([])
  const [internalVacancies, setInternalVacancies] = useState([])
  const [companyEmpanelments, setCompanyEmpanelments] = useState([])
  const [internalVacancyForm, setInternalVacancyForm] = useState({ title: '', department: '', employment_type: 'Full Time', location: '', salary_range: '', description: '', requirements: '', status: 'Open' })
  const [companyEmpanelmentForm, setCompanyEmpanelmentForm] = useState({ company_name: '', contact_person: '', official_email: '', mobile: '', website: '', industry: '', hiring_needs: '' })
  const [staffCategoryFilter, setStaffCategoryFilter] = useState('IT')
  const [staffBatchFilter, setStaffBatchFilter] = useState('All')

  const [enquiryForm, setEnquiryForm] = useState({
    full_name: '', mobile: '', email: '', program_name: '', qualification: ''
  })
  const [trainingStudents, setTrainingStudents] = useState([])
  const [staffEmployees, setStaffEmployees] = useState([])
  const [idCardForm, setIdCardForm] = useState(null)
  const [idCardLoading, setIdCardLoading] = useState(false)
  const [idCardSaving, setIdCardSaving] = useState(false)
  const [idCardSaved, setIdCardSaved] = useState(false)
  const idCardRequest = useRef(0)
  const [staffEmployeeForm, setStaffEmployeeForm] = useState({ employee_code: '', full_name: '', mobile: '', email: '', designation: '', department: '', joining_date: new Date().toISOString().slice(0,10), duty_start_time: '09:00', duty_end_time: '18:00', hours_per_day: '8', monthly_salary: '', total_hours_month: '0', salary_month: new Date().toISOString().slice(0,7)+'-01', salary_paid_date: '', salary_status: 'Pending', employment_status: 'Active', notes: '' })
  const [staffPayslips, setStaffPayslips] = useState([])
  const [staffAttendance, setStaffAttendance] = useState([])
  const [staffLeaves, setStaffLeaves] = useState([])
  const [staffPerformance, setStaffPerformance] = useState([])
  const [staffDocuments, setStaffDocuments] = useState([])
  const [staffOffers, setStaffOffers] = useState([])
  const [staffOfferSaving, setStaffOfferSaving] = useState(false)
  const [staffHRMSForm, setStaffHRMSForm] = useState({ employee_id: '', attendance_date: new Date().toISOString().slice(0,10), status: 'Present', check_in: '09:00', check_out: '18:00', notes: '' })
  const [staffLeaveForm, setStaffLeaveForm] = useState({ employee_id: '', leave_type: 'Casual Leave', start_date: '', end_date: '', reason: '' })
  const [staffPerformanceForm, setStaffPerformanceForm] = useState({ employee_id: '', review_date: new Date().toISOString().slice(0,10), review_period: '', rating: '3', strengths: '', improvement_areas: '', goals: '', notes: '' })
  const [staffDocumentForm, setStaffDocumentForm] = useState({ employee_id: '', document_type: 'Resume' })
  const [staffOfferForm, setStaffOfferForm] = useState({ employee_id: '', letter_type: 'Offer Letter', issued_on: new Date().toISOString().slice(0,10), notes: '' })
  const [payslipForm, setPayslipForm] = useState({ employee_id: '', salary_month: new Date().toISOString().slice(0,7)+'-01', pay_period_start: '', pay_period_end: '', working_days: '0', paid_days: '0', basic_salary: '', allowances: '0', deductions: '0', notes: '' })

  const [trainingBatches, setTrainingBatches] = useState([])
  const [trainingBatchForm, setTrainingBatchForm] = useState({ category: 'IT', batch_name: '', student_name: '', experience: '', company_name: '', package_lpa: '', reference_name: '', interview_count: '0' })
  const [editingTrainingStudent, setEditingTrainingStudent] = useState(null)
  const [trainingStudentReturnCategory, setTrainingStudentReturnCategory] = useState('')
  const [selectedTrainingFolder, setSelectedTrainingFolder] = useState('')
  const [trainingStudentEditForm, setTrainingStudentEditForm] = useState({})
  const [trainingPayments, setTrainingPayments] = useState([])
  const [trainingAttendance, setTrainingAttendance] = useState([])
  const [financeExpenses, setFinanceExpenses] = useState([])
  const [demoSessions, setDemoSessions] = useState([])
  const [recycleBin, setRecycleBin] = useState([])
  const [colleges, setColleges] = useState([])
  const [collegeWorkshops, setCollegeWorkshops] = useState([])
  const [workshopRegistrations, setWorkshopRegistrations] = useState([])
  const [collegeForm, setCollegeForm] = useState({
    college_name: '', college_type: 'Engineering', city: '', state: 'Telangana',
    contact_person: '', contact_email: '', contact_mobile: '', status: 'Prospect', notes: ''
  })
  const [collegeWorkshopForm, setCollegeWorkshopForm] = useState({
    college_id: '', workshop_title: '', program_type: 'Workshop', topic: '',
    event_date: new Date().toISOString().slice(0, 10), start_time: '', end_time: '',
    mode: 'On Campus', venue: '', trainer_name: '', capacity: '', fee_per_student: '0',
    status: 'Planned', notes: ''
  })
  const [workshopRegistrationForm, setWorkshopRegistrationForm] = useState({
    workshop_id: '', student_name: '', mobile: '', email: '', department: '',
    year_of_study: '', registration_status: 'Registered', attendance_status: 'Pending',
    payment_status: 'Not Applicable', amount_paid: '0', certificate_issued: false, notes: ''
  })
  const [demoSessionForm, setDemoSessionForm] = useState({ full_name: '', mobile: '', email: '', course_name: 'Full Stack Development', reference_source: '', demo_date: new Date().toISOString().slice(0, 10), attendance_status: 'Pending', status: 'Interested', notes: '' })
  const [financeUnlocked, setFinanceUnlocked] = useState(false)
  const [financeChangeOpen, setFinanceChangeOpen] = useState(false)
  const [financePassword, setFinancePassword] = useState('')
  const [financeNewPassword, setFinanceNewPassword] = useState('')
  const [financeConfirmPassword, setFinanceConfirmPassword] = useState('')
  const [financeExpenseForm, setFinanceExpenseForm] = useState({ expense_date: new Date().toISOString().slice(0, 10), category: 'Rent', description: '', amount: '' })
  const [trainingStudentForm, setTrainingStudentForm] = useState({
    full_name: '', mobile: '', email: '', training_category: 'IT', course_name: 'Full Stack Development',
    course_fee: '14999', batch_name: '', training_start_date: '',
    training_end_date: '', status: 'Enrolled', notes: '', reference_source: ''
  })
  const [trainingPaymentForm, setTrainingPaymentForm] = useState({
    student_id: '', amount: '', payment_date: '', payment_method: 'UPI',
    installment_no: '1', reference_no: '', notes: ''
  })
  const getTrainingStudentPaid = studentId => trainingPayments
    .filter(payment => payment.student_id === studentId)
    .reduce((total, payment) => total + Number(payment.amount || 0), 0)
  const trainingTotalFees = trainingStudents.reduce((total, student) => total + Number(student.course_fee || 0), 0)
  const trainingTotalPaid = trainingPayments.reduce((total, payment) => total + Number(payment.amount || 0), 0)
  const trainingTotalBalance = trainingStudents.reduce((total, student) =>
    total + Math.max(0, Number(student.course_fee || 0) - getTrainingStudentPaid(student.id)), 0)
  const trainingPaidPercent = trainingTotalFees > 0 ? Math.min(100, (trainingTotalPaid / trainingTotalFees) * 100) : 0
  const trainingTotalExpenses = financeExpenses.reduce((total, expense) => total + Number(expense.amount || 0), 0)
  const trainingNetRevenue = trainingTotalPaid - trainingTotalExpenses
  const trainingCategoryStats = ['IT', 'Non-IT', 'HR'].map(category => {
    const students = trainingStudents.filter(student => student.training_category === category)
    const studentIds = new Set(students.map(student => student.id))
    const paid = trainingPayments.filter(payment => studentIds.has(payment.student_id)).reduce((total, payment) => total + Number(payment.amount || 0), 0)
    const fees = students.reduce((total, student) => total + Number(student.course_fee || 0), 0)
    return { category, count: students.length, fees, paid, balance: Math.max(0, fees - paid) }
  })
  const trainingMonthlyRevenue = Array.from({ length: 6 }, (_, index) => {
    const date = new Date()
    date.setDate(1)
    date.setMonth(date.getMonth() - (5 - index))
    const key = date.toISOString().slice(0, 7)
    return { key, label: date.toLocaleDateString('en-IN', { month: 'short' }), amount: trainingPayments.filter(payment => String(payment.payment_date || '').slice(0, 7) === key).reduce((total, payment) => total + Number(payment.amount || 0), 0) }
  })
  const trainingMonthlyMax = Math.max(1, ...trainingMonthlyRevenue.map(item => item.amount))
  const [trainingAttendanceForm, setTrainingAttendanceForm] = useState({
    student_id: '', attendance_date: new Date().toISOString().slice(0, 10),
    attendance_status: 'Present', topic: '', notes: ''
  })

  const [interview, setInterview] = useState({
    applicationId: '', scheduledAt: '', mode: 'online', meetingLink: '', location: ''
  })

  useEffect(() => {
    loadInternalVacancies(false)
  }, [])

  // Navigate to the actual page content, not just the document top.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (page === 'home' || page === 'thank-you') {
        window.scrollTo({ top: 0, left: 0, behavior: 'smooth' })
        return
      }
      const target = page === 'enquiry'
        ? document.getElementById('apx-enquiry-form')
        : document.querySelector('.apx-main')
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      } else {
        window.scrollTo({ top: 0, left: 0, behavior: 'smooth' })
      }
    }, 180)
    return () => window.clearTimeout(timer)
  }, [page])

  useEffect(() => {
    if (!session?.user || role !== 'admin') return
    const handleAdminLockShortcut = event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'l') {
        event.preventDefault()
        logout()
      }
    }
    window.addEventListener('keydown', handleAdminLockShortcut, true)
    return () => window.removeEventListener('keydown', handleAdminLockShortcut, true)
  }, [session, role])

  useEffect(() => {
    if (!trainingStudentReturnCategory) return
    const timer = window.setTimeout(() => {
      document.getElementById(`apx-training-category-${trainingStudentReturnCategory}`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      })
      setTrainingStudentReturnCategory('')
    }, 120)
    return () => window.clearTimeout(timer)
  }, [trainingStudentReturnCategory])

  useEffect(() => {
    if (!editingTrainingStudent) return
    const timer = window.setTimeout(() => {
      document.getElementById('apx-edit-training-student-form')?.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      })
    }, 80)
    return () => window.clearTimeout(timer)
  }, [editingTrainingStudent])

  useEffect(() => {
    const refreshFestivalTheme = () => setFestivalTheme(getFestivalTheme())
    refreshFestivalTheme()
    const interval = window.setInterval(refreshFestivalTheme, 60 * 1000)
    return () => window.clearInterval(interval)
  }, [])

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const syncDeviceTheme = event => setDeviceTheme(event.matches ? 'dark' : 'light')
    setDeviceTheme(media.matches ? 'dark' : 'light')
    if (media.addEventListener) media.addEventListener('change', syncDeviceTheme)
    else media.addListener(syncDeviceTheme)
    return () => {
      if (media.removeEventListener) media.removeEventListener('change', syncDeviceTheme)
      else media.removeListener(syncDeviceTheme)
    }
  }, [])

  function notice(text, error = false, scroll = false) {
    setMessage(text)
    setIsError(error)
    if (scroll) window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function goHome() {
    if (role === 'admin' || adminLoginAllowed.current) {
      void logout()
      return
    }
    setPage('home')
    // Home may already be active, so the page effect will not run in that case.
    // Reset every possible document scroll root immediately and after React paints.
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' })
    document.documentElement.scrollTo?.({ top: 0, left: 0, behavior: 'smooth' })
    document.body.scrollTo?.({ top: 0, left: 0, behavior: 'smooth' })
    window.setTimeout(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' })
      document.documentElement.scrollTop = 0
      document.body.scrollTop = 0
    }, 220)
  }

  // Keep in-app page navigation in browser history so mobile Back returns
  // to the previous APX JOBS page instead of closing the website.
  useEffect(() => {
    window.history.replaceState(
      { ...(window.history.state || {}), apxJobsPage: page },
      '',
      window.location.href
    )

    const handlePageBack = event => {
      const previousPage = event.state?.apxJobsPage
      skipPageHistoryPush.current = true
      if (adminLoginAllowed.current && previousPage !== 'admin') {
        void logout()
        return
      }
      setPage(previousPage === 'admin' && !adminLoginAllowed.current ? 'home' : (typeof previousPage === 'string' ? previousPage : 'home'))
    }

    window.addEventListener('popstate', handlePageBack)
    return () => window.removeEventListener('popstate', handlePageBack)
  }, [])

  useEffect(() => {
    if (!pageHistoryReady.current) {
      pageHistoryReady.current = true
      return
    }
    if (skipPageHistoryPush.current) {
      skipPageHistoryPush.current = false
      return
    }
    window.history.pushState(
      { ...(window.history.state || {}), apxJobsPage: page },
      '',
      page === 'college' ? '/college-programs' : page === 'jobs' ? '/careers' : page === 'thank-you' ? '/thank-you' : page === 'enquiry' ? '/enquiry' : page === 'uk-admissions' ? '/uk-admissions' : (['/college-programs', '/careers', '/thank-you', '/enquiry', '/uk-admissions'].includes(window.location.pathname.replace(/\/+$/, '')) ? '/' : window.location.href)
    )
  }, [page])

  useEffect(() => {
    const timer = window.setInterval(() => setCountdownNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  // Reset scroll position whenever an in-app page is opened (e.g. Enquiry).
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    document.documentElement.scrollTop = 0
    document.body.scrollTop = 0
  }, [page])

  useEffect(() => {
    let active = true

    // Never let a stalled auth request keep the public website on its loading screen.
    const authFallback = window.setTimeout(() => {
      if (active) setLoading(false)
    }, 8000)

    const isAdminSession = value => value?.user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
    supabase.auth.getSession()
      .then(async ({ data }) => {
        if (!active) return
        const restoredSession = data?.session ?? null
        if (isAdminSession(restoredSession) && !adminLoginAllowed.current) {
          // Reloads must not restore admin access. Revoke this browser's session only.
          await supabase.auth.signOut({ scope: 'local' })
          if (active) setSession(null)
          return
        }
        if (active) setSession(restoredSession)
      })
      .catch(error => {
        console.error('APX auth session check failed:', error)
        if (active) setSession(null)
      })
      .finally(() => {
        window.clearTimeout(authFallback)
        if (active) setLoading(false)
      })

    const { data: listener } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (!active) return
      if (isAdminSession(newSession) && !adminLoginAllowed.current) {
        // Never show the admin UI for a persisted or cross-tab session.
        setSession(null)
        setRole('')
        return
      }
      if (event === 'SIGNED_OUT') {
        adminLoginAllowed.current = false
        setRole('')
        setFinanceUnlocked(false)
      }
      setSession(newSession)
    })

    return () => {
      active = false
      window.clearTimeout(authFallback)
      listener.subscription.unsubscribe()
    }
  }, [])

  // Temporary: inactivity auto-logout is disabled while APX admin workflows are being completed.
  // Refresh the same database when another connected APX client saves a record.
  useEffect(() => {
    if (role !== 'admin' || !session?.user?.id) return
    let timer
    const refresh = () => {
      clearTimeout(timer)
      timer = setTimeout(() => { if (document.visibilityState === 'visible') loadAdmin({ silent:true }) }, 700)
    }
    const tables=['training_students','training_payments','training_attendance','course_enquiries','apx_uk_cases','apx_uk_payments','jobs','job_applications','apx_colleges','apx_college_workshops','apx_workshop_registrations','apx_staff_employees','apx_staff_payslips','apx_finance_expenses','apx_company_empanelments','apx_training_activity','apx_recycle_bin']
    let channel = supabase.channel('apx-admin-live-'+session.user.id)
    tables.forEach(table=>{ channel=channel.on('postgres_changes',{event:'*',schema:'public',table},refresh) })
    channel.subscribe()
    const interval=setInterval(refresh,60000)
    window.addEventListener('focus',refresh)
    return ()=>{clearTimeout(timer);clearInterval(interval);window.removeEventListener('focus',refresh);supabase.removeChannel(channel)}
  },[role,session?.user?.id])

  useEffect(() => {
    loadJobs()
  }, [])

  useEffect(() => {
    if (!session?.user) {
      setRole('')
      return
    }
    identifyUser(session.user)
  }, [session?.user?.id])

  // Covers every in-app public page transition, not just the sidebar button.
  useEffect(() => {
    if (role === 'admin' && page !== 'admin') void logout()
  }, [role, page])

  async function identifyUser(user) {
    if (user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
      if (!adminLoginAllowed.current) return
      const { data, error } = await supabase.from('app_admins')
        .select('user_id').eq('user_id', user.id).maybeSingle()
      if (!adminLoginAllowed.current) return
      if (error || !data) {
        await logout()
        notice('Mee account ki Admin access ledu. APX administrator ni contact cheyyandi.', true)
        return
      }
      setRole('admin')
      setPage('admin')
      await loadAdmin()
      return
    }

    const { data: staffAccount, error: staffAccountError } = await supabase.from('apx_staff_accounts')
      .select('user_id,email,is_active').eq('user_id', user.id).maybeSingle()
    if (staffAccountError) {
      notice('Staff access check failed. Please try again.', true)
      return
    }
    if (staffAccount?.is_active) {
      setRole('staff')
      setPage('staff')
      await loadStaffData()
      return
    }

    const [candidateResult, companyResult, recruiterResult] = await Promise.all([
      supabase.from('candidate_profiles').select('*').eq('user_id', user.id).maybeSingle(),
      supabase.from('company_profiles').select('*').eq('user_id', user.id).maybeSingle(),
      supabase.from('recruiter_profiles').select('*').eq('user_id', user.id).maybeSingle()
    ])
    if (candidateResult.error || companyResult.error || recruiterResult.error) {
      notice('Account details load avvaledu. Please try login again.', true)
      return
    }

    if (recruiterResult.data?.is_active) {
      setRole('recruiter')
      setPage('recruiter')
      await loadRecruiter(recruiterResult.data)
      return
    }
    if (candidateResult.data) {
      setCandidate({
        full_name: candidateResult.data.full_name || '',
        mobile: candidateResult.data.mobile || '',
        email: candidateResult.data.email || user.email || '',
        qualification: candidateResult.data.qualification || '',
        skills: candidateResult.data.skills || '',
        preferred_location: candidateResult.data.preferred_location || '',
        resume_url: candidateResult.data.resume_url || ''
      })
      setRole('candidate')
      setPage('candidate')
      await loadCandidate(user.id)
      return
    }
    if (companyResult.data) {
      setCompany({
        company_name: companyResult.data.company_name || '',
        contact_person: companyResult.data.contact_person || '',
        official_email: companyResult.data.official_email || user.email || '',
        mobile: companyResult.data.mobile || '',
        location: companyResult.data.location || ''
      })
      setRole('company')
      setPage('company')
      await loadCompany(user.id)
      return
    }

    const metadata = user.user_metadata || {}
    if (metadata.role === 'candidate') {
      const { error } = await supabase.from('candidate_profiles').upsert({
        user_id: user.id,
        full_name: metadata.full_name || user.email || 'Candidate',
        mobile: metadata.mobile || '',
        email: user.email
      })
      if (!error) {
        setCandidate({
          full_name: metadata.full_name || '',
          mobile: metadata.mobile || '',
          email: user.email || '',
          qualification: '',
          skills: '',
          preferred_location: '',
          resume_url: ''
        })
        setRole('candidate')
        setPage('candidate')
        await loadCandidate(user.id)
        return
      }
    } else if (metadata.role === 'company') {
      const { error } = await supabase.from('company_profiles').upsert({
        user_id: user.id,
        company_name: metadata.company_name || metadata.full_name || 'Company',
        contact_person: metadata.full_name || '',
        official_email: user.email,
        mobile: metadata.mobile || ''
      })
      if (!error) {
        setCompany({
          company_name: metadata.company_name || metadata.full_name || '',
          contact_person: metadata.full_name || '',
          official_email: user.email || '',
          mobile: metadata.mobile || '',
          location: ''
        })
        setRole('company')
        setPage('company')
        await loadCompany(user.id)
        return
      }
    }

    await supabase.auth.signOut()
    setSession(null)
    setRole('')
    setPage('home')
    notice('Candidate or Company profile dorakaledu. Please register again or contact APX.', true)
  }

  async function register(e) {
    e.preventDefault()

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { role: authRole, full_name: name, mobile, company_name: companyName } }
    })

    if (error) return notice(error.message, true)

    if (!data.session || !data.user) {
      notice('Registration successful. Email confirmation avasaram unte email verify chesi login avvandi.')
      setAuthMode('login')
      return
    }

    if (authRole === 'candidate') {
      const result = await supabase.from('candidate_profiles').upsert({
        user_id: data.user.id, full_name: name, mobile, email
      })
      if (result.error) return notice(result.error.message, true)
    } else {
      const result = await supabase.from('company_profiles').upsert({
        user_id: data.user.id,
        company_name: companyName,
        contact_person: name,
        official_email: email,
        mobile
      })
      if (result.error) return notice(result.error.message, true)
    }

    notice('Account created successfully.')
  }

  async function staffSetup(e) {
    e.preventDefault()
    const normalizedEmail = email.trim().toLowerCase()
    if (normalizedEmail !== 'apx.hr@outlook.com') return notice('Ee staff account kosam approved email maatrame use cheyyali.', true)
    if (password.length < 8) return notice('Password minimum 8 characters undali.', true)
    const { data, error } = await supabase.auth.signUp({ email: normalizedEmail, password })
    if (error) return notice(error.message, true)
    if (data.session) {
      notice('Staff account ready. Students and Attendance access open avuthundi.')
    } else {
      notice('Account request successful. Email verification complete chesi login avvandi.')
      setAuthMode('login')
    }
  }

  async function login(e) {
    e.preventDefault()
    const normalizedEmail = email.trim().toLowerCase()
    // Wait for any prior sign-out before accepting new credentials.
    if (adminLogoutPending.current) await adminLogoutPending.current
    adminLoginAllowed.current = normalizedEmail === ADMIN_EMAIL.toLowerCase()
    const { error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password
    })

    if (error) {
      adminLoginAllowed.current = false
      notice(error.message, true)
      return
    }

    setPassword('')
    notice('Login successful.')
  }

  async function logout() {
    if (adminLogoutPending.current) return adminLogoutPending.current
    const isAdmin = adminLoginAllowed.current || role === 'admin' || session?.user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
    adminLoginAllowed.current = false
    setSession(null)
    setRole('')
    setPage('home')
    setPassword('')
    setFinanceUnlocked(false)
    setFinancePassword('')
    setFinanceNewPassword('')
    setFinanceConfirmPassword('')
    setFinanceChangeOpen(false)
    setAdminPasswordForm({ password:'', confirm:'' })
    idCardRequest.current += 1
    setIdCardForm(null)
    setIdCardLoading(false)
    setIdCardSaving(false)
    setIdCardSaved(false)
    setDashboardSection('Dashboard')
    setDashboardSearch('')
    // 'local' leaves other devices (including the APX mobile app) signed in.
    const task = supabase.auth.signOut(isAdmin ? { scope: 'local' } : undefined)
      .then(({ error }) => {
        if (error) notice('Signed out of the portal. Please reconnect to complete session revocation.', true)
        else notice('Logged out.')
      })
      .catch(() => notice('Signed out of the portal. Please reconnect to complete session revocation.', true))
      .finally(() => { adminLogoutPending.current = null })
    adminLogoutPending.current = task
    return task
  }

  async function loadJobs() {
    const { data, error } = await supabase.from('jobs')
      .select('*').eq('status', 'active').order('created_at', { ascending: false })

    if (error) return

    const ids = [...new Set((data || []).map(j => j.company_user_id).filter(Boolean))]
    let companyRows = []

    if (ids.length) {
      const result = await supabase.from('company_profiles')
        .select('user_id,company_name').in('user_id', ids)
      companyRows = result.data || []
    }

    setJobs((data || []).map(j => ({
      ...j,
      company_name: 'We Are Hiring'
    })))
  }

  async function loadCandidate(userId) {
    const [a, s, n, i] = await Promise.all([
      supabase.from('job_applications').select('*, jobs(title, location)')
        .eq('candidate_user_id', userId).order('created_at', { ascending: false }),
      supabase.from('saved_jobs').select('*, jobs(title, location)').eq('candidate_user_id', userId),
      supabase.from('user_notifications').select('*')
        .eq('user_id', userId).order('created_at', { ascending: false }),
      supabase.from('interview_schedules').select('*')
        .eq('candidate_user_id', userId).order('scheduled_at', { ascending: true })
    ])
    setApplications(a.data || [])
    setSavedJobs(s.data || [])
    setNotifications(n.data || [])
    setInterviewSchedules(i.data || [])
  }

  async function loadCompany(userId) {
    const [j, n, i] = await Promise.all([
      supabase.from('jobs').select('*')
        .eq('company_user_id', userId).order('created_at', { ascending: false }),
      supabase.from('user_notifications').select('*')
        .eq('user_id', userId).order('created_at', { ascending: false }),
      supabase.from('interview_schedules').select('*')
        .eq('company_user_id', userId).order('scheduled_at', { ascending: true })
    ])
    setMyJobs(j.data || [])
    setNotifications(n.data || [])
    setInterviewSchedules(i.data || [])
    await loadApplicants(j.data || [])
  }

  async function loadApplicants(companyJobs) {
    const ids = companyJobs.map(j => j.id)
    if (!ids.length) {
      setApplicants([])
      return
    }

    const { data: apps } = await supabase.from('job_applications')
      .select('*').in('job_id', ids).order('created_at', { ascending: false })

    const candidateIds = [...new Set((apps || []).map(a => a.candidate_user_id))]
    let profiles = []

    if (candidateIds.length) {
      const result = await supabase.from('candidate_profiles')
        .select('*').in('user_id', candidateIds)
      profiles = result.data || []
    }

    setApplicants((apps || []).map(a => ({
      ...a,
      candidate: profiles.find(p => p.user_id === a.candidate_user_id),
      job: companyJobs.find(j => j.id === a.job_id)
    })))
  }

  async function loadRecruiter(recruiter) {
    const { data: recruiterJobs } = await supabase.from('jobs')
      .select('*').eq('company_user_id', recruiter.company_user_id)

    setMyJobs(recruiterJobs || [])
    await loadApplicants(recruiterJobs || [])

    const [n, i] = await Promise.all([
      supabase.from('user_notifications').select('*').eq('user_id', recruiter.user_id)
        .order('created_at', { ascending: false }),
      supabase.from('interview_schedules').select('*').eq('company_user_id', recruiter.company_user_id)
        .order('scheduled_at', { ascending: true })
    ])
    setNotifications(n.data || [])
    setInterviewSchedules(i.data || [])
  }

  async function loadStaffData() {
    const [studentsResult, attendanceResult] = await Promise.all([
      supabase.from('training_students').select('*').order('created_at', { ascending: false }),
      supabase.from('training_attendance').select('*').order('attendance_date', { ascending: false })
    ])
    if (studentsResult.error || attendanceResult.error) {
      notice(studentsResult.error?.message || attendanceResult.error?.message || 'Staff data load failed.', true)
      return
    }
    setTrainingStudents(studentsResult.data || [])
    setTrainingAttendance(attendanceResult.data || [])
  }

  async function loadAdmin({ silent = false } = {}) {
    setAdminLoading(true)
    try {
      const results = await Promise.all([
        supabase.from('candidate_profiles').select('*', { count: 'exact', head: true }),
        supabase.from('company_profiles').select('*', { count: 'exact', head: true }),
        supabase.from('jobs').select('*', { count: 'exact', head: true }),
        supabase.from('job_applications').select('*', { count: 'exact', head: true }),
        supabase.from('course_enquiries').select('*').order('created_at', { ascending: false }),
        supabase.from('jobs').select('*').order('created_at', { ascending: false }),
        supabase.from('company_profiles').select('*').order('created_at', { ascending: false }),
        supabase.from('candidate_profiles').select('*').order('created_at', { ascending: false }),
        supabase.from('job_applications').select('*').order('created_at', { ascending: false }),
        supabase.from('training_students').select('*').order('created_at', { ascending: false }),
        supabase.from('apx_training_batches').select('*').order('created_at', { ascending: false }),
        supabase.from('training_payments').select('*').order('payment_date', { ascending: false }),
        supabase.from('training_attendance').select('*').order('attendance_date', { ascending: false }),
        supabase.from('apx_finance_expenses').select('*').order('expense_date', { ascending: false }),
        supabase.from('apx_demo_sessions').select('*').order('demo_date', { ascending: false }),
        supabase.from('apx_recycle_bin').select('*').is('restored_at', null).order('deleted_at', { ascending: false }),
        supabase.from('apx_colleges').select('*').order('college_name', { ascending: true }),
        supabase.from('apx_college_workshops').select('*').order('event_date', { ascending: false }),
        supabase.from('apx_workshop_registrations').select('*').order('created_at', { ascending: false }),
        supabase.from('apx_training_activity').select('*').order('changed_at', { ascending: false }).limit(40),
        supabase.from('apx_internal_vacancies').select('*').order('created_at', { ascending: false }),
        supabase.from('apx_company_empanelments').select('*').order('submitted_at', { ascending: false }),
        supabase.from('apx_staff_employees').select('*').order('created_at', { ascending: false }),
        supabase.from('apx_staff_payslips').select('*').order('salary_month', { ascending: false }),
        supabase.from('apx_staff_attendance').select('*').order('attendance_date', { ascending: false }),
        supabase.from('apx_staff_leave_requests').select('*').order('created_at', { ascending: false }),
        supabase.from('apx_staff_performance').select('*').order('review_date', { ascending: false }),
        supabase.from('apx_staff_documents').select('*').order('submitted_at', { ascending: false }),
        supabase.from('apx_staff_offer_letters').select('*').order('issued_on', { ascending: false }),
        supabase.from('apx_placement_records').select('*').order('created_at', { ascending: false })
      ])
      const [c, co, j, a, e, jobData, companyData, candidateData, applicationData, trainingStudentData, trainingBatchData, trainingPaymentData, trainingAttendanceData, financeExpenseData, demoSessionData, recycleBinData, collegeData, collegeWorkshopData, workshopRegistrationData, trainingActivityData, vacancyData, empanelmentData, staffEmployeeData, staffPayslipData, staffAttendanceData, staffLeaveData, staffPerformanceData, staffDocumentData, staffOfferData, placementData] = results
      const failed = results.find(result => result.error)
      if (failed) {
        notice(`Admin dashboard data load failed: ${failed.error.message}`, true, false)
        return
      }

      setAdminStats({
        candidates: c.count ?? 0,
        companies: co.count ?? 0,
        jobs: j.count ?? 0,
        applications: a.count ?? 0
      })
      setEnquiries(e.data || [])
      const {data: hiringSources} = await supabase.from('apx_job_sources').select('job_id,employer_name')
      const sourcesById = new Map((hiringSources || []).map(row => [row.job_id,row.employer_name]))
      setAllJobs((jobData.data || []).map(job => sourcesById.has(job.id) ? {...job,sourceEmployer:sourcesById.get(job.id) || 'Employer pending'} : job))
      setCompanies(companyData.data || [])
      setAdminCandidates(candidateData.data || [])
      setAdminApplications(applicationData.data || [])
      setTrainingStudents(trainingStudentData.data || [])
      setTrainingBatches(trainingBatchData.data || [])
      setTrainingPayments(trainingPaymentData.data || [])
      setTrainingAttendance(trainingAttendanceData.data || [])
      setFinanceExpenses(financeExpenseData.data || [])
      setDemoSessions(demoSessionData.data || [])
      setRecycleBin(recycleBinData.data || [])
      setColleges(collegeData.data || [])
      setCollegeWorkshops(collegeWorkshopData.data || [])
      setWorkshopRegistrations(workshopRegistrationData.data || [])
      setTrainingActivity(trainingActivityData.data || [])
      setInternalVacancies(vacancyData.data || [])
      setCompanyEmpanelments(empanelmentData.data || [])
      setStaffEmployees(staffEmployeeData.data || [])
      setStaffPayslips(staffPayslipData.data || [])
      setStaffAttendance(staffAttendanceData.data || [])
      setStaffLeaves(staffLeaveData.data || [])
      setStaffPerformance(staffPerformanceData.data || [])
      setStaffDocuments(staffDocumentData.data || [])
      setStaffOffers(staffOfferData.data || [])
      setPlacementRecords(placementData.data || [])
      const [ukCaseData, ukPaymentData] = await Promise.all([
        supabase.from('apx_uk_cases').select('*').order('created_at',{ascending:false}),
        supabase.from('apx_uk_payments').select('*').order('payment_date',{ascending:false})
      ])
      if (!ukCaseData.error) setUkCases(ukCaseData.data || [])
      if (!ukPaymentData.error) setUkPayments(ukPaymentData.data || [])
      if (ukCaseData.error || ukPaymentData.error) {
        notice('UK workspace data could not be refreshed. Existing India records are available.',true,false)
        return
      }
      if (!silent) notice('Dashboard refreshed successfully.')
    } catch (error) {
      notice(`Admin dashboard refresh failed: ${error.message || 'Please try again.'}`, true, false)
    } finally {
      setAdminLoading(false)
    }
  }

  async function saveStaffAttendance(e) {
    e.preventDefault()
    if (!staffHRMSForm.employee_id) return notice('Select an employee first.', true)
    const payload = { employee_id: staffHRMSForm.employee_id, attendance_date: staffHRMSForm.attendance_date, status: staffHRMSForm.status, check_in: staffHRMSForm.check_in || null, check_out: staffHRMSForm.check_out || null, notes: staffHRMSForm.notes || null, marked_by: session.user.id, updated_at: new Date().toISOString() }
    const existing = await supabase.from('apx_staff_attendance').select('id').eq('employee_id', payload.employee_id).eq('attendance_date', payload.attendance_date).maybeSingle()
    if (existing.error) return notice(existing.error.message, true)
    const result = existing.data ? await supabase.from('apx_staff_attendance').update(payload).eq('id', existing.data.id) : await supabase.from('apx_staff_attendance').insert(payload)
    if (result.error) return notice(result.error.message, true)
    notice('Staff attendance saved.')
    await loadAdmin({ silent: true })
  }

  async function submitStaffLeave(e) {
    e.preventDefault()
    if (!staffLeaveForm.employee_id || !staffLeaveForm.start_date || !staffLeaveForm.end_date) return notice('Complete employee and leave dates.', true)
    const { error } = await supabase.from('apx_staff_leave_requests').insert({ ...staffLeaveForm, reason: staffLeaveForm.reason || null })
    if (error) return notice(error.message, true)
    notice('Leave request saved.')
    await loadAdmin({ silent: true })
  }

  async function reviewStaffLeave(id, status) {
    const { error } = await supabase.from('apx_staff_leave_requests').update({ status, reviewed_by: session.user.id, reviewed_at: new Date().toISOString() }).eq('id', id)
    if (error) return notice(error.message, true)
    notice('Leave request ' + status.toLowerCase() + '.')
    await loadAdmin({ silent: true })
  }

  async function saveStaffPerformance(e) {
    e.preventDefault()
    if (!staffPerformanceForm.employee_id) return notice('Select an employee first.', true)
    const { error } = await supabase.from('apx_staff_performance').insert({ ...staffPerformanceForm, rating: Number(staffPerformanceForm.rating), created_by: session.user.id })
    if (error) return notice(error.message, true)
    notice('Performance review saved.')
    await loadAdmin({ silent: true })
  }

  async function uploadStaffDocument(e) {
    e.preventDefault()
    const file = e.currentTarget.elements.staff_document_file?.files?.[0]
    if (!staffDocumentForm.employee_id || !file) return notice('Select employee and document file.', true)
    if (file.size > 10 * 1024 * 1024 || !['application/pdf','image/jpeg','image/png'].includes(file.type)) return notice('Only PDF, JPG or PNG files up to 10 MB are allowed.', true)
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
    const path = staffDocumentForm.employee_id + '/' + crypto.randomUUID() + '_' + safeName
    const uploaded = await supabase.storage.from('apx-staff-documents').upload(path, file, { contentType: file.type, upsert: false })
    if (uploaded.error) return notice(uploaded.error.message, true)
    const { error } = await supabase.from('apx_staff_documents').insert({ employee_id: staffDocumentForm.employee_id, document_type: staffDocumentForm.document_type, file_name: file.name, storage_path: path, mime_type: file.type, file_size: file.size, created_by: session.user.id })
    if (error) {
      await supabase.storage.from('apx-staff-documents').remove([path])
      return notice(error.message, true)
    }
    e.currentTarget.reset()
    notice('Staff document uploaded securely.')
    await loadAdmin({ silent: true })
  }

  async function openStaffPrivateFile(bucket, path) {
    const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, 60)
    if (error) return notice(error.message, true)
    window.open(data.signedUrl, '_blank', 'noopener,noreferrer')
  }

  async function reviewStaffDocument(id, status) {
    const { error } = await supabase.from('apx_staff_documents').update({ status, reviewed_by: session.user.id, reviewed_at: new Date().toISOString() }).eq('id', id)
    if (error) return notice(error.message, true)
    notice('Document marked ' + status.toLowerCase() + '.')
    await loadAdmin({ silent: true })
  }

  async function uploadStaffOffer(e) {
    e.preventDefault()
    const formElement = e.currentTarget
    if (staffOfferSaving) return
    const file = formElement.elements.namedItem('staff_offer_file')?.files?.[0]
    if (!staffOfferForm.employee_id || !file) return notice('Select employee and offer letter PDF.', true)
    if (file.type !== 'application/pdf' || file.size > 10 * 1024 * 1024) return notice('Offer letter must be a PDF up to 10 MB.', true)

    setStaffOfferSaving(true)
    const path = staffOfferForm.employee_id + '/' + crypto.randomUUID() + '_' + file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
    try {
      const uploaded = await supabase.storage.from('apx-staff-documents').upload(path, file, {
        contentType: 'application/pdf',
        upsert: false
      })
      if (uploaded.error) throw new Error('PDF upload failed: ' + uploaded.error.message)

      const payload = {
        employee_id: staffOfferForm.employee_id,
        letter_type: staffOfferForm.letter_type,
        issued_on: staffOfferForm.issued_on || null,
        notes: staffOfferForm.notes?.trim() || null,
        file_name: file.name,
        storage_path: path,
        created_by: session.user.id,
        status: 'Released'
      }
      const saved = await supabase.from('apx_staff_offer_letters').insert(payload).select('id').single()
      if (saved.error) {
        await supabase.storage.from('apx-staff-documents').remove([path])
        throw new Error('Offer letter record could not be saved: ' + saved.error.message)
      }

      formElement.reset()
      setStaffOfferForm({
        employee_id: '',
        letter_type: 'Offer Letter',
        issued_on: new Date().toISOString().slice(0, 10),
        notes: ''
      })
      notice('Offer letter issued and saved successfully.')
      await loadAdmin({ silent: true })
    } catch (error) {
      console.error('APX offer letter issue failed:', error)
      notice(error?.message || 'Offer letter could not be issued. Please try again.', true, false)
    } finally {
      setStaffOfferSaving(false)
    }
  }

  async function deleteStaffOffer(offer) {
    const employeeName = staffEmployees.find(employee => employee.id === offer.employee_id)?.full_name || 'this employee'
    if (!window.confirm(`Delete the ${offer.letter_type} for ${employeeName}? This also removes the stored PDF.`)) return
    try {
      const removed = await supabase.storage.from('apx-staff-documents').remove([offer.storage_path])
      if (removed.error) throw new Error('PDF could not be deleted: ' + removed.error.message)
      const deleted = await supabase.from('apx_staff_offer_letters').delete().eq('id', offer.id)
      if (deleted.error) throw new Error('Offer letter record could not be deleted: ' + deleted.error.message)
      notice('Offer letter deleted successfully.')
      await loadAdmin({ silent: true })
    } catch (error) {
      console.error('APX offer letter delete failed:', error)
      notice(error?.message || 'Offer letter could not be deleted. Please try again.', true, false)
    }
  }

  async function addStaffEmployee(e) {
    e.preventDefault()
    if (!staffEmployeeForm.full_name.trim()) return notice('Employee name enter cheyyandi.', true)
    const payload = {
      ...staffEmployeeForm,
      employee_code: staffEmployeeForm.employee_code.trim() || null,
      full_name: staffEmployeeForm.full_name.trim(),
      mobile: staffEmployeeForm.mobile.trim() || null,
      email: staffEmployeeForm.email.trim().toLowerCase() || null,
      designation: staffEmployeeForm.designation.trim() || null,
      department: staffEmployeeForm.department.trim() || null,
      hours_per_day: staffEmployeeForm.hours_per_day === '' ? null : Number(staffEmployeeForm.hours_per_day),
      monthly_salary: Number(staffEmployeeForm.monthly_salary || 0),
      total_hours_month: Number(staffEmployeeForm.total_hours_month || 0),
      salary_month: staffEmployeeForm.salary_month || null,
      salary_paid_date: staffEmployeeForm.salary_paid_date || null,
      joining_date: staffEmployeeForm.joining_date || null,
      duty_start_time: staffEmployeeForm.duty_start_time || null,
      duty_end_time: staffEmployeeForm.duty_end_time || null,
      notes: staffEmployeeForm.notes || null,
      created_by: session.user.id
    }
    const { error } = await supabase.from('apx_staff_employees').insert(payload)
    if (error) return notice(error.message, true)
    setStaffEmployeeForm({ employee_code: '', full_name: '', mobile: '', email: '', designation: '', department: '', joining_date: new Date().toISOString().slice(0,10), duty_start_time: '09:00', duty_end_time: '18:00', hours_per_day: '8', monthly_salary: '', total_hours_month: '0', salary_month: new Date().toISOString().slice(0,7)+'-01', salary_paid_date: '', salary_status: 'Pending', employment_status: 'Active', notes: '' })
    notice('Employee added successfully.')
    await loadAdmin({ silent: true })
  }

  async function updateStaffEmployee(id, field, value) {
    const { error } = await supabase.from('apx_staff_employees').update({ [field]: value, updated_at: new Date().toISOString() }).eq('id', id)
    if (error) return notice(error.message, true)
    notice('Employee details updated.')
    await loadAdmin({ silent: true })
  }

  useEffect(() => {
    if(role==='admin')return
    idCardRequest.current += 1
    setIdCardForm(null)
    setIdCardLoading(false)
    setIdCardSaving(false)
    setIdCardSaved(false)
  }, [role])

  async function openEmployeeIdCard(employeeId) {
    if (role !== 'admin') return
    setIdCardSaving(false)
    const request=++idCardRequest.current
    setExpandedAdminCard('ID Cards')
    setIdCardSaved(false)
    const employee=staffEmployees.find(item=>item.id===employeeId)
    if (!employee) { setIdCardForm(null);setIdCardLoading(false);return }
    setIdCardForm({employee_id:employee.id,display_name:employee.full_name||'',designation:employee.designation||'',photo_data:null,photo_zoom:1,photo_position:35,valid_until:''})
    setIdCardLoading(true)
    const {data,error}=await supabase.from('apx_employee_id_cards').select('employee_id,display_name,designation,photo_data,photo_zoom,photo_position,valid_until').eq('employee_id',employee.id).maybeSingle()
    if(request!==idCardRequest.current||!adminLoginAllowed.current)return
    setIdCardLoading(false)
    if(error){setIdCardForm(null);return notice('Could not load the private ID card: '+error.message,true)}
    if(data){setIdCardForm({...data,valid_until:data.valid_until||''});setIdCardSaved(true)}
  }

  function changeIdCard(field,value) {
    if(idCardSaving)return
    setIdCardForm(previous=>previous?{...previous,[field]:value}:previous)
    setIdCardSaved(false)
  }

  function selectIdCardPhoto(e) {
    if(idCardSaving)return
    const selectedFile=e.target.files?.[0]
    if(!selectedFile)return
    if(!['image/jpeg','image/png','image/webp'].includes(selectedFile.type)||selectedFile.size>1000000)return notice('Choose a JPG, PNG or WebP photo under 1 MB.',true)
    const request=idCardRequest.current
    const reader=new FileReader()
    reader.onload=()=>{if(request===idCardRequest.current&&adminLoginAllowed.current){setIdCardForm(previous=>previous?{...previous,photo_data:String(reader.result),photo_zoom:1,photo_position:35}:previous);setIdCardSaved(false)}}
    reader.onerror=()=>notice('Photo could not be read. Please choose another image.',true)
    reader.readAsDataURL(selectedFile)
  }

  async function saveEmployeeIdCard(e) {
    e.preventDefault()
    if(role!=='admin'||!idCardForm||idCardLoading||idCardSaving)return
    const employee=staffEmployees.find(item=>item.id===idCardForm.employee_id)
    if(!employee?.employee_code)return notice('Assign an employee code in HRMS before saving an ID card.',true)
    if(employee.employment_status==='Inactive')return notice('Inactive employees cannot be issued a new ID card.',true)
    if(!idCardForm.display_name.trim()||!idCardForm.designation.trim())return notice('Enter the employee name and designation.',true)
    const request=idCardRequest.current
    setIdCardSaving(true)
    try {
      const payload={employee_id:employee.id,display_name:idCardForm.display_name.trim(),designation:idCardForm.designation.trim(),photo_data:idCardForm.photo_data||null,photo_zoom:Number(idCardForm.photo_zoom)||1,photo_position:Number(idCardForm.photo_position??35),valid_until:idCardForm.valid_until||null,updated_at:new Date().toISOString()}
      const {error}=await supabase.from('apx_employee_id_cards').upsert(payload,{onConflict:'employee_id'})
      if(request!==idCardRequest.current||!adminLoginAllowed.current)return
      if(error)return notice(error.message,true)
      setIdCardSaved(true);notice('Employee ID card saved privately.')
    }finally{if(request===idCardRequest.current)setIdCardSaving(false)}
  }

  function printEmployeeIdCard() {
    if(role!=='admin'||!idCardSaved||idCardLoading||idCardSaving)return
    const employee=staffEmployees.find(item=>item.id===idCardForm?.employee_id)
    if(!employee?.employee_code||employee.employment_status==='Inactive')return notice('Select an active employee with an employee code.',true)
    const preview=document.getElementById('apx-employee-id-print')
    if(!preview)return notice('ID card preview is unavailable.',true)
    const printWindow=window.open('','_blank','width=760,height=650')
    if(!printWindow)return notice('Please allow pop-ups to print or save your ID card as PDF.',true)
    const snapshot=preview.cloneNode(true)
    snapshot.querySelectorAll('img').forEach(img=>{if(img.getAttribute('src')?.startsWith('/'))img.src=new URL(img.getAttribute('src'),window.location.origin).href})
    printWindow.document.open()
    printWindow.document.write('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>APX Employee ID Card</title><style>'+employeeIdCardCss+'</style></head><body>'+snapshot.outerHTML+'</body></html>')
    printWindow.document.close()
    const images=Array.from(printWindow.document.images)
    Promise.all(images.map(img=>img.complete?Promise.resolve():new Promise(resolve=>{img.onload=resolve;img.onerror=resolve}))).then(()=>{printWindow.focus();printWindow.print()})
  }

  function EmployeeIdWorkspace() {
    const employee=staffEmployees.find(item=>item.id===idCardForm?.employee_id)
    return <div className="hrms-card"><style>{employeeIdCardCss}</style><div className="apx-workspace-toolbar"><h3>Employee ID Cards</h3><span className="hrms-muted">Private APX admin workspace</span></div>
      <label>Employee<select disabled={idCardSaving} value={idCardForm?.employee_id||''} onChange={e=>openEmployeeIdCard(e.target.value)}><option value="">Choose an employee</option>{[...staffEmployees].sort((a,b)=>String(a.employee_code||a.full_name).localeCompare(String(b.employee_code||b.full_name))).map(item=><option key={item.id} value={item.id}>{item.employee_code?item.employee_code+' · ':''}{item.full_name}</option>)}</select></label>
      {idCardLoading?<p className="hrms-muted">Loading private ID card…</p>:employee&&idCardForm?<><form className="apx-id-workspace-form" onSubmit={saveEmployeeIdCard}>
        <label>Employee code<input readOnly value={employee.employee_code||'Not assigned'}/></label>
        <label>Name on card<input required maxLength="120" value={idCardForm.display_name} onChange={e=>changeIdCard('display_name',e.target.value)}/></label>
        <label>Designation<input required maxLength="120" value={idCardForm.designation} onChange={e=>changeIdCard('designation',e.target.value)}/></label>
        <label>Valid until (optional)<input type="date" value={idCardForm.valid_until||''} onChange={e=>changeIdCard('valid_until',e.target.value)}/></label>
        <label>Employee photo (JPG / PNG / WebP)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={selectIdCardPhoto}/></label>
        {idCardForm.photo_data&&<><label>Photo zoom<input type="range" min="1" max="3" step=".05" value={idCardForm.photo_zoom} onChange={e=>changeIdCard('photo_zoom',Number(e.target.value))}/></label><label>Photo vertical position<input type="range" min="0" max="100" value={idCardForm.photo_position} onChange={e=>changeIdCard('photo_position',Number(e.target.value))}/></label></>}
        <div className="apx-id-full apx-id-actions"><button type="submit" className="apx-train-primary" disabled={idCardSaving||!employee.employee_code||employee.employment_status==='Inactive'}>{idCardSaving?'Saving…':'Save ID Card'}</button><button type="button" className="apx-admin-back" disabled={!idCardSaved||idCardSaving||employee.employment_status==='Inactive'} onClick={printEmployeeIdCard}>Print / Save PDF</button>{idCardSaved&&<span className="hrms-muted">Saved</span>}{idCardForm.photo_data&&<button type="button" className="apx-admin-back" onClick={()=>changeIdCard('photo_data',null)}>Remove Photo</button>}</div>
        {!employee.employee_code&&<p className="hrms-muted apx-id-full">Assign an employee code before issuing an ID card.</p>}
      </form><ApxEmployeeIdCard employee={employee} card={idCardForm}/></>:<p className="hrms-muted">Select an employee to automatically generate the front and back of their ID card.</p>}
    </div>
  }

  async function createStaffPayslip(e) {
    e.preventDefault()
    const employee = staffEmployees.find(x => x.id === payslipForm.employee_id)
    if (!employee) return notice('Select an employee first.', true)
    const basic = Number(payslipForm.basic_salary || 0)
    const allowances = Number(payslipForm.allowances || 0)
    const deductions = Number(payslipForm.deductions || 0)
    if (!payslipForm.salary_month || basic < 0 || allowances < 0 || deductions < 0 || deductions > basic + allowances) {
      return notice('Check salary month and salary amounts. Deductions cannot exceed gross salary.', true)
    }
    const gross = basic + allowances
    const payload = {
      employee_id: employee.id, employee_name: employee.full_name,
      employee_code: employee.employee_code || null, employee_email: employee.email || null,
      designation: employee.designation || null, department: employee.department || null,
      salary_month: payslipForm.salary_month, pay_period_start: payslipForm.pay_period_start || null,
      pay_period_end: payslipForm.pay_period_end || null,
      working_days: Number(payslipForm.working_days || 0), paid_days: Number(payslipForm.paid_days || 0),
      basic_salary: basic, allowances, deductions, gross_salary: gross, net_salary: gross - deductions,
      notes: payslipForm.notes || null, status: 'Draft', created_by: session.user.id, updated_at: new Date().toISOString()
    }
    const { error } = await supabase.from('apx_staff_payslips').upsert(payload, { onConflict: 'employee_id,salary_month' })
    if (error) return notice(error.message, true)
    notice('Payslip created and saved.')
    await loadAdmin({ silent: true })
  }

  function printStaffPayslip(p) {
    const w = window.open('', '_blank', 'width=850,height=900')
    if (!w) return notice('Allow pop-ups to print or save the payslip as PDF.', true)
    const safe = value => String(value ?? '—').replace(/[&<>"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]))
    const money = value => '₹' + Number(value || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    w.document.write(`<!doctype html><html><head><title>APX Payslip</title><style>body{font:14px Arial,sans-serif;color:#172033;padding:36px}.head{text-align:center;border-bottom:2px solid #243b64;padding-bottom:16px}.head h1{margin:0;color:#243b64}.muted{color:#64748b}.row{display:flex;justify-content:space-between;padding:10px;border-bottom:1px solid #e2e8f0}.total{font-size:18px;font-weight:bold;background:#f1f5f9}.meta{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:22px 0}.meta div{padding:10px;background:#f8fafc}@media print{button{display:none}}</style></head><body><div class="head"><img src="${window.location.origin}/apx-logo.svg" alt="APX" style="width:220px;max-width:70%;height:auto;display:block;margin:0 auto 8px"><p>Salary Payslip</p><b>${safe(p.salary_month?.slice(0,7))}</b></div><div class="meta"><div><b>Employee</b><br>${safe(p.employee_name)}</div><div><b>Employee ID</b><br>${safe(p.employee_code)}</div><div><b>Designation / Department</b><br>${safe(p.designation)} / ${safe(p.department)}</div><div><b>Email</b><br>${safe(p.employee_email)}</div><div><b>Pay Period</b><br>${safe(p.pay_period_start)} to ${safe(p.pay_period_end)}</div><div><b>Paid / Working Days</b><br>${safe(p.paid_days)} / ${safe(p.working_days)}</div></div><h3>Earnings & Deductions</h3><div class="row"><span>Basic Salary</span><b>${money(p.basic_salary)}</b></div><div class="row"><span>Allowances</span><b>${money(p.allowances)}</b></div><div class="row"><span>Gross Salary</span><b>${money(p.gross_salary)}</b></div><div class="row"><span>Deductions</span><b>− ${money(p.deductions)}</b></div><div class="row total"><span>Net Salary</span><b>${money(p.net_salary)}</b></div><p class="muted">Notes: ${safe(p.notes)}</p><p class="muted" style="margin-top:50px">Computer-generated payslip · APX</p><button onclick="window.print()">Print / Save as PDF</button></body></html>`)
    w.document.close()
    w.focus()
  }

  async function loadInternalVacancies(adminView = false) {
    let query = supabase.from('apx_internal_vacancies').select('*').order('created_at', { ascending: false })
    if (!adminView) query = query.eq('status', 'Open')
    const { data, error } = await query
    if (!error) setInternalVacancies(data || [])
    return { data, error }
  }

  async function addInternalVacancy(e) {
    e.preventDefault()
    if (!internalVacancyForm.title.trim()) return notice('Vacancy title enter cheyyandi.', true)
    const { error } = await supabase.from('apx_internal_vacancies').insert({
      ...internalVacancyForm,
      title: internalVacancyForm.title.trim(),
      posted_by: session.user.id,
      department: internalVacancyForm.department || null,
      location: internalVacancyForm.location || null,
      salary_range: internalVacancyForm.salary_range || null,
      description: internalVacancyForm.description || null,
      requirements: internalVacancyForm.requirements || null
    })
    if (error) return notice(error.message, true)
    setInternalVacancyForm({ title: '', department: '', employment_type: 'Full Time', location: '', salary_range: '', description: '', requirements: '', status: 'Open' })
    notice('APX vacancy published.')
    await loadAdmin({ silent: true })
  }

  async function updateInternalVacancy(id, status) {
    const { error } = await supabase.from('apx_internal_vacancies')
      .update({ status, updated_at: new Date().toISOString() }).eq('id', id)
    if (error) return notice(error.message, true)
    notice('Internal vacancy status updated.')
    await loadAdmin({ silent: true })
  }

  async function submitCompanyEmpanelment(e) {
    e.preventDefault()
    const payload = {
      ...companyEmpanelmentForm,
      company_name: companyEmpanelmentForm.company_name.trim(),
      contact_person: companyEmpanelmentForm.contact_person.trim(),
      official_email: companyEmpanelmentForm.official_email.trim().toLowerCase(),
      mobile: companyEmpanelmentForm.mobile.trim(),
      website: companyEmpanelmentForm.website || null,
      industry: companyEmpanelmentForm.industry || null,
      hiring_needs: companyEmpanelmentForm.hiring_needs || null
    }
    if (!payload.company_name || !payload.contact_person || !payload.official_email || !payload.mobile) {
      return notice('Company, contact person, email and mobile required.', true)
    }
    const { error } = await supabase.from('apx_company_empanelments').insert(payload)
    if (error) return notice(error.message, true)
    setCompanyEmpanelmentForm({ company_name: '', contact_person: '', official_email: '', mobile: '', website: '', industry: '', hiring_needs: '' })
    notice('Company empanelment request submitted. APX team will review it.')
    setPage('home')
  }

  async function updateCompanyEmpanelment(id, status) {
    const { error } = await supabase.from('apx_company_empanelments')
      .update({ status, reviewed_by: session.user.id, updated_at: new Date().toISOString() }).eq('id', id)
    if (error) return notice(error.message, true)
    notice('Company empanelment status updated.')
    await loadAdmin({ silent: true })
  }

  function cancelPlacementEdit() {
    setPlacementEditing(null)
    setPlacementForm({candidate_name:'',email:'',mobile:'',course_name:'',company_name:'',job_role:'',package_lpa:'',placement_status:'In Progress',interview_date:'',joining_date:'',notes:''})
  }
  function startPlacementEdit(p) {
    setPlacementEditing(p.id)
    setPlacementForm({candidate_name:p.candidate_name||'',email:p.email||'',mobile:p.mobile||'',course_name:p.course_name||'',company_name:p.company_name||'',job_role:p.job_role||'',package_lpa:p.package_lpa??'',placement_status:p.placement_status||'In Progress',interview_date:p.interview_date||'',joining_date:p.joining_date||'',notes:p.notes||''})
    window.scrollTo({top:0,behavior:'smooth'})
  }
  async function savePlacementRecord(e) {
    e.preventDefault()
    const payload = {
      ...placementForm,
      candidate_name: placementForm.candidate_name.trim(),
      email: placementForm.email.trim() || null,
      mobile: placementForm.mobile.trim() || null,
      course_name: placementForm.course_name.trim() || null,
      company_name: placementForm.company_name.trim() || null,
      job_role: placementForm.job_role.trim() || null,
      package_lpa: placementForm.package_lpa === '' ? null : Number(placementForm.package_lpa),
      interview_date: placementForm.interview_date || null,
      joining_date: placementForm.joining_date || null,
      notes: placementForm.notes.trim() || null,
      created_by: session.user.id,
      updated_at: new Date().toISOString()
    }
    if (!payload.candidate_name) return notice('Candidate name is required.', true)
    if (payload.package_lpa !== null && (!Number.isFinite(payload.package_lpa) || payload.package_lpa < 0)) return notice('Enter a valid package.', true)
    const {created_by,...updatePayload}=payload
    const query=placementEditing?supabase.from('apx_placement_records').update(updatePayload).eq('id',placementEditing):supabase.from('apx_placement_records').insert(payload)
    const {error}=await query.select('id').single()
    if(!error)setPlacementEditing(null)
    if (error) return notice(error.message, true)
    setPlacementForm({ candidate_name: '', email: '', mobile: '', course_name: '', company_name: '', job_role: '', package_lpa: '', placement_status: 'In Progress', interview_date: '', joining_date: '', notes: '' })
    notice('Placement record saved successfully.')
    await loadAdmin({ silent: true })
  }

  async function updatePlacementStatus(id, placement_status) {
    const { error } = await supabase.from('apx_placement_records').update({ placement_status, updated_at: new Date().toISOString() }).eq('id', id)
    if (error) return notice(error.message, true)
    notice('Placement status updated.')
    await loadAdmin({ silent: true })
  }

  async function deletePlacementRecord(id) {
    if (!window.confirm('Delete this placement record?')) return
    const { error } = await supabase.from('apx_placement_records').delete().eq('id', id)
    if (error) return notice(error.message, true)
    notice('Placement record deleted.')
    await loadAdmin({ silent: true })
  }

  async function addTrainingStudent(e) {
    e.preventDefault()
    const payload = {
      ...trainingStudentForm,
      training_category: trainingStudentForm.training_category,
      course_fee: Number(trainingStudentForm.course_fee),
      email: trainingStudentForm.email || null,
      batch_name: trainingStudentForm.batch_name || null,
      training_start_date: trainingStudentForm.training_start_date || null,
      training_end_date: trainingStudentForm.training_end_date || null,
      notes: trainingStudentForm.notes || null,
      reference_source: trainingStudentForm.reference_source || null,
      created_by: session.user.id
    }
    const { error } = await supabase.from('training_students').insert(payload)
    if (error) return notice(error.message, true)
    setTrainingStudentForm({
      full_name: '', mobile: '', email: '', training_category: 'IT', course_name: 'Full Stack Development',
      course_fee: '18999', batch_name: '', training_start_date: '',
      training_end_date: '', status: 'Enrolled', notes: '', reference_source: ''
    })
    notice('Training student added successfully.', false, false)
    if (role === 'staff') await loadStaffData()
    else await loadAdmin({ silent: true })
  }

  async function addTrainingBatch(e) {
    e.preventDefault()
    const payload = {
      category: trainingBatchForm.category,
      batch_name: trainingBatchForm.batch_name.trim(),
      student_name: trainingBatchForm.student_name.trim(),
      experience: trainingBatchForm.experience.trim() || null,
      company_name: trainingBatchForm.company_name.trim(),
      package_lpa: Number(trainingBatchForm.package_lpa),
      reference_name: trainingBatchForm.reference_name.trim() || null,
      interview_count: Number(trainingBatchForm.interview_count || 0),
      created_by: session.user.id
    }
    if (!payload.batch_name || !payload.student_name || !payload.company_name || !Number.isFinite(payload.package_lpa) || payload.package_lpa < 0) {
      return notice('Batch name, student name, company name and valid package are required.', true)
    }
    const { error } = await supabase.from('apx_training_batches').insert(payload)
    if (error) return notice(error.code === '23505' ? 'This student already has a placement record in this batch.' : error.message, true)
    setTrainingBatchForm({ category: 'IT', batch_name: '', student_name: '', experience: '', company_name: '', package_lpa: '', reference_name: '', interview_count: '0' })
    notice('Batch placement details saved.')
    await loadAdmin({ silent: true })
  }

  async function deleteTrainingBatch(id) {
    if (!window.confirm('Delete this batch placement record? Student records will not be deleted.')) return
    const { error } = await supabase.from('apx_training_batches').delete().eq('id', id)
    if (error) return notice(error.message, true)
    notice('Batch placement record deleted.')
    await loadAdmin({ silent: true })
  }

  function startEditTrainingStudent(student) {
    setEditingTrainingStudent(student.id)
    setTrainingStudentEditForm({
      full_name: student.full_name || '',
      mobile: student.mobile || '',
      email: student.email || '',
      training_category: student.training_category || (student.course_name === 'Java + AI' ? 'IT' : 'Non-IT'),
      course_name: student.course_name || '',
      course_fee: String(student.course_fee ?? ''),
      batch_name: student.batch_name || '',
      training_start_date: student.training_start_date || '',
      training_end_date: student.training_end_date || '',
      status: student.status || 'Enrolled',
      reference_source: student.reference_source || '',
      assigned_staff_name: student.assigned_staff_name || '',
      notes: student.notes || ''
    })
  }

  async function saveTrainingStudentEdit(e) {
    e.preventDefault()
    if (!editingTrainingStudent) return
    const payload = {
      ...trainingStudentEditForm,
      course_fee: Number(trainingStudentEditForm.course_fee),
      email: trainingStudentEditForm.email || null,
      batch_name: trainingStudentEditForm.batch_name || null,
      training_start_date: trainingStudentEditForm.training_start_date || null,
      training_end_date: trainingStudentEditForm.training_end_date || null,
      reference_source: trainingStudentEditForm.reference_source || null,
      notes: trainingStudentEditForm.notes || null,
      updated_at: new Date().toISOString()
    }
    if (!payload.full_name.trim() || !payload.mobile.trim() || !Number.isFinite(payload.course_fee) || payload.course_fee < 0) {
      return notice('Student name, mobile and valid course fee enter cheyyandi.', true)
    }
    const returnCategory = payload.training_category || 'Non-IT'
    const returnBatch = (payload.batch_name || '').trim() || 'Unassigned'
    const { error } = await supabase.from('training_students').update(payload).eq('id', editingTrainingStudent)
    if (error) return notice(error.message, true)
    setSelectedTrainingFolder(`${returnCategory}::${returnBatch}`)
    setEditingTrainingStudent(null)
    setTrainingStudentEditForm({})
    notice('Student details updated successfully.')
    if (role === 'staff') await loadStaffData()
    else await loadAdmin({ silent: true })
    setTrainingStudentReturnCategory(returnCategory)
  }

  async function addTrainingPayment(e) {
    e.preventDefault()
    const amount = Number(trainingPaymentForm.amount)
    if (!trainingPaymentForm.student_id || !Number.isFinite(amount) || amount <= 0) {
      return notice('Student and valid payment amount select cheyyandi.', true)
    }
    const payload = {
      student_id: trainingPaymentForm.student_id,
      amount,
      payment_method: trainingPaymentForm.payment_method,
      installment_no: trainingPaymentForm.installment_no ? Number(trainingPaymentForm.installment_no) : null,
      reference_no: trainingPaymentForm.reference_no || null,
      notes: trainingPaymentForm.notes || null,
      recorded_by: session.user.id,
      ...(trainingPaymentForm.payment_date ? { payment_date: trainingPaymentForm.payment_date } : {})
    }
    const { error } = await supabase.from('training_payments').insert(payload)
    if (error) return notice(error.message, true)
    setTrainingPaymentForm({
      student_id: '', amount: '', payment_date: '', payment_method: 'UPI',
      installment_no: '1', reference_no: '', notes: ''
    })
    notice('Training payment recorded successfully.')
    await loadAdmin()
  }

  async function moveToRecycleBin(table, id, label, extraRecords = [], keyColumn = 'id') {
    if (!window.confirm(`Move ${label || 'this record'} to Recycle Bin? You can restore it later.`)) return
    for (const extra of extraRecords) {
      const { data: related, error: relatedReadError } = await supabase.from(extra.table).select('*').eq(extra.foreignKey, id)
      if (relatedReadError) return notice(relatedReadError.message, true)
      for (const row of related || []) {
        const { error: archiveError } = await supabase.from('apx_recycle_bin').insert({ source_table: extra.table, source_record_id: String(row.id), display_label: extra.label(row), record_data: row, deleted_by: session.user.id })
        if (archiveError) return notice(archiveError.message, true)
      }
    }
    const { data: record, error: readError } = await supabase.from(table).select('*').eq(keyColumn, id).maybeSingle()
    if (readError || !record) return notice(readError?.message || 'Record not found.', true)
    const { error: archiveError } = await supabase.from('apx_recycle_bin').insert({ source_table: table, source_record_id: String(id), display_label: label || record.full_name || record.title || record.company_name || 'Record', record_data: record, deleted_by: session.user.id })
    if (archiveError) return notice(archiveError.message, true)
    const { error: deleteError } = await supabase.from(table).delete().eq(keyColumn, id)
    if (deleteError) return notice(`Record archive ayindi, kani source delete avvaledu: ${deleteError.message}`, true)
    notice('Moved to Recycle Bin. You can restore it anytime.')
    await loadAdmin({ silent: true })
  }

  async function restoreRecycleRecord(item) {
    const { error: restoreError } = await supabase.from(item.source_table).insert(item.record_data)
    if (restoreError) return notice(`Restore failed: ${restoreError.message}`, true)
    const restoredAt = new Date().toISOString()
    const { error: markError } = await supabase.from('apx_recycle_bin').update({ restored_at: restoredAt }).eq('id', item.id)
    if (markError) return notice(markError.message, true)
    if (item.source_table === 'training_students') {
      const relatedItems = recycleBin.filter(row =>
        ['training_payments', 'training_attendance'].includes(row.source_table) &&
        row.record_data?.student_id === item.source_record_id
      )
      for (const related of relatedItems) {
        const { error: relatedRestoreError } = await supabase.from(related.source_table).insert(related.record_data)
        if (relatedRestoreError) return notice(`Student restored, but related record restore failed: ${relatedRestoreError.message}`, true)
        const { error: relatedMarkError } = await supabase.from('apx_recycle_bin').update({ restored_at: restoredAt }).eq('id', related.id)
        if (relatedMarkError) return notice(relatedMarkError.message, true)
      }
    }
    notice('Record restored successfully.')
    await loadAdmin({ silent: true })
  }

  async function permanentlyDeleteRecycleRecord(item) {
    if (!window.confirm(`Permanently delete ${item.display_label || 'this record'}? This cannot be undone.`)) return
    const { error } = await supabase.from('apx_recycle_bin').delete().eq('id', item.id)
    if (error) return notice(error.message, true)
    notice('Permanently deleted from Recycle Bin.')
    await loadAdmin({ silent: true })
  }

  async function addDemoSession(e) {
    e.preventDefault()
    if (!demoSessionForm.full_name.trim() || !demoSessionForm.mobile.trim()) return notice('Demo student name and mobile enter cheyyandi.', true)
    const { error } = await supabase.from('apx_demo_sessions').insert({ ...demoSessionForm, created_by: session.user.id, email: demoSessionForm.email || null, reference_source: demoSessionForm.reference_source || null, notes: demoSessionForm.notes || null })
    if (error) return notice(error.message, true)
    setDemoSessionForm({ full_name: '', mobile: '', email: '', course_name: 'Full Stack Development', reference_source: '', demo_date: new Date().toISOString().slice(0, 10), attendance_status: 'Pending', status: 'Interested', notes: '' })
    notice('Demo session record saved.')
    await loadAdmin({ silent: true })
  }

  async function addCollege(e) {
    e.preventDefault()
    if (!collegeForm.college_name.trim()) return notice('College name enter cheyyandi.', true)
    const { error } = await supabase.from('apx_colleges').insert({
      ...collegeForm,
      college_name: collegeForm.college_name.trim(),
      city: collegeForm.city || null,
      contact_person: collegeForm.contact_person || null,
      contact_email: collegeForm.contact_email || null,
      contact_mobile: collegeForm.contact_mobile || null,
      notes: collegeForm.notes || null,
      created_by: session.user.id
    })
    if (error) return notice(error.message, true)
    setCollegeForm({ college_name: '', college_type: 'Engineering', city: '', state: 'Telangana', contact_person: '', contact_email: '', contact_mobile: '', status: 'Prospect', notes: '' })
    notice('College record added successfully.')
    await loadAdmin({ silent: true })
  }

  async function addCollegeWorkshop(e) {
    e.preventDefault()
    if (!collegeWorkshopForm.college_id) return notice('First add/select a college.', true)
    if (!collegeWorkshopForm.workshop_title.trim()) return notice('Workshop title enter cheyyandi.', true)
    const { error } = await supabase.from('apx_college_workshops').insert({
      ...collegeWorkshopForm,
      workshop_title: collegeWorkshopForm.workshop_title.trim(),
      topic: collegeWorkshopForm.topic || null,
      start_time: collegeWorkshopForm.start_time || null,
      end_time: collegeWorkshopForm.end_time || null,
      venue: collegeWorkshopForm.venue || null,
      trainer_name: collegeWorkshopForm.trainer_name || null,
      capacity: collegeWorkshopForm.capacity ? Number(collegeWorkshopForm.capacity) : null,
      fee_per_student: Number(collegeWorkshopForm.fee_per_student || 0),
      notes: collegeWorkshopForm.notes || null,
      created_by: session.user.id
    })
    if (error) return notice(error.message, true)
    setCollegeWorkshopForm(p => ({ ...p, workshop_title: '', topic: '', trainer_name: '', capacity: '', venue: '', notes: '', status: 'Planned' }))
    notice('College workshop schedule created.')
    await loadAdmin({ silent: true })
  }

  async function addWorkshopRegistration(e) {
    e.preventDefault()
    if (!workshopRegistrationForm.workshop_id) return notice('Workshop select cheyyandi.', true)
    if (!workshopRegistrationForm.student_name.trim() || !workshopRegistrationForm.mobile.trim()) return notice('Student name and mobile enter cheyyandi.', true)
    const { error } = await supabase.from('apx_workshop_registrations').insert({
      ...workshopRegistrationForm,
      student_name: workshopRegistrationForm.student_name.trim(),
      mobile: workshopRegistrationForm.mobile.trim(),
      email: workshopRegistrationForm.email || null,
      department: workshopRegistrationForm.department || null,
      year_of_study: workshopRegistrationForm.year_of_study || null,
      amount_paid: Number(workshopRegistrationForm.amount_paid || 0),
      notes: workshopRegistrationForm.notes || null,
      created_by: session.user.id
    })
    if (error) return notice(error.code === '23505' ? 'This mobile number is already registered for this workshop.' : error.message, true)
    setWorkshopRegistrationForm(p => ({ ...p, student_name: '', mobile: '', email: '', department: '', year_of_study: '', notes: '', amount_paid: '0', certificate_issued: false }))
    notice('Workshop participant registered.')
    await loadAdmin({ silent: true })
  }

  async function updateCollegeStatus(id, status) {
    const { error } = await supabase.from('apx_colleges').update({ status, updated_at: new Date().toISOString() }).eq('id', id)
    if (error) return notice(error.message, true)
    await loadAdmin({ silent: true })
  }

  async function updateCollegeWorkshopStatus(id, status) {
    const { error } = await supabase.from('apx_college_workshops').update({ status, updated_at: new Date().toISOString() }).eq('id', id)
    if (error) return notice(error.message, true)
    await loadAdmin({ silent: true })
  }

  async function updateWorkshopRegistration(id, updates) {
    const { error } = await supabase.from('apx_workshop_registrations').update({ ...updates, updated_at: new Date().toISOString() }).eq('id', id)
    if (error) return notice(error.message, true)
    await loadAdmin({ silent: true })
  }

  function exportWorkshopReport() {
    const rows = workshopRegistrations.map(item => {
      const workshop = collegeWorkshops.find(w => w.id === item.workshop_id) || {}
      const college = colleges.find(c => c.id === workshop.college_id) || {}
      return [college.college_name, workshop.workshop_title, workshop.event_date, item.student_name, item.mobile, item.email, item.department, item.year_of_study, item.registration_status, item.attendance_status, item.payment_status, item.amount_paid, item.certificate_issued ? 'Yes' : 'No']
    })
    const headers = ['College','Workshop','Date','Student','Mobile','Email','Department','Year','Registration','Attendance','Payment','Amount Paid','Certificate Issued']
    const csvCell = value => '"' + String(value ?? '').replace(/"/g, '""') + '"'
    const csv = [headers, ...rows].map(row => row.map(csvCell).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'APX-College-Workshops-Report.csv'
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

  async function deleteCollegeWorkshop(id, title) {
    const participantCount = workshopRegistrations.filter(item => item.workshop_id === id).length
    if (participantCount) return notice('Delete participants first, then delete this workshop.', true)
    await moveToRecycleBin('apx_college_workshops', id, `Workshop: ${title}`)
  }

  async function deleteEnquiry(id, name) {
    await moveToRecycleBin('course_enquiries', id, `Enquiry: ${name || 'Contact'}`)
  }

  async function unlockFinance(e) {
    e.preventDefault()
    const { data, error } = await supabase.rpc('verify_apx_finance_password', { p_password: financePassword })
    if (error) return notice(error.message, true)
    if (!data) return notice('Finance password incorrect, or not set yet.', true)
    setFinanceUnlocked(true)
    setFinancePassword('')
    notice('Finance Dashboard unlocked.')
  }

  async function saveFinancePassword(e) {
    e.preventDefault()
    if (financeNewPassword.length < 10) return notice('Finance password must be at least 10 characters.', true)
    if (financeNewPassword !== financeConfirmPassword) return notice('Passwords do not match.', true)
    const { error } = await supabase.rpc('set_apx_finance_password', { p_password: financeNewPassword })
    if (error) return notice(error.message, true)
    setFinanceNewPassword('')
    setFinanceConfirmPassword('')
    setFinanceUnlocked(true)
    setFinanceChangeOpen(false)
    notice('Finance password saved successfully.')
  }

  async function addFinanceExpense(e) {
    e.preventDefault()
    const amount = Number(financeExpenseForm.amount)
    if (!Number.isFinite(amount) || amount <= 0) return notice('Enter a valid expense amount.', true)
    const { error } = await supabase.from('apx_finance_expenses').insert({
      expense_date: financeExpenseForm.expense_date,
      category: financeExpenseForm.category,
      description: financeExpenseForm.description || null,
      amount,
      created_by: session.user.id
    })
    if (error) return notice(error.message, true)
    setFinanceExpenseForm({ expense_date: new Date().toISOString().slice(0, 10), category: 'Rent', description: '', amount: '' })
    notice('Expense saved.')
    await loadAdmin({ silent: true })
  }

  async function addTrainingAttendance(e) {
    e.preventDefault()
    if (!trainingAttendanceForm.student_id) return notice('Student select cheyyandi.', true)
    const { error } = await supabase.from('training_attendance').upsert({
      student_id: trainingAttendanceForm.student_id,
      attendance_date: trainingAttendanceForm.attendance_date,
      attendance_status: trainingAttendanceForm.attendance_status,
      topic: trainingAttendanceForm.topic || null,
      notes: trainingAttendanceForm.notes || null,
      recorded_by: session.user.id
    }, { onConflict: 'student_id,attendance_date' })
    if (error) return notice(error.message, true)
    notice('Attendance saved successfully.')
    if (role === 'staff') await loadStaffData()
    else await loadAdmin()
  }

  async function updateTrainingStudentStatus(id, status) {
    const { error } = await supabase.from('training_students')
      .update({ status, updated_at: new Date().toISOString() }).eq('id', id)
    if (error) return notice(error.message, true)
    notice('Training student status updated.')
    await loadAdmin()
  }

  async function saveCandidate(e) {
    e.preventDefault()
    const { error } = await supabase.from('candidate_profiles').upsert({
      user_id: session.user.id,
      full_name: candidate.full_name,
      mobile: candidate.mobile,
      email: candidate.email || session.user.email,
      qualification: candidate.qualification,
      skills: candidate.skills,
      preferred_location: candidate.preferred_location,
      resume_url: candidate.resume_url
    })
    if (error) return notice(error.message, true)
    notice('Candidate profile saved.')
  }

  async function saveCompany(e) {
    e.preventDefault()
    const { error } = await supabase.from('company_profiles').upsert({
      user_id: session.user.id,
      company_name: company.company_name,
      contact_person: company.contact_person,
      official_email: company.official_email,
      mobile: company.mobile,
      location: company.location
    })
    if (error) return notice(error.message, true)
    notice('Company profile saved.')
  }

  async function postJob(e) {
    e.preventDefault()
    const { error } = await supabase.from('jobs').insert({
      company_user_id: session.user.id,
      title: jobForm.title,
      description: jobForm.description,
      location: jobForm.location,
      salary: jobForm.salary,
      job_type: jobForm.job_type,
      openings: Number(jobForm.openings) || 1,
      status: 'pending'
    })
    if (error) return notice(error.message, true)

    notice('Job submitted for admin approval.')
    setJobForm({
      title: '', description: '', location: '', salary: '',
      job_type: 'Full Time', openings: 1
    })
    loadCompany(session.user.id)
  }

  async function applyJob(jobId) {
    const selectedJob = jobs.find(j => j.id === jobId)
    setEnquiryForm({
      full_name: '', mobile: '', email: '', qualification: '',
      program_name: selectedJob ? `Job Interest: ${selectedJob.title}` : 'Job Enquiry'
    })
    setMessage('')
    setIsError(false)
    setPage('enquiry')
  }

  async function saveJob(jobId) {
    if (!session || role !== 'candidate') return notice('Candidate login avvandi.', true)

    const { data: existingSave, error: lookupError } = await supabase.from('saved_jobs')
      .select('id').eq('job_id', jobId).eq('candidate_user_id', session.user.id).maybeSingle()
    if (lookupError) return notice(lookupError.message, true)
    if (existingSave) return notice('This job is already in your saved list.', true)

    const { error } = await supabase.from('saved_jobs').insert({
      job_id: jobId,
      candidate_user_id: session.user.id
    })
    if (error) return notice(error.message, true)

    notice('Job saved.')
    loadCandidate(session.user.id)
  }

  async function updateApplication(id, status) {
    const { error } = await supabase.from('job_applications')
      .update({ application_status: status }).eq('id', id)
    if (error) return notice(error.message, true)

    notice('Application status updated.')
    if (role === 'company') loadCompany(session.user.id)
    if (role === 'admin') await loadAdmin({silent:true})

    if (role === 'recruiter') {
      const { data: r } = await supabase.from('recruiter_profiles')
        .select('*').eq('user_id', session.user.id).maybeSingle()
      if (r) loadRecruiter(r)
    }
  }

  async function updateJob(id, status) {
    const { data, error } = await supabase
      .from('jobs')
      .update({ status })
      .eq('id', id)
      .select('*')
      .single()

    if (error) return notice(error.message, true)
    if (!data) return notice('Job status update avvaledu. Job record verify cheyyandi.', true)

    setAllJobs(previous => previous.map(job =>
      job.id === id ? { ...job, ...data } : job
    ))
    notice(`Job moved to ${status} successfully.`)
    await loadJobs()
  }

  function renderJobRows(jobs) {
    if (!jobs.length) {
      return <tr><td colSpan="4">No jobs in this section.</td></tr>
    }

    return jobs.map(j => (
      <tr key={j.id}>
        <td>{j.title}</td>
        <td>{j.location}</td>
        <td>{j.status}</td>
        <td>
          <button type="button" className="apx-btn2" disabled={j.status === 'active'} onClick={() => updateJob(j.id, 'active')}>Approve</button>
          <button type="button" className="apx-btn2" disabled={j.status === 'closed'} onClick={() => updateJob(j.id, 'closed')}>Close</button>
          <button type="button" className="apx-btn2" disabled={j.status === 'pending'} onClick={() => updateJob(j.id, 'pending')}>Pending</button>
          <button type="button" className="apx-btn2" onClick={() => moveToRecycleBin('jobs', j.id, `Job: ${j.title}`)}>Delete</button>
        </td>
      </tr>
    ))
  }

  async function updateEnquiry(id, status) {
    const { error } = await supabase.from('course_enquiries')
      .update({ status }).eq('id', id)
    if (error) return notice(error.message, true)
    notice('Enquiry status updated.')
    loadAdmin()
  }

  async function submitEnquiry(e) {
    e.preventDefault()
    const { error } = await supabase.from('course_enquiries').insert(enquiryForm)
    if (error) return notice(error.message, true)
    setEnquiryForm({
      full_name: '', mobile: '', email: '', program_name: '', qualification: ''
    })
    setPage('thank-you')
  }

  async function scheduleInterview(e) {
    e.preventDefault()
    const app = applicants.find(a => a.id === interview.applicationId)
    if (!app) return notice('Applicant select cheyyandi.', true)

    const companyUserId = role === 'company'
      ? session.user.id
      : myJobs[0]?.company_user_id

    if (!companyUserId) return notice('Assigned company details dorakaledu.', true)

    const { error } = await supabase.from('interview_schedules').insert({
      job_application_id: app.id,
      company_user_id: companyUserId,
      candidate_user_id: app.candidate_user_id,
      scheduled_at: new Date(interview.scheduledAt).toISOString(),
      interview_mode: interview.mode,
      meeting_link: interview.meetingLink || null,
      location: interview.location || null,
      status: 'scheduled'
    })
    if (error) return notice(error.message, true)

    notice('Interview schedule saved.')
    setInterview({
      applicationId: '', scheduledAt: '', mode: 'online',
      meetingLink: '', location: ''
    })
    if (role === 'company') await loadCompany(session.user.id)
    if (role === 'recruiter') {
      const { data: recruiter } = await supabase.from('recruiter_profiles')
        .select('*').eq('user_id', session.user.id).maybeSingle()
      if (recruiter) await loadRecruiter(recruiter)
    }
  }

  async function markRead(id) {
    const { error } = await supabase.from('user_notifications')
      .update({ read_at: new Date().toISOString() }).eq('id', id)
    if (error) return notice(error.message, true)

    setNotifications(old => old.map(n =>
      n.id === id ? { ...n, read_at: new Date().toISOString() } : n
    ))
  }

  function downloadExcel() {
    const escapeXml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;'
    })[char])
    const makeRows = (rows, columnCount) => rows.map((row, rowIndex) => {
      const fixedRow = Array.from({ length: columnCount }, (_, index) => row[index] ?? '')
      return `<Row ss:AutoFitHeight="1" ss:Height="${rowIndex === 0 ? 30 : 24}">${fixedRow.map(value =>
        `<Cell ss:StyleID="${rowIndex === 0 ? 'Header' : 'Body'}"><Data ss:Type="String" xml:space="preserve">${escapeXml(value)}</Data></Cell>`
      ).join('')}</Row>`
    }).join('')
    const sheet = (name, headers, records) => {
      const rows = [headers, ...records.map(record => Array.from({ length: headers.length }, (_, index) => record[index] ?? ''))]
      const columns = headers.map((header, index) => {
        const longest = rows.reduce((max, row) => Math.max(max, String(row[index] ?? '').length), String(header).length)
        const width = Math.max(index === 0 ? 150 : 110, Math.min(index === 0 ? 240 : 220, longest * 8 + 30))
        return `<Column ss:AutoFitWidth="0" ss:Width="${width}"/>`
      }).join('')
      return `<Worksheet ss:Name="${name}"><Table ss:ExpandedColumnCount="${headers.length}" ss:ExpandedRowCount="${rows.length}">${columns}${makeRows(rows, headers.length)}</Table><WorksheetOptions xmlns="urn:schemas-microsoft-com:office:excel"><FreezePanes/><FrozenNoSplit/><SplitHorizontal>1</SplitHorizontal><TopRowBottomPane>1</TopRowBottomPane><ActivePane>2</ActivePane></WorksheetOptions></Worksheet>`
    }
    const dateText = value => value ? new Date(value).toLocaleString('en-IN') : ''
    const companyName = userId => companies.find(item => item.user_id === userId)?.company_name || ''
    const candidateFor = userId => adminCandidates.find(item => item.user_id === userId) || {}
    const jobFor = id => allJobs.find(item => item.id === id) || {}
    const workbook = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Styles>
  <Style ss:ID="Default" ss:Name="Normal"><Alignment ss:Vertical="Center" ss:WrapText="1"/><Font ss:FontName="Arial" ss:Size="10"/></Style>
  <Style ss:ID="Header"><Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/><Font ss:FontName="Arial" ss:Size="10" ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#202020" ss:Pattern="Solid"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="2" ss:Color="#C90018"/></Borders></Style>
  <Style ss:ID="Body"><Alignment ss:Horizontal="Left" ss:Vertical="Center" ss:WrapText="0"/><Font ss:FontName="Arial" ss:Size="10"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E5E5E5"/></Borders></Style>
 </Styles>
 ${sheet('Enquiries', ['Name', 'Mobile', 'Email', 'Course / Service', 'Qualification / Organization', 'Status', 'Submitted Date'], enquiries.map(e => [e.full_name, e.mobile, e.email, e.program_name, e.qualification, e.status, dateText(e.created_at)]))}
 ${sheet('Jobs', ['Company', 'Job Title', 'Location', 'Salary', 'Job Type', 'Openings', 'Status', 'Created Date'], allJobs.map(j => [j.sourceEmployer || companyName(j.company_user_id), j.title, j.location, j.salary, j.job_type, j.openings, j.status, dateText(j.created_at)]))}
 ${sheet('Candidates', ['Full Name', 'Mobile', 'Email', 'Qualification', 'Skills', 'Preferred Location', 'Created Date'], adminCandidates.map(p => [p.full_name, p.mobile, p.email, p.qualification, p.skills, p.preferred_location, dateText(p.created_at)]))}
 ${sheet('Companies', ['Company', 'Contact Person', 'Email', 'Mobile', 'Location', 'Created Date'], companies.map(p => [p.company_name, p.contact_person, p.official_email, p.mobile, p.location, dateText(p.created_at)]))}
 ${sheet('Applications', ['Candidate', 'Mobile', 'Email', 'Job Title', 'Company', 'Status', 'Applied Date'], adminApplications.map(a => { const p = candidateFor(a.candidate_user_id); const j = jobFor(a.job_id); return [p.full_name, p.mobile, p.email, j.title, companyName(j.company_user_id), a.application_status, dateText(a.created_at)] }))}
</Workbook>`
    const blob = new Blob(['\\uFEFF', workbook], { type: 'application/vnd.ms-excel;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'APX-WORKS-Admin-Report.xls'
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const filteredJobs = jobs.filter(j =>
    `${j.title} ${j.job_type || ''} ${j.company_name} ${j.description || ''}`.toLowerCase().includes(search.toLowerCase()) &&
    (j.location || '').toLowerCase().includes(location.toLowerCase()) &&
    (jobType === 'All' || (['Freshers','Experienced'].includes(j.job_type) ? j.job_type : 'Other openings') === jobType)
  )

  const siteSearchTerm = siteSearch.trim().toLowerCase()
  const siteSearchResults = siteSearchTerm ? [
    ...courses.map(item => ({ ...item, kind: 'Training', target: 'courses', summary: item.duration })),
    ...collegeServices.map(item => ({ ...item, target: 'college', summary: item.description })),
    ...hiringServices.map(item => ({ ...item, kind: 'Business Service', target: 'services', summary: item.description })),
    ...jobs.filter(item => item.status === 'active').map(item => ({ ...item, name: item.title, kind: 'Job', target: 'jobs', summary: [item.company_name, item.location, item.job_type, item.description].filter(Boolean).join(' · ') }))
  ].filter(item => `${item.name} ${item.kind} ${item.category || ''} ${item.summary || ''} ${item.company_name || ''} ${item.location || ''}`.toLowerCase().includes(siteSearchTerm)).slice(0, 12) : []

  function Notice() {
    return message
      ? <div className={`apx-notice ${isError ? 'apx-error' : ''}`}>{message}</div>
      : null
  }

  function Header() {
    return (
      <header className="apx-nav apx-clean-nav">
        <button className="apx-clean-brand" type="button" onClick={goHome} aria-label="APX WORKS Home">
          <img className="apx-brand-mark" src="/apx-logo.svg" alt="APX original logo" />
          <span className="apx-brand-stack">
            <span className="apx-brand-name">APX WORKS</span>
          </span>
        </button>
        <nav className="apx-clean-links" aria-label="Main navigation">
          <button onClick={goHome}>Home</button>
          <button onClick={() => setPage('services')}>Services</button>
          <button onClick={() => setPage('training')}>Training</button>
          <UKMenu page={page} navigate={key => { setMessage(''); setPage(key) }} />
          <button type="button" aria-current={page==='college'?'page':undefined} onClick={() => { setMessage(''); setPage('college') }}>College Programs</button>
          <button onClick={() => { setPage('home'); setTimeout(() => document.getElementById('global-presence')?.scrollIntoView({ behavior: 'smooth' }), 80) }}>Global Presence</button>
          <button onClick={() => setPage('jobs')}>Careers</button>
          <button onClick={() => { setEnquiryForm({ ...enquiryForm, program_name: 'General APX Enquiry' }); setPage('enquiry') }}>Contact</button>
          {session ? <>
            <button onClick={() => setPage(role)}>Dashboard</button>
            <button onClick={logout}>Logout</button>
          </> : <button className="apx-portal-link" onClick={() => { setPage('auth'); setAuthMode('login'); setEmail(''); setPassword('') }}>Company Portal</button>}
        </nav>
      </header>
    )
  }

  function CourseCards() {
    return (
      <div className="apx-grid apx-course-photo-grid">
        {courses.map(c => (
          <div className="apx-card apx-course-photo-card" key={c.name}>
            <img src={({
              'Java + AI': 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=1400&q=85',
              'Python & AI': 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=1400&q=85',
              'Full Stack Development': 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1400&q=85',
              'Software Testing': 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&w=1400&q=85',
              'AI Content Creation & Video Production': 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1400&q=85',
              'HR Training': 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1400&q=85',
              'Non-IT Career Training': 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1400&q=85'
            })[c.name]} alt={c.name + ' training'} loading="lazy" style={{width:'calc(100% + 40px)',height:180,objectFit:'cover',display:'block',margin:'-20px -20px 20px',borderRadius:'12px 12px 0 0'}}/>
            <p className="apx-muted">{c.category} TRAINING</p>
            <h3>{c.name}</h3>
            <p>{c.duration}</p>
            {c.description && <p>{c.description}</p>}
            <p className="apx-muted">Practical learning · Interview preparation · Placement assistance</p>
            <button className="apx-btn" onClick={() => {
              setEnquiryForm({ ...enquiryForm, program_name: c.name })
              setPage('enquiry')
            }}>Enquire Now</button>
          </div>
        ))}
      </div>
    )
  }

  function CollegeCards() {
    function ask(program_name) {
      setEnquiryForm({ ...enquiryForm, program_name })
      setMessage('')
      setPage('enquiry')
    }
    return (
      <div className="campus-offer">
        <style>{`
#root .apx-app .campus-offer{--paper:#fff;--ink:#112443;--secondary:#425979;--edge:#d7e2f0;--blue:#0956b8;--tint:#eef5ff;text-align:left;margin:24px auto;max-width:1120px}
#root .apx-app[data-theme="dark"] .campus-offer{--paper:#132138;--ink:#f3f7ff;--secondary:#c5d4e9;--edge:#354765;--blue:#93c5fd;--tint:#1b3151}
#root .apx-app .campus-offer .campus-formats{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,245px),1fr));gap:14px}
#root .apx-app .campus-offer article{display:flex;flex-direction:column;gap:10px;padding:clamp(15px,2vw,24px);border:1px solid var(--edge);border-radius:16px;background:var(--paper);min-width:0}
#root .apx-app .campus-offer article:before{content:"";width:36px;height:4px;background:#2783ec;border-radius:3px}
#root .apx-app .campus-offer article:nth-child(2):before{background:#00a586}
#root .apx-app .campus-offer article:last-child:before{background:#e69d22}
#root .apx-app .campus-offer .campus-name{font-size:20px!important;line-height:1.25!important;font-weight:750;margin:0!important;color:var(--ink)!important;-webkit-text-fill-color:var(--ink)!important}
#root .apx-app .campus-offer .campus-copy{color:var(--secondary)!important;-webkit-text-fill-color:var(--secondary)!important;font-size:15px!important;line-height:1.55!important;margin:0 0 8px!important}
#root .apx-app .campus-offer .campus-fee{font-weight:750;font-size:17px;color:var(--blue)!important;-webkit-text-fill-color:var(--blue)!important}
#root .apx-app .campus-offer button{background:#1258b8!important;color:white!important;-webkit-text-fill-color:white!important;border:0!important;font:inherit;font-weight:650;font-size:14px!important;cursor:pointer;min-height:44px;padding:10px 14px;border-radius:9px;margin-top:auto}
#root .apx-app .campus-offer button:hover{background:#0a4390!important}
#root .apx-app .campus-offer .campus-prices{margin-top:26px;border:1px solid var(--edge);background:var(--paper);border-radius:16px;overflow:hidden}
#root .apx-app .campus-offer .campus-intro{padding:18px;background:var(--tint)}
#root .apx-app .campus-offer .campus-row{align-items:center;display:grid;grid-template-columns:1fr auto;gap:10px;padding:14px 18px;border-top:1px solid var(--edge);color:var(--ink);overflow-wrap:anywhere}
#root .apx-app .campus-offer .campus-row .campus-copy{margin:3px 0 0!important;font-size:14px!important}
#root .apx-app .campus-offer .campus-row button{background:var(--tint)!important;color:var(--blue)!important;-webkit-text-fill-color:var(--blue)!important;margin:auto 0}
@media(max-width:520px){#root .apx-app .campus-offer .campus-row{padding:12px;gap:6px}#root .apx-app .campus-offer .campus-row button{padding:8px}}
`}</style>
        <div className="campus-formats">
          {campusFormats.map(({name,price,description,cta}) => (
            <article key={name}>
              <h3 className="campus-name">{name}</h3>
              <div className="campus-fee">{price}</div>
              <p className="campus-copy">{description}</p>
              <button type="button" onClick={() => ask(name)}>{cta} →</button>
            </article>
          ))}
        </div>
        <div className="campus-prices">
          <div className="campus-intro">
            <h3 className="campus-name">Fees by branch</h3>
            <p className="campus-copy">{campusPriceNote}</p>
          </div>
          {campusTracks.map(([branch,topic,fee]) => (
            <div key={branch} className="campus-row">
              <div><div style={{fontWeight:750}}>{branch}</div>
                <div className="campus-copy">{topic}</div>
              </div>
              <button type="button" aria-label={`Enquire about ${branch} for ₹${fee}`} onClick={() => ask(`${branch} — ${topic} (₹${fee})`)}>₹{fee} ↗</button>
            </div>
          ))}
        </div>
      </div>
    )
  }

  function HiringCards() {
    return (
      <div className="apx-grid">
        {hiringServices.map(s => (
          <div className="apx-card" key={s.name}>
            <h3>{s.name}</h3>
            <p>{s.description}</p>
            <button className="apx-btn2" onClick={() => {
              setEnquiryForm({ ...enquiryForm, program_name: s.name })
              setPage('enquiry')
            }}>Contact APX</button>
          </div>
        ))}
      </div>
    )
  }

  function JobList() {
    const matchingCompanyOpenings = companyOpenings.filter(j =>
      `${j.title} ${j.company} ${j.category || ''} ${j.skills} ${j.location}`.toLowerCase().includes(search.toLowerCase()) &&
      j.location.toLowerCase().includes(location.toLowerCase())
    )
    return (
      <section className="apx-section">
        <h2>Careers</h2>
        <p className="apx-muted">Latest hiring requirements shared with APX. Select a role to send your interest.</p>
        <div className="apx-card apx-grid">
          <input className="apx-input" placeholder="Search job title or skill" value={search} onChange={e => setSearch(e.target.value)} />
          <input className="apx-input" placeholder="Location" value={location} onChange={e => setLocation(e.target.value)} />
        </div>
        <div role="group" aria-label="Filter by experience" style={{display:'flex',flexWrap:'wrap',gap:10,marginTop:16}}>
          {['All','Freshers','Experienced','Other openings'].map(group => <button key={group} type="button" aria-pressed={jobType===group} className={jobType===group?'apx-btn':'apx-btn2'} onClick={()=>setJobType(group)}>{group}</button>)}
        </div>
        {matchingCompanyOpenings.length ? matchingCompanyOpenings.map(j => (
          <div className="apx-card" key={j.id}>
            <div className="apx-pill">{j.category || 'Hiring'}</div>
            <h3>{j.title}</h3>
            <b>We Are Hiring</b>
            <p className="apx-muted">Company Name: Confidential</p>
            <p className="apx-muted">{j.location} · {j.experience} · {j.salary}</p>
            <p><b>Skills:</b> {j.skills}</p>
            <p><b>Eligibility:</b> {j.eligibility}</p>
            <p><b>Employment Type:</b> {j.employmentType || 'As per hiring requirement'}</p>
            <p><b>Work Schedule:</b> {j.workSchedule || 'As per hiring requirement'}</p>
            {j.trainingDuration && <p><b>Training Duration:</b> {j.trainingDuration}</p>}
            {j.shiftDetails && <p><b>Shift / Login Details:</b> {j.shiftDetails}</p>}
            {j.loginDetails && <p><b>Login & Production:</b> {j.loginDetails}</p>}
            {j.cab && <p><b>Cab Facility:</b> {j.cab}</p>}
            {j.interviewTimings && <p><b>Interview Timings:</b> {j.interviewTimings}</p>}
            {j.responsibilities?.length > 0 && <div><b>Key Responsibilities:</b><ul>{j.responsibilities.map((item, index) => <li key={index}>{item}</li>)}</ul></div>}
            {j.languageSalary?.length > 0 && <div><b>Language-wise Salary:</b><div className="apx-tablewrap"><table className="apx-table"><thead><tr><th>Language</th><th>Monthly Amount</th></tr></thead><tbody>{j.languageSalary.map(([language, amount]) => <tr key={language}><td>{language}</td><td>{amount}</td></tr>)}</tbody></table></div></div>}
            <p><b>Selection Process:</b> {j.process}</p>
            <button className="apx-btn" onClick={() => {
              setEnquiryForm({ full_name: '', mobile: '', email: '', program_name: `Job Interest: ${j.title}`, qualification: '' })
              setMessage('')
              setIsError(false)
              setPage('enquiry')
            }}>Apply / Enquire</button>
          </div>
        )) : null}
        {!matchingCompanyOpenings.length && !filteredJobs.length && <p className="apx-card apx-empty">No openings match your search.</p>}
        {['Freshers','Experienced','Other openings'].map(group => {
          const roles = filteredJobs.filter(j => (['Freshers','Experienced'].includes(j.job_type) ? j.job_type : 'Other openings') === group)
          if (!roles.length) return null
          return <section key={group} aria-label={group} style={{marginTop:32}}>
          <h3 style={{fontSize:23,marginBottom:16}}>{group} ({roles.length})</h3>
          {roles.map(j => {
            const descriptionParts = String(j.description || '').split(/(?=(?:Position|Company Name|Work Mode|Training Duration|Working Hours|Salary During Training|After Training|Eligibility|Required Skills|Roles & Responsibilities|Responsibilities|Benefits)\\s*:)/i).filter(Boolean)
            const hasStructuredDescription = descriptionParts.some(part => /^(Position|Work Mode|Training Duration|Working Hours|Salary During Training|After Training|Eligibility|Required Skills|Roles & Responsibilities|Responsibilities|Benefits)\\s*:/i.test(part))
            return (
              <article className="apx-card apx-job-card" key={j.id}>
                <div className="apx-job-card-top">
                  <span className="apx-job-type">{j.job_type || 'Job Opportunity'}</span>
                  <span className="apx-job-location">{j.location || 'Location not specified'}</span>
                </div>
                <h3 className="apx-job-title">{j.title}</h3>
                <p className="apx-job-company"><b>We Are Hiring</b> · Company Name: Confidential</p>
                <div className="apx-job-salary">
                  <span>Salary</span>
                  <strong>{j.salary || 'As per company norms'}</strong>
                </div>
                {j.description && (hasStructuredDescription ? (
                  <div className="apx-job-description">
                    {descriptionParts.map((part, index) => {
                      const colon = part.indexOf(':')
                      const heading = colon > -1 ? part.slice(0, colon).trim() : ''
                      const detail = colon > -1 ? part.slice(colon + 1).trim() : part.trim()
                      if (/^Company Name$/i.test(heading) || !detail) return null
                      return <section className="apx-job-detail-section" key={index}>
                        {heading && <h4>{heading}</h4>}
                        <p>{detail.replace(/\\s*[•·]\\s*/g, ' · ')}</p>
                      </section>
                    })}
                  </div>
                ) : <div className="apx-job-description"><p>{j.description}</p></div>)}
                <div className="apx-job-actions">
                  <button className="apx-btn" onClick={() => {
                    setEnquiryForm({ full_name: '', mobile: '', email: '', program_name: `Job Interest: ${j.title}`, qualification: '' })
                    setMessage('')
                    setIsError(false)
                    setPage('enquiry')
                  }}>Apply Now</button>
                  <button className="apx-btn2" onClick={() => saveJob(j.id)}>Save Job</button>
                </div>
              </article>
            )
          })}
          </section>
        })}
      </section>
    )
  }

  function AuthPage() {
    const isStaffSetup = authMode === 'staff-setup'
    const isStaffLogin = authMode === 'staff-login'
    const isEmployeeArea = isStaffSetup || isStaffLogin
    return (
      <div className="apx-card" style={{ maxWidth: 530, margin: '30px auto' }}>
        <h2>{isStaffSetup ? 'APX Employee Account Setup' : isStaffLogin ? 'APX Employees Login' : 'APX Company Portal'}</h2>
        <p className="apx-muted">{isStaffSetup ? 'Approved employee email tho first-time password set cheskondi. Employees ki Students Form and Attendance Sheet maatrame access.' : isStaffLogin ? 'APX employees kosam separate login. Students Form and Attendance Sheet access only.' : 'For APX authorised admin access only. Candidates and companies can send enquiries without creating an account.'}</p>
        {Notice()}
        <form onSubmit={isStaffSetup ? staffSetup : login}>
          <Field label={isEmployeeArea ? 'Employee Email' : 'Admin Email'} value={email} onChange={setEmail} type="email" required />
          <Field label="Password" value={password} onChange={setPassword} type="password" required />
          <button className="apx-btn">{isStaffSetup ? 'Create Employee Login' : isStaffLogin ? 'Employee Login' : 'Login & Open Dashboard'}</button>
        </form>
        {isEmployeeArea && <button type="button" className="apx-btn2" onClick={() => { setAuthMode('login'); setEmail(''); setPassword('') }}>Company Portal Login</button>}
      </div>
    )
  }

  function StaffDashboard() {
    const staffBatches = [...new Set(trainingStudents.filter(s => (s.training_category || 'IT') === staffCategoryFilter).map(s => s.batch_name || 'Unassigned'))].sort()
    const visibleStudents = trainingStudents.filter(s => (s.training_category || 'IT') === staffCategoryFilter && (staffBatchFilter === 'All' || (s.batch_name || 'Unassigned') === staffBatchFilter))
    const visibleAttendance = trainingAttendance.filter(a => visibleStudents.some(s => s.id === a.student_id))
    return (
      <section className="apx-section apx-admin-dashboard">
        <h2>APX — Staff Dashboard</h2>
        <p className="apx-muted">Signed in: {session?.user?.email} · Students Form and Attendance Sheet access only.</p>
        {Notice()}
        <div className="apx-grid">
          <div className="apx-card"><b>Total Students</b><h2>{trainingStudents.length}</h2></div>
          <div className="apx-card"><b>{staffCategoryFilter} Students</b><h2>{trainingStudents.filter(s => (s.training_category || 'IT') === staffCategoryFilter).length}</h2></div>
          <div className="apx-card"><b>Attendance Records</b><h2>{trainingAttendance.length}</h2></div>
        </div>
        <div className="apx-card">
          <h3>Students Form</h3>
          <form onSubmit={addTrainingStudent}>
            <div className="apx-grid">
              <Field label="Student Full Name" value={trainingStudentForm.full_name} onChange={v => setTrainingStudentForm(p => ({ ...p, full_name: v }))} required />
              <Field label="Mobile Number" value={trainingStudentForm.mobile} onChange={v => setTrainingStudentForm(p => ({ ...p, mobile: v }))} required />
              <Field label="Email (optional)" type="email" value={trainingStudentForm.email} onChange={v => setTrainingStudentForm(p => ({ ...p, email: v }))} />
              <label className="apx-label">Category<select className="apx-input" value={trainingStudentForm.training_category} onChange={e => { const category=e.target.value; setTrainingStudentForm(p => ({...p,training_category:category,course_name:category==='IT'?'Java + AI':category==='HR'?'HR Training':'Non-IT Training',course_fee:category==='IT'?'14999':category==='HR'?'9999':'9999'})) }}><option value="IT">IT</option><option value="Non-IT">Non-IT</option><option value="HR">HR</option></select></label>
              <label className="apx-label">Course<select className="apx-input" value={trainingStudentForm.course_name} onChange={e => { const course=e.target.value; const category=course==='Java + AI'?'IT':course==='HR Training'?'HR':'Non-IT'; setTrainingStudentForm(p => ({...p,course_name:course,training_category:category,course_fee:course==='Java + AI'?'14999':course==='HR Training'?'9999':'9999'})) }}><option>Java + AI</option><option>HR Training</option><option>Non-IT Training</option></select></label>
              <Field label="Course Fee (₹)" type="number" value={trainingStudentForm.course_fee} onChange={v => setTrainingStudentForm(p => ({...p,course_fee:v}))} required />
              <Field label="Batch Name / Number" value={trainingStudentForm.batch_name} onChange={v => setTrainingStudentForm(p => ({...p,batch_name:v}))} placeholder="Batch 1" />
              <Field label="Training Start Date" type="date" value={trainingStudentForm.training_start_date} onChange={v => setTrainingStudentForm(p => ({...p,training_start_date:v}))} />
              <Field label="Training End Date" type="date" value={trainingStudentForm.training_end_date} onChange={v => setTrainingStudentForm(p => ({...p,training_end_date:v}))} />
            </div>
            <button className="apx-btn" type="submit">Add Student</button>
          </form>
        </div>
        <div className="apx-card">
          <h3>Student Batches</h3>
          <div className="apx-grid">
            <label className="apx-label">Category<select className="apx-input" value={staffCategoryFilter} onChange={e => {setStaffCategoryFilter(e.target.value);setStaffBatchFilter('All')}}><option>IT</option><option>Non-IT</option><option>HR</option></select></label>
            <label className="apx-label">Batch<select className="apx-input" value={staffBatchFilter} onChange={e=>setStaffBatchFilter(e.target.value)}><option>All</option>{staffBatches.map(b=><option key={b}>{b}</option>)}</select></label>
          </div>
          <div className="apx-tablewrap"><table className="apx-table"><thead><tr><th>S.No.</th><th>Student</th><th>Mobile</th><th>Course</th><th>Batch</th><th>Action</th></tr></thead><tbody>{visibleStudents.map((st,i)=><tr key={st.id}><td>{i+1}</td><td>{st.full_name}</td><td>{st.mobile}</td><td>{st.course_name}</td><td>{st.batch_name||'Unassigned'}</td><td><button type="button" className="apx-btn2" onClick={()=>startEditTrainingStudent(st)}>Edit Student</button></td></tr>)}</tbody></table></div>
          {editingTrainingStudent && visibleStudents.some(st=>st.id===editingTrainingStudent) && <div className="apx-card" id="apx-edit-training-student-form"><h3>Edit Student</h3><form onSubmit={saveTrainingStudentEdit}><div className="apx-grid">
            <Field label="Student Full Name" value={trainingStudentEditForm.full_name||''} onChange={v=>setTrainingStudentEditForm(p=>({...p,full_name:v}))} required />
            <Field label="Mobile Number" value={trainingStudentEditForm.mobile||''} onChange={v=>setTrainingStudentEditForm(p=>({...p,mobile:v}))} required />
            <Field label="Email" type="email" value={trainingStudentEditForm.email||''} onChange={v=>setTrainingStudentEditForm(p=>({...p,email:v}))} />
            <label className="apx-label">Category<select className="apx-input" value={trainingStudentEditForm.training_category||'IT'} onChange={e=>setTrainingStudentEditForm(p=>({...p,training_category:e.target.value}))}><option>IT</option><option>Non-IT</option><option>HR</option></select></label>
            <Field label="Course" value={trainingStudentEditForm.course_name||''} onChange={v=>setTrainingStudentEditForm(p=>({...p,course_name:v}))} required />
            <Field label="Course Fee (₹)" type="number" value={trainingStudentEditForm.course_fee||''} onChange={v=>setTrainingStudentEditForm(p=>({...p,course_fee:v}))} required />
            <Field label="Batch" value={trainingStudentEditForm.batch_name||''} onChange={v=>setTrainingStudentEditForm(p=>({...p,batch_name:v}))} />
            <Field label="Training Start Date" type="date" value={trainingStudentEditForm.training_start_date||''} onChange={v=>setTrainingStudentEditForm(p=>({...p,training_start_date:v}))} />
            <Field label="Training End Date" type="date" value={trainingStudentEditForm.training_end_date||''} onChange={v=>setTrainingStudentEditForm(p=>({...p,training_end_date:v}))} />
            <label className="apx-label">Status<select className="apx-input" value={trainingStudentEditForm.status||'Enrolled'} onChange={e=>setTrainingStudentEditForm(p=>({...p,status:e.target.value}))}>{['Enquiry','Enrolled','Active','In Training','Completed','On Hold','Dropped','Withdrawn'].map(v=><option key={v}>{v}</option>)}</select></label>
            <Field label="Reference" value={trainingStudentEditForm.reference_source||''} onChange={v=>setTrainingStudentEditForm(p=>({...p,reference_source:v}))} />
            <Field label="Notes" value={trainingStudentEditForm.notes||''} onChange={v=>setTrainingStudentEditForm(p=>({...p,notes:v}))} />
          </div><button className="apx-btn" type="submit">Update Student</button> <button className="apx-btn2" type="button" onClick={()=>{setEditingTrainingStudent(null);setTrainingStudentEditForm({})}}>Cancel</button></form></div>}
          {!visibleStudents.length && <p className="apx-muted">Ee category / batch lo students leru.</p>}
        </div>
        <div className="apx-card">
          <h3>Daily Attendance Sheet</h3>
          <form onSubmit={addTrainingAttendance}>
            <div className="apx-grid">
              <label className="apx-label">Student<select className="apx-input" value={trainingAttendanceForm.student_id} onChange={e=>setTrainingAttendanceForm(p=>({...p,student_id:e.target.value}))} required><option value="">Select student</option>{visibleStudents.map(st=><option key={st.id} value={st.id}>{st.full_name} — {st.batch_name||'Unassigned'}</option>)}</select></label>
              <Field label="Attendance Date" type="date" value={trainingAttendanceForm.attendance_date} onChange={v=>setTrainingAttendanceForm(p=>({...p,attendance_date:v}))} required />
              <label className="apx-label">Status<select className="apx-input" value={trainingAttendanceForm.attendance_status} onChange={e=>setTrainingAttendanceForm(p=>({...p,attendance_status:e.target.value}))}>{['Present','Absent','Leave'].map(v=><option key={v}>{v}</option>)}</select></label>
              <Field label="Topic / Session" value={trainingAttendanceForm.topic} onChange={v=>setTrainingAttendanceForm(p=>({...p,topic:v}))} />
            </div>
            <button className="apx-btn" type="submit" disabled={!visibleStudents.length}>Save Attendance</button>
          </form>
          <h3>Attendance History</h3>
          <div className="apx-tablewrap"><table className="apx-table"><thead><tr><th>Student</th><th>Date</th><th>Status</th><th>Topic</th></tr></thead><tbody>{visibleAttendance.slice(0,60).map(a=>{const st=trainingStudents.find(x=>x.id===a.student_id)||{};return <tr key={a.id}><td>{st.full_name||'Student'}</td><td>{a.attendance_date}</td><td>{a.attendance_status}</td><td>{a.topic||'—'}</td></tr>})}</tbody></table></div>
        </div>
        <button className="apx-btn2" onClick={logout}>Logout</button>
      </section>
    )
  }

  function openUKEnquiry(program) {
    setEnquiryForm({ full_name: '', mobile: '', email: '', program_name: program, qualification: '' })
    setMessage('')
    setPage('enquiry')
  }

  function UKProgrammePage() {
    return (
      <section className="apx-section apx-uk-page" aria-labelledby="apx-uk-title">
        <style>{`
          .apx-uk-page {max-width:1120px;margin:0 auto;padding:32px 18px 48px;text-align:left;box-sizing:border-box;}
          .apx-uk-page *{box-sizing:border-box;}
          .apx-uk-hero{display:grid;grid-template-columns:1.22fr .78fr;background:#102d48;border-radius:24px;overflow:hidden;min-height:350px;color:#fff;}
          .apx-uk-hero-copy{padding:clamp(24px,4.8vw,54px);display:flex;flex-direction:column;justify-content:center;align-items:flex-start;}
          .apx-uk-kicker{font-size:12px!important;font-weight:800;letter-spacing:1.5px;color:#9bdccc!important;margin:0 0 16px!important;}
          #root .apx-app #apx-uk-title{font-size:clamp(33px,5vw,53px)!important;line-height:1.12!important;letter-spacing:-1.5px!important;color:#fff!important;font-weight:800;margin:0 0 16px!important;}
          .apx-uk-hero-copy>p:not(.apx-uk-kicker){max-width:560px;color:#dce9f6;line-height:1.7;font-size:16px;margin:0 0 22px;}
          .apx-uk-hero img{width:100%;height:100%;object-fit:cover;display:block;min-height:300px;}
          .apx-uk-page .apx-uk-action{background:#d8f3ea!important;color:#173652!important;border:0!important;border-radius:10px;padding:13px 19px;font-weight:750;cursor:pointer;margin:0;}
          .apx-uk-page .apx-uk-action:hover{background:#bce9d9!important;}
          .apx-uk-facts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin:18px 0 36px;}
          .apx-uk-facts article{border:1px solid #d9e5ef;border-radius:16px;padding:20px;background:#fff;display:flex;flex-direction:column;gap:5px;color:#14324e;}
          .apx-uk-facts strong{font-size:clamp(22px,3.5vw,31px);line-height:1.2;color:#163b59;}
          .apx-uk-facts span{font-size:13px;color:#51677e;}
          .apx-uk-page h2{font-size:clamp(23px,3vw,31px)!important;font-weight:750;line-height:1.2!important;margin:0 0 16px!important;}
          .apx-uk-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin:0 0 32px;}
          .apx-uk-cards article,.apx-uk-panel{background:#fff;border:1px solid #d9e5ef;border-radius:16px;padding:22px;color:#20364c;}
          #root .apx-app .apx-uk-cards h3,#root .apx-app .apx-uk-panel h3{font-size:18px;line-height:1.3;color:#153751!important;margin:0 0 10px!important;}
          .apx-uk-cards p,.apx-uk-panel p{font-size:14px;color:#52677a;line-height:1.65;margin:0 0 12px;}
          .apx-uk-cards ul{padding-left:19px;margin:0;color:#324a60;font-size:14px;line-height:1.7;}
          .apx-uk-panel{margin:0 0 16px;display:flex;gap:24px;align-items:center;justify-content:space-between;flex-wrap:wrap;}
          .apx-uk-panel>div{flex:1 1 260px;}
          .apx-uk-panel button{flex:0 0 auto;max-width:100%;}
          .apx-uk-price{font-size:26px;font-weight:800;color:#163b59;margin:0 0 6px;}
          .apx-uk-note{color:#63758a;font-size:13px;line-height:1.65;margin:16px 0 0;}
          @media(max-width:760px){.apx-uk-hero{grid-template-columns:1fr}.apx-uk-hero img{min-height:185px;height:210px}.apx-uk-cards{grid-template-columns:1fr}.apx-uk-facts{gap:7px}.apx-uk-facts article{padding:13px 10px}.apx-uk-page{padding:20px 12px 38px}.apx-uk-panel{gap:12px}}
          @media(max-width:365px){.apx-uk-facts{grid-template-columns:1fr}.apx-uk-facts article{flex-direction:row;align-items:center;justify-content:space-between}}
        `}</style>
        <div className="apx-uk-hero">
          <div className="apx-uk-hero-copy">
            <p className="apx-uk-kicker">APX WORK’S · UNITED KINGDOM</p>
            <h1 id="apx-uk-title">Build your IT career.<br/>Learn from anywhere.</h1>
            <p>Register your interest in our planned instructor-led online IT training for UK students, graduates and career changers. Learn through practical projects and personalised guidance.</p>
            <button type="button" className="apx-uk-action" onClick={() => openUKEnquiry('UK IT Training – Free Demo')}>Request a free demo</button>
          </div>
          <img src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1000&q=85" alt="Learners working together on laptops" loading="lazy"/>
        </div>
        <div className="apx-uk-facts">
          <article><strong>4 months</strong><span>Live online learning</span></article>
          <article><strong>Live classes</strong><span>Instructor-led learning</span></article>
          <article><strong>From £900</strong><span>Total training fee</span></article>
        </div>
        <h2>What the training programme includes</h2>
        <div className="apx-uk-cards">
          <article><h3>Practical IT skills</h3><ul><li>Instructor-led lessons</li><li>Hands-on coding and projects</li><li>Assignments and assessments</li><li>Course completion certificate, subject to completion</li></ul></article>
          <article><h3>Career development</h3><ul><li>CV and LinkedIn profile guidance</li><li>Technical interview preparation</li><li>Mock interviews</li><li>Career planning and mentoring</li></ul></article>
          <article><h3>Career opportunities</h3><ul><li>Guidance on suitable UK vacancy sources</li><li>Job application guidance</li><li>Interview preparation for relevant roles</li><li>Employer eligibility and right-to-work requirements apply</li></ul></article>
        </div>
        <div className="apx-uk-panel">
          <div><h3>Training fee</h3><div className="apx-uk-price">From £900</div><p>Example payment plan for the £900 course: four monthly instalments of £225. The course track, timetable, final price and student training agreement, including cancellation and refund terms, will be confirmed before enrolment. This is an interest form only; no payment is collected online.</p></div>
          <button type="button" className="apx-btn" onClick={() => openUKEnquiry('UK IT Training – Programme Enquiry')}>Register interest</button>
        </div>
        <div className="apx-uk-panel">
          <div><h3>UK university admissions enquiries</h3><p>Interested in studying in the UK? Tell us about your intended course and intake. Admissions support is exploratory and subject to confirmed arrangements and each university’s official entry rules. No university partnership or admission is guaranteed.</p></div>
          <button type="button" className="apx-btn" onClick={() => { setMessage(''); setPage('uk-admissions') }}>Explore UK admissions</button>
        </div>
        <p className="apx-uk-note">APX WORK’S operates from India and is developing virtual UK business relationships. Training is a voluntary standalone service, not a condition of access to job-search assistance. No interview, job, visa or admission is guaranteed. Any candidate job-search support is offered separately without a candidate placement fee and subject to applicable requirements.</p>
      </section>
    )
  }

  function UKProgrammeBanner() {
    return (
      <section className="apx-netlify-section apx-uk-banner" aria-label="UK online programmes">
        <style>{`#root .apx-app .apx-uk-banner h2{color:#fff!important} #root .apx-app .apx-uk-banner .apx-btn{background:#d8f3ea!important;color:#173652!important;border:0!important}`}</style>
        <div style={{background:'#102d48',color:'#fff',borderRadius:20,padding:'clamp(22px,4vw,42px)',display:'flex',flexWrap:'wrap',gap:24,alignItems:'center',justifyContent:'space-between',textAlign:'left'}}>
          <div style={{flex:'1 1 300px',minWidth:0}}>
            <p style={{color:'#9bdccc',fontSize:12,fontWeight:800,letterSpacing:1.4,margin:'0 0 10px'}}>APX WORK’S · UK PROGRAMMES</p>
            <h2 style={{color:'#fff',fontSize:'clamp(25px,3.5vw,35px)',lineHeight:1.2,margin:'0 0 12px'}}>Online IT training for UK learners</h2>
            <p style={{color:'#dce9f6',fontSize:15,lineHeight:1.65,margin:0}}>A planned four-month programme with practical learning, interview preparation and career guidance.</p>
          </div>
          <button type="button" className="apx-btn" style={{background:'#d8f3ea',color:'#173652',border:0,margin:0}} onClick={() => setPage('uk-programmes')}>Explore UK programmes</button>
        </div>
      </section>
    )
  }

  function EnquiryPage() {
    return (
      <div id="apx-enquiry-form" className="apx-card" style={{ maxWidth: 600, margin: '25px auto', scrollMarginTop: 110 }}>
        <h2>APX Enquiry Form</h2>
        <p className="apx-muted">Course, internship, workshop, recruitment or company empanelment enquiry.</p>
        {enquiryForm.program_name.startsWith('UK ') && <div className="apx-card" style={{background:'#f8fbff',borderColor:'#d2e3fc'}}><h3 style={{marginTop:0}}>UK programme enquiry</h3><p>Share your contact details and qualification so we can follow up. This is an enquiry, not an enrolment or payment. Please do not submit identity documents, passwords or financial details.</p></div>}
        {Notice()}
        {(() => {
          const selectedCourse = courses.find(c => c.name === enquiryForm.program_name)
          const isWebsiteService = enquiryForm.program_name === 'Custom Website Development'
          return isWebsiteService ? (
            <div className="apx-card" style={{ background: '#f8fbff', borderColor: '#d2e3fc' }}>
              <h3 style={{ marginTop: 0 }}>Custom Website Development</h3>
              <p>APX creates websites based on your business or project requirements.</p>
              <p><b>Pricing:</b> Custom quotation based on pages, design, features, integrations, content and project complexity.</p>
              <p className="apx-muted">Share your requirements below. Our team will review the scope and provide a quotation.</p>
            </div>
          ) : selectedCourse ? (
            <div className="apx-card" style={{ background: '#f8fbff', borderColor: '#d2e3fc' }}>
              <h3 style={{ marginTop: 0 }}>{selectedCourse.name}</h3>
              <div className="apx-price">Course Fee: ₹{selectedCourse.fee.toLocaleString('en-IN')}</div>
              <p><b>Duration:</b> {selectedCourse.duration}</p>
              {selectedCourse.payment && <p><b>Payment:</b> {selectedCourse.payment}</p>}
              <p className="apx-muted">Placement assistance is provided; job selection depends on the employer's recruitment process.</p>
            </div>
          ) : null
        })()}
        <form onSubmit={submitEnquiry}>
          <Field label="Full Name" value={enquiryForm.full_name} onChange={v => setEnquiryForm({ ...enquiryForm, full_name: v })} required />
          <Field label="Mobile Number" value={enquiryForm.mobile} onChange={v => setEnquiryForm({ ...enquiryForm, mobile: v })} required />
          <Field label="Email" value={enquiryForm.email} onChange={v => setEnquiryForm({ ...enquiryForm, email: v })} type="email" required />
          <Field label="Course / Service" value={enquiryForm.program_name} onChange={v => setEnquiryForm({ ...enquiryForm, program_name: v })} required />
          <Field label="Qualification / Organization" value={enquiryForm.qualification} onChange={v => setEnquiryForm({ ...enquiryForm, qualification: v })} />
          <button className="apx-btn">Submit Enquiry</button>
        </form>
      </div>
    )
  }

  function Notifications() {
    return (
      <div className="apx-card">
        <h3>Notifications</h3>
        {notifications.map(n => (
          <div key={n.id} style={{ padding: 10, borderBottom: '1px solid #eee' }}>
            <b>{n.title}</b><p>{n.message}</p>
            {!n.read_at && <button className="apx-btn2" onClick={() => markRead(n.id)}>Mark as Read</button>}
          </div>
        ))}
        {!notifications.length && <p className="apx-muted">Notifications levu.</p>}
      </div>
    )
  }

  function CandidateDashboard() {
    return (
      <section className="apx-section">
        <h2>Candidate Dashboard</h2>
        {Notice()}
        <div className="apx-grid">
          <div className="apx-card"><h3>Applications</h3><h2>{applications.length}</h2></div>
          <div className="apx-card"><h3>Saved Jobs</h3><h2>{savedJobs.length}</h2></div>
          <div className="apx-card"><h3>Unread Notifications</h3><h2>{notifications.filter(n => !n.read_at).length}</h2></div>
        </div>
        <div className="apx-card">
          <h3>My Profile</h3>
          <form onSubmit={saveCandidate}>
            <Field label="Full Name" value={candidate.full_name} onChange={v => setCandidate({ ...candidate, full_name: v })} required />
            <Field label="Mobile" value={candidate.mobile} onChange={v => setCandidate({ ...candidate, mobile: v })} />
            <Field label="Email" value={candidate.email} onChange={v => setCandidate({ ...candidate, email: v })} />
            <Field label="Qualification" value={candidate.qualification} onChange={v => setCandidate({ ...candidate, qualification: v })} />
            <Field label="Skills" value={candidate.skills} onChange={v => setCandidate({ ...candidate, skills: v })} />
            <Field label="Preferred Location" value={candidate.preferred_location} onChange={v => setCandidate({ ...candidate, preferred_location: v })} />
            <Field label="Resume URL" value={candidate.resume_url} onChange={v => setCandidate({ ...candidate, resume_url: v })} placeholder="Paste resume link" />
            <p className="apx-muted">Resume URL save option. Direct resume file upload requires Supabase Storage bucket setup.</p>
            <button className="apx-btn">Save Profile</button>
          </form>
        </div>
        <div className="apx-card">
          <h3>My Applications</h3>
          {applications.map(a => <p key={a.id}>{a.jobs?.title || 'Job'} — {a.jobs?.location || 'Location not specified'} — <b>{a.application_status}</b></p>)}
          {!applications.length && <p className="apx-muted">Applications levu.</p>}
        </div>
        <div className="apx-card">
          <h3>Saved Jobs</h3>
          {savedJobs.map(a => <p key={a.id}>{a.jobs?.title || 'Saved job'} — {a.jobs?.location || 'Location not specified'}</p>)}
          {!savedJobs.length && <p className="apx-muted">Saved jobs levu.</p>}
        </div>
        <div className="apx-card">
          <h3>Interview Schedule</h3>
          {interviewSchedules.map(item => (
            <p key={item.id}>
              {new Date(item.scheduled_at).toLocaleString('en-IN')} · {item.interview_mode}
              {item.meeting_link && <> · <a href={item.meeting_link} target="_blank" rel="noreferrer">Join Meeting</a></>}
              {item.location && <> · {item.location}</>}
              · <b>{item.status}</b>
            </p>
          ))}
          {!interviewSchedules.length && <p className="apx-muted">Interviews scheduled levu.</p>}
        </div>
        {Notifications()}
      </section>
    )
  }

  function Applicants() {
    return (
      <div className="apx-card">
        <h3>Applicants & Recruitment</h3>
        {applicants.map(a => (
          <div key={a.id} style={{ borderBottom: '1px solid #e5eaf1', padding: 12 }}>
            <b>{a.candidate?.full_name || 'Candidate'}</b> — {a.job?.title}
            <p className="apx-muted">{a.candidate?.email} · {a.candidate?.mobile} · {a.candidate?.qualification}</p>
            <p>Skills: {a.candidate?.skills || 'Not provided'}</p>
            {a.candidate?.resume_url && <a href={a.candidate.resume_url} target="_blank" rel="noreferrer">View Resume</a>}
            <p>Status: {a.application_status}</p>
            <button className="apx-btn2" onClick={() => updateApplication(a.id, 'reviewing')}>Reviewing</button>
            <button className="apx-btn2" onClick={() => updateApplication(a.id, 'shortlisted')}>Shortlist</button>
            <button className="apx-btn2" onClick={() => updateApplication(a.id, 'rejected')}>Reject</button>
            <button className="apx-btn2" onClick={() => setInterview({ ...interview, applicationId: a.id })}>Select for Interview</button>
          </div>
        ))}
        {!applicants.length && <p className="apx-muted">Applicants inka leru.</p>}
        <form onSubmit={scheduleInterview}>
          <h4>Schedule Interview</h4>
          <label className="apx-label">Applicant
            <select className="apx-input" value={interview.applicationId} onChange={e => setInterview({ ...interview, applicationId: e.target.value })}>
              <option value="">Select applicant</option>
              {applicants.map(a => <option key={a.id} value={a.id}>{a.candidate?.full_name || 'Candidate'} — {a.job?.title}</option>)}
            </select>
          </label>
          <Field label="Date & Time" type="datetime-local" value={interview.scheduledAt} onChange={v => setInterview({ ...interview, scheduledAt: v })} required />
          <label className="apx-label">Mode
            <select className="apx-input" value={interview.mode} onChange={e => setInterview({ ...interview, mode: e.target.value })}>
              <option value="online">Online</option><option value="in_person">In Person</option><option value="phone">Phone</option>
            </select>
          </label>
          <Field label="Meeting Link" value={interview.meetingLink} onChange={v => setInterview({ ...interview, meetingLink: v })} />
          <Field label="Location" value={interview.location} onChange={v => setInterview({ ...interview, location: v })} />
          <button className="apx-btn">Save Interview</button>
        </form>
        <div style={{ marginTop: 20 }}>
          <h4>Scheduled Interviews</h4>
          {interviewSchedules.map(item => (
            <p key={item.id}>
              {new Date(item.scheduled_at).toLocaleString('en-IN')} · {item.interview_mode} · {item.status}
              {item.meeting_link && <> · <a href={item.meeting_link} target="_blank" rel="noreferrer">Meeting link</a></>}
            </p>
          ))}
          {!interviewSchedules.length && <p className="apx-muted">Interviews scheduled levu.</p>}
        </div>
      </div>
    )
  }

  function CompanyDashboard() {
    return (
      <section className="apx-section">
        <h2>Company Dashboard</h2>
        {Notice()}
        <div className="apx-grid">
          <div className="apx-card"><h3>My Job Posts</h3><h2>{myJobs.length}</h2></div>
          <div className="apx-card"><h3>Applicants</h3><h2>{applicants.length}</h2></div>
        </div>
        <div className="apx-card">
          <h3>Company Profile</h3>
          <form onSubmit={saveCompany}>
            <Field label="Company Name" value={company.company_name} onChange={v => setCompany({ ...company, company_name: v })} required />
            <Field label="Contact Person" value={company.contact_person} onChange={v => setCompany({ ...company, contact_person: v })} />
            <Field label="Official Email" value={company.official_email} onChange={v => setCompany({ ...company, official_email: v })} />
            <Field label="Mobile" value={company.mobile} onChange={v => setCompany({ ...company, mobile: v })} />
            <Field label="Location" value={company.location} onChange={v => setCompany({ ...company, location: v })} />
            <button className="apx-btn">Save Company Profile</button>
          </form>
        </div>
        <div className="apx-card">
          <h3>Post a Job</h3>
          <form onSubmit={postJob}>
            <Field label="Job Title" value={jobForm.title} onChange={v => setJobForm({ ...jobForm, title: v })} required />
            <label className="apx-label">Description
              <textarea className="apx-input" rows="4" value={jobForm.description} onChange={e => setJobForm({ ...jobForm, description: e.target.value })} />
            </label>
            <Field label="Location" value={jobForm.location} onChange={v => setJobForm({ ...jobForm, location: v })} />
            <Field label="Salary" value={jobForm.salary} onChange={v => setJobForm({ ...jobForm, salary: v })} />
            <label className="apx-label">Job Type
              <select className="apx-input" value={jobForm.job_type} onChange={e => setJobForm({ ...jobForm, job_type: e.target.value })}>
                <option>Full Time</option><option>Part Time</option><option>Contract</option><option>Internship</option>
              </select>
            </label>
            <Field label="Openings" type="number" value={jobForm.openings} onChange={v => setJobForm({ ...jobForm, openings: v })} />
            <button className="apx-btn">Submit Job for Approval</button>
          </form>
        </div>
        <div className="apx-card">
          <h3>My Jobs</h3>
          {myJobs.map(j => <p key={j.id}><b>{j.title}</b> — {j.status} — {j.location}</p>)}
        </div>
        {Applicants()}
      </section>
    )
  }

  function RecruiterDashboard() {
    return (
      <section className="apx-section">
        <h2>Recruiter Dashboard</h2>
        <p className="apx-muted">Assigned company recruitment workspace.</p>
        <div className="apx-grid">
          <div className="apx-card"><h3>Assigned Jobs</h3><h2>{myJobs.length}</h2></div>
          <div className="apx-card"><h3>Applicants</h3><h2>{applicants.length}</h2></div>
        </div>
        <div className="apx-card">
          <h3>Assigned Job Openings</h3>
          {myJobs.map(j => <p key={j.id}>{j.title} — {j.location} — {j.status}</p>)}
        </div>
        {Applicants()}
        {Notifications()}
      </section>
    )
  }


  const ukTrackedSourceIds=new Set(ukCases.map(c=>c.source_enquiry_id).filter(Boolean))
  const ukRecords=[
    ...ukCases.map(c=>({...c, recordKey:c.id, saved:true})),
    ...enquiries.filter(e=>/^UK (IT Training|University Admissions)/i.test(e.program_name||'')&&!ukTrackedSourceIds.has(e.id)).map(e=>({
      recordKey:'enquiry-'+e.id,source_enquiry_id:e.id,full_name:e.full_name,mobile:e.mobile,email:e.email,case_type:/admission/i.test(e.program_name)?'Admissions':'Training',stage:e.status==='Joined'?'Enrolled':e.status==='Contacted'?'Contacted':'New',created_at:e.created_at,notes:e.qualification||'',follow_up:'',agreed_fee_gbp:''
    }))
  ]
  const ukLearners=ukCases.filter(c=>c.case_type==='Training'&&c.stage==='Enrolled')
  const ukPaidFor=id=>ukPayments.filter(p=>p.case_id===id).reduce((n,p)=>n+Number(p.amount_gbp||0),0)
  const ukTotalFees=ukLearners.reduce((n,c)=>n+Number(c.agreed_fee_gbp||0),0)
  const ukTotalPaid=ukPayments.reduce((n,p)=>n+Number(p.amount_gbp||0),0)
  const ukBalance=ukLearners.reduce((n,c)=>n+Math.max(0,Number(c.agreed_fee_gbp||0)-ukPaidFor(c.id)),0)

  function openUKCase(record=null,type='Training') {
    setUkCaseForm(record?{...record,agreed_fee_gbp:record.agreed_fee_gbp??'',follow_up:record.follow_up||'',notes:record.notes||''}:{full_name:'',mobile:'',email:'',case_type:type,stage:'New',follow_up:'',notes:'',agreed_fee_gbp:''})
  }
  async function saveUKCase(e) {
    e.preventDefault()
    if (!ukCaseForm||role!=='admin') return
    const f=ukCaseForm
    if (!f.full_name.trim()) return notice('Enter the learner name.',true)
    const payload={full_name:f.full_name.trim(),mobile:f.mobile||null,email:f.email||null,case_type:f.case_type,stage:f.stage,follow_up:f.follow_up||null,notes:f.notes||null,agreed_fee_gbp:f.case_type==='Training'&&f.agreed_fee_gbp!==''?Number(f.agreed_fee_gbp):null,source_enquiry_id:f.source_enquiry_id||null,updated_at:new Date().toISOString()}
    const query=f.id?supabase.from('apx_uk_cases').update(payload).eq('id',f.id):supabase.from('apx_uk_cases').insert({...payload,created_by:session.user.id})
    const {error}=await query.select('id').single()
    if(error)return notice('UK record save failed: '+error.message,true)
    setUkCaseForm(null)
    if(payload.source_enquiry_id){
      const status=payload.stage==='New'?'New':payload.stage==='Enrolled'?'Joined':'Contacted'
      const {error:syncError}=await supabase.from('course_enquiries').update({status}).eq('id',payload.source_enquiry_id)
      if(syncError)notice('UK case saved; original enquiry status was not updated.',true)
      else notice('UK case saved.')
    }else notice('UK case saved.')
    await loadAdmin({silent:true})
  }
  async function recordUKPayment(e) {
    e.preventDefault()
    if(role!=='admin'||!financeUnlocked)return notice('Unlock Finance before recording a payment.',true)
    const f=ukPaymentForm,learner=ukLearners.find(c=>c.id===f.case_id),amount=Number(f.amount_gbp)
    if(!learner||learner.agreed_fee_gbp===null||!Number.isFinite(amount)||amount<=0)return notice('Select an enrolled UK learner with an agreed fee and enter a valid amount.',true)
    if(amount>Math.max(0,Number(learner.agreed_fee_gbp)-ukPaidFor(learner.id)))return notice('Payment exceeds the outstanding agreed fee.',true)
    const {error}=await supabase.from('apx_uk_payments').insert({case_id:f.case_id,amount_gbp:amount,payment_date:f.payment_date,installment_no:Number(f.installment_no)||null,payment_method:f.payment_method,reference_no:f.reference_no||null,notes:f.notes||null,recorded_by:session.user.id})
    if(error)return notice(error.message,true)
    setUkPaymentForm({case_id:'',amount_gbp:'',payment_date:new Date().toISOString().slice(0,10),installment_no:'1',payment_method:'Bank Transfer',reference_no:'',notes:''})
    notice('GBP payment recorded.')
    await loadAdmin({silent:true})
  }
  function openAdminJob(job=null) {
    setAdminJobEdit(job?{...job}:{company_user_id:'',title:'',description:'',location:'',salary:'',job_type:'Full Time',openings:1,status:'pending'})
  }
  async function saveAdminJob(e) {
    e.preventDefault()
    if(role!=='admin'||!adminJobEdit)return
    const f=adminJobEdit
    if(!f.company_user_id||!f.title.trim())return notice('Select a registered employer and enter a job title.',true)
    const sourceJob=allJobs.find(j=>j.id===f.id && j.company_user_id===f.company_user_id && j.sourceEmployer)
    const employer=sourceJob ? {company_name:sourceJob.sourceEmployer} : companies.find(c=>c.user_id===f.company_user_id)
    if(!employer)return notice('Choose a registered employer.',true)
    if(employer.company_name&&String(f.description||'').toLowerCase().includes(employer.company_name.toLowerCase()))return notice('Remove the employer name from the public job description. It is stored separately.',true)
    const payload={company_user_id:f.company_user_id,title:f.title.trim(),description:f.description||'',location:f.location||'',salary:f.salary||'',job_type:f.job_type,openings:Math.max(1,Number(f.openings)||1)}
    const q=f.id?supabase.from('jobs').update(payload).eq('id',f.id):supabase.from('jobs').insert({...payload,status:'pending'})
    const {error}=await q.select('id').single()
    if(error)return notice(error.message,true)
    setAdminJobEdit(null);setAdminJobTab(f.id?(f.status==='active'?'Active Jobs':f.status==='closed'?'Archived':'Drafts'):'Drafts')
    notice(f.id?'Job updated.':'Pending job created. Review and approve before publishing.')
    await loadAdmin({silent:true});await loadJobs()
  }
  async function saveAdminPassword(e) {
    e.preventDefault()
    if(adminPasswordForm.password.length<10||adminPasswordForm.password!==adminPasswordForm.confirm)return notice('Use at least 10 characters and matching passwords.',true)
    const {error}=await supabase.auth.updateUser({password:adminPasswordForm.password})
    if(error)return notice(error.message,true)
    setAdminPasswordForm({password:'',confirm:''});notice('Account password updated.')
  }


  function UKPaymentWorkspace() {
    if(!financeUnlocked)return <div className="apx-admin-panel"><h3>Finance access</h3><p>UK payment records use the existing protected Finance workspace.</p><button className="apx-train-primary" onClick={()=>{setFinanceCurrency('GBP');setDashboardSection('Financial Information')}}>Open Finance</button></div>
    const gbp=v=>apxMoney(v,'GBP')
    const months=apxMonthBuckets().map(m=>({...m,value:ukPayments.filter(p=>String(p.payment_date).slice(0,7)===m.key).reduce((n,p)=>n+Number(p.amount_gbp||0),0)}))
    return <div className="apx-workspace-stack">
      <div className="apx-analytics-grid"><ApxChartPanel title="UK fee collection · GBP" subtitle="Agreed learner fees only"><ApxRing items={[{label:'Collected',value:ukTotalPaid,color:'#0baf9d'},{label:'Outstanding',value:ukBalance,color:'#8cb7ee'}]} totalLabel="Paid + balance" format={gbp}/></ApxChartPanel><ApxChartPanel title="Monthly UK collections" subtitle="Payments received in pounds"><ApxBars items={months} format={gbp}/></ApxChartPanel></div>
      <details className="apx-module-card apx-add-record"><summary>＋ Record UK payment</summary><form className="apx-module-form" onSubmit={recordUKPayment}>
        <label>Learner<select required value={ukPaymentForm.case_id} onChange={e=>setUkPaymentForm(p=>({...p,case_id:e.target.value}))}><option value="">Select enrolled learner</option>{ukLearners.filter(c=>c.agreed_fee_gbp!==null).map(c=><option key={c.id} value={c.id}>{c.full_name} · {gbp(Math.max(0,Number(c.agreed_fee_gbp)-ukPaidFor(c.id)))} due</option>)}</select></label>
        <label>Amount (£)<input type="number" min="0.01" step=".01" required value={ukPaymentForm.amount_gbp} onChange={e=>setUkPaymentForm(p=>({...p,amount_gbp:e.target.value}))}/></label>
        <label>Payment date<input type="date" required value={ukPaymentForm.payment_date} onChange={e=>setUkPaymentForm(p=>({...p,payment_date:e.target.value}))}/></label>
        <label>Instalment<select value={ukPaymentForm.installment_no} onChange={e=>setUkPaymentForm(p=>({...p,installment_no:e.target.value}))}>{[1,2,3,4].map(i=><option key={i}>{i}</option>)}</select></label>
        <label>Method<select value={ukPaymentForm.payment_method} onChange={e=>setUkPaymentForm(p=>({...p,payment_method:e.target.value}))}>{['Bank Transfer','Card','Other'].map(x=><option key={x}>{x}</option>)}</select></label>
        <label>Reference<input value={ukPaymentForm.reference_no} onChange={e=>setUkPaymentForm(p=>({...p,reference_no:e.target.value}))}/></label>
        <label>Notes<input value={ukPaymentForm.notes} onChange={e=>setUkPaymentForm(p=>({...p,notes:e.target.value}))}/></label><div className="apx-form-submit"><button className="apx-train-primary">Save Payment</button></div>
      </form></details>
      <section className="apx-admin-panel"><h3>UK learner balances</h3><div className="apx-module-table"><table><thead><tr><th>Learner</th><th>Agreed fee</th><th>Paid</th><th>Balance</th><th>Instalments</th></tr></thead><tbody>{ukLearners.map(c=><tr key={c.id}><td>{c.full_name}</td><td>{c.agreed_fee_gbp===null?'Not agreed':gbp(c.agreed_fee_gbp)}</td><td>{gbp(ukPaidFor(c.id))}</td><td>{c.agreed_fee_gbp===null?'—':gbp(Math.max(0,Number(c.agreed_fee_gbp)-ukPaidFor(c.id)))}</td><td>{ukPayments.filter(p=>p.case_id===c.id).length}</td></tr>)}</tbody></table>{!ukLearners.length&&<ApxEmpty text="Enrolled UK learners will appear here."/>}</div></section>
      <section className="apx-admin-panel"><h3>UK payment history</h3><div className="apx-module-table"><table><thead><tr><th>Date</th><th>Learner</th><th>Amount</th><th>Instalment</th><th>Method</th><th>Reference</th></tr></thead><tbody>{ukPayments.map(p=><tr key={p.id}><td>{apxDate(p.payment_date)}</td><td>{ukCases.find(c=>c.id===p.case_id)?.full_name||'Learner'}</td><td>{gbp(p.amount_gbp)}</td><td>{p.installment_no||'—'}</td><td>{p.payment_method}</td><td>{p.reference_no||'—'}</td></tr>)}</tbody></table>{!ukPayments.length&&<ApxEmpty/>}</div></section>
    </div>
  }
  function UKAdminWorkspace() {
    const type=ukTab==='Admissions Enquiries'?'Admissions':'Training'
    const stages=type==='Admissions'?['New','Contacted','Preparing application','Application submitted','Offer under review','Closed']:['New','Contacted','Demo booked','Enrolled','Closed']
    const records=ukRecords.filter(c=>(ukTab==='Learners'?c.case_type==='Training'&&c.stage==='Enrolled':c.case_type===type))
    const filtered=records.filter(c=>[c.full_name,c.email,c.mobile,c.stage].join(' ').toLowerCase().includes(ukSearch.toLowerCase()))
    return <div className="apx-workspace-stack">
      <nav className="apx-workspace-tabs" aria-label="UK workspaces">{['Training Enquiries','Admissions Enquiries','Learners','Payments'].map(t=><button key={t} type="button" className={t===ukTab?'active':''} onClick={()=>{setUkTab(t);setUkCaseForm(null)}}>{t}</button>)}</nav>
      {ukTab==='Payments'?UKPaymentWorkspace():<>
        <div className="apx-analytics-grid"><ApxChartPanel title={type==='Admissions'?'Admissions enquiry pipeline':'UK training enquiry pipeline'} subtitle="Current stage of each enquiry"><ApxBars items={stages.map(label=>({label,value:records.filter(c=>c.stage===label).length}))} horizontal/></ApxChartPanel><ApxChartPanel title={type==='Admissions'?'University admission enquiries':'UK IT Training'} subtitle="Virtual UK business presence">{type==='Admissions'?<><div className="apx-insight-list"><div><span>Enquiries</span><b>{records.length}</b></div><div><span>Applications submitted</span><b>{records.filter(c=>c.stage==='Application submitted').length}</b></div><div><span>Offer under review</span><b>{records.filter(c=>c.stage==='Offer under review').length}</b></div></div><p>Track enquiries and follow-ups. No university partnership or admission is guaranteed.</p></>:<div className="apx-insight-list"><div><span>Planned duration</span><b>4 months</b></div><div><span>Training fee</span><b>From £900</b></div><div><span>Example instalments for £900</span><b>£225 × 4</b></div><div><span>Delivery</span><b>Online</b></div></div>}</ApxChartPanel></div>
        <section className="apx-admin-panel"><div className="apx-workspace-toolbar"><h3>{ukTab==='Learners'?'Enrolled UK learners':'Enquiry management'}</h3><button className="apx-train-primary" onClick={()=>openUKCase(null,type)}>＋ Add UK Enquiry</button></div><input className="apx-workspace-search" placeholder="Search UK names, contact or stage" value={ukSearch} onChange={e=>setUkSearch(e.target.value)}/><div className="apx-module-table"><table><thead><tr><th>Name</th><th>Contact</th><th>Type</th><th>Date</th><th>Stage</th><th>Follow-up</th><th>Action</th></tr></thead><tbody>{filtered.map(c=><tr key={c.recordKey}><td><b>{c.full_name}</b></td><td>{c.email||c.mobile||'—'}</td><td>{c.case_type}</td><td>{apxDate(c.created_at)}</td><td><span className="apx-train-pill">{c.stage}</span></td><td>{c.follow_up||'—'}</td><td><button className="apx-admin-back" onClick={()=>openUKCase(c)}>View / Edit</button></td></tr>)}</tbody></table>{!filtered.length&&<ApxEmpty text="No matching UK records. Public UK enquiries will appear automatically."/>}</div></section>
        {ukCaseForm&&<div className="apx-admin-drawer" role="dialog" aria-label="UK enquiry details"><div className="apx-workspace-toolbar"><h3>{ukCaseForm.id?'Edit UK case':'UK enquiry details'}</h3><button className="apx-admin-back" onClick={()=>setUkCaseForm(null)}>Close</button></div><form className="apx-module-form" onSubmit={saveUKCase}>
          <label>Full name<input required value={ukCaseForm.full_name} onChange={e=>setUkCaseForm(p=>({...p,full_name:e.target.value}))}/></label><label>Email<input type="email" value={ukCaseForm.email||''} onChange={e=>setUkCaseForm(p=>({...p,email:e.target.value}))}/></label><label>Mobile<input value={ukCaseForm.mobile||''} onChange={e=>setUkCaseForm(p=>({...p,mobile:e.target.value}))}/></label>
          <label>Type<select value={ukCaseForm.case_type} disabled={!!ukCaseForm.id} onChange={e=>setUkCaseForm(p=>({...p,case_type:e.target.value,stage:'New'}))}><option>Training</option><option>Admissions</option></select></label>
          <label>Stage<select value={ukCaseForm.stage} onChange={e=>setUkCaseForm(p=>({...p,stage:e.target.value}))}>{(ukCaseForm.case_type==='Training'?['New','Contacted','Demo booked','Enrolled','Closed']:['New','Contacted','Preparing application','Application submitted','Offer under review','Closed']).map(t=><option key={t}>{t}</option>)}</select></label>
          <label>Follow-up date<input type="date" value={ukCaseForm.follow_up||''} onChange={e=>setUkCaseForm(p=>({...p,follow_up:e.target.value}))}/></label>
          {ukCaseForm.case_type==='Training'&&<label>Agreed total fee (£)<input type="number" min="0" step=".01" placeholder="Not yet agreed" value={ukCaseForm.agreed_fee_gbp} onChange={e=>setUkCaseForm(p=>({...p,agreed_fee_gbp:e.target.value}))}/></label>}
          <label>Notes<textarea rows="3" value={ukCaseForm.notes} onChange={e=>setUkCaseForm(p=>({...p,notes:e.target.value}))}/></label><button className="apx-train-primary">Save UK Case</button>
        </form></div>}
      </>}
    </div>
  }
  function AdminJobsWorkspace() {
    const selectedStatus=adminJobTab==='Active Jobs'?'active':adminJobTab==='Drafts'?'pending':'closed'
    const employerName=j=>j.sourceEmployer||companies.find(c=>c.user_id===j.company_user_id)?.company_name||'Employer not linked'
    const list=allJobs.filter(j=>j.status===selectedStatus&&[j.title,j.location,employerName(j)].join(' ').toLowerCase().includes(adminJobSearch.toLowerCase()))
    const apps=allJobs.map(j=>({label:j.title,value:adminApplications.filter(a=>a.job_id===j.id).length})).sort((a,b)=>b.value-a.value).slice(0,6)
    return <div className="apx-workspace-stack"><nav className="apx-workspace-tabs" aria-label="Jobs workspaces">{['Active Jobs','Drafts','Applications','Employers','Archived'].map(t=><button key={t} className={adminJobTab===t?'active':''} onClick={()=>setAdminJobTab(t)}>{t}</button>)}</nav>
      <div className="apx-analytics-grid"><ApxChartPanel title="Applications by role" subtitle="Applications from the shared jobs database"><ApxBars items={apps} horizontal/></ApxChartPanel><ApxChartPanel title="Job status"><ApxRing items={[{label:'Active',value:allJobs.filter(j=>j.status==='active').length},{label:'Pending',value:allJobs.filter(j=>j.status==='pending').length},{label:'Closed',value:allJobs.filter(j=>j.status==='closed').length}]} totalLabel="Job records"/></ApxChartPanel></div>
      {adminJobTab==='Applications'?<section className="apx-admin-panel"><h3>Applications</h3><div className="apx-module-table"><table><thead><tr><th>Candidate</th><th>Role</th><th>Applied</th><th>Stage</th></tr></thead><tbody>{adminApplications.map(a=><tr key={a.id}><td>{adminCandidates.find(c=>c.user_id===a.candidate_user_id)?.full_name||'Candidate'}</td><td>{allJobs.find(j=>j.id===a.job_id)?.title||'Job'}</td><td>{apxDate(a.created_at)}</td><td><select value={a.application_status} onChange={e=>updateApplication(a.id,e.target.value)}>{['submitted','reviewing','shortlisted','rejected','selected'].map(x=><option key={x}>{x}</option>)}</select></td></tr>)}</tbody></table>{!adminApplications.length&&<ApxEmpty/>}</div></section>:adminJobTab==='Employers'?<section className="apx-admin-panel"><div className="apx-workspace-toolbar"><h3>Registered employers</h3><button className="apx-admin-back" onClick={()=>setDashboardSection('Empanelment')}>Company Empanelment</button></div><div className="apx-module-table"><table><thead><tr><th>Company</th><th>Jobs</th></tr></thead><tbody>{companies.map(c=><tr key={c.user_id}><td>{c.company_name}</td><td>{allJobs.filter(j=>j.company_user_id===c.user_id).length}</td></tr>)}</tbody></table>{!companies.length&&<ApxEmpty/>}</div></section>:<div className="apx-analytics-grid apx-jobs-layout"><section className="apx-admin-panel"><div className="apx-workspace-toolbar"><h3>Job Openings</h3><button className="apx-train-primary" onClick={()=>openAdminJob()}>＋ Add Job</button></div><input className="apx-workspace-search" value={adminJobSearch} onChange={e=>setAdminJobSearch(e.target.value)} placeholder="Search title, employer or location"/><div className="apx-module-table"><table><thead><tr><th>Role</th><th>Employer (internal)</th><th>Location</th><th>Applications</th><th>Status</th><th>Actions</th></tr></thead><tbody>{list.map(j=><tr key={j.id}><td><b>{j.title}</b><br/><small>{j.job_type}</small></td><td>{employerName(j)}</td><td>{j.location||'—'}</td><td>{adminApplications.filter(a=>a.job_id===j.id).length}</td><td><span className="apx-train-pill">{j.status}</span></td><td><div className="apx-train-actions"><button className="apx-admin-back" onClick={()=>openAdminJob(j)}>Edit</button>{j.status!=='active'&&<button className="apx-admin-back" onClick={()=>updateJob(j.id,'active')}>Approve</button>}{j.status==='active'&&<button className="apx-admin-back" onClick={()=>updateJob(j.id,'closed')}>Close</button>}<button className="apx-admin-back" onClick={()=>moveToRecycleBin('jobs',j.id,'Job: '+j.title)}>Delete</button></div></td></tr>)}</tbody></table>{!list.length&&<ApxEmpty text="No jobs in this section."/>}</div></section><ApxChartPanel title="Public listing preview"><div className="apx-public-job-preview"><strong>We Are Hiring</strong><p>Company Name: Confidential</p></div><p>Employer names are displayed only inside authorised workspaces. <button className="apx-admin-back" onClick={()=>setPage('jobs')}>Open public careers</button></p></ApxChartPanel></div>}
      {adminJobEdit&&<div className="apx-admin-drawer" role="dialog" aria-label="Job editor"><div className="apx-workspace-toolbar"><h3>{adminJobEdit.id?'Edit Job':'Create pending job'}</h3><button className="apx-admin-back" onClick={()=>setAdminJobEdit(null)}>Close</button></div><form className="apx-module-form" onSubmit={saveAdminJob}>
        <label>Employer (internal)<select required value={adminJobEdit.company_user_id} onChange={e=>setAdminJobEdit(p=>({...p,company_user_id:e.target.value}))}><option value="">Select registered employer</option>{adminJobEdit.sourceEmployer && <option value={allJobs.find(j=>j.id===adminJobEdit.id)?.company_user_id}>{adminJobEdit.sourceEmployer}</option>}{companies.map(c=><option key={c.user_id} value={c.user_id}>{c.company_name}</option>)}</select></label>
        <label>Job title<input required value={adminJobEdit.title} onChange={e=>setAdminJobEdit(p=>({...p,title:e.target.value}))}/></label><label>Location<input value={adminJobEdit.location||''} onChange={e=>setAdminJobEdit(p=>({...p,location:e.target.value}))}/></label><label>Salary<input value={adminJobEdit.salary||''} onChange={e=>setAdminJobEdit(p=>({...p,salary:e.target.value}))}/></label><label>Job type<select value={adminJobEdit.job_type||'Full Time'} onChange={e=>setAdminJobEdit(p=>({...p,job_type:e.target.value}))}>{['Full Time','Part Time','Internship','Contract','Freshers','Experienced','Experience not specified'].map(v=><option key={v}>{v}</option>)}</select></label><label>Openings<input type="number" min="1" value={adminJobEdit.openings||1} onChange={e=>setAdminJobEdit(p=>({...p,openings:e.target.value}))}/></label><label>Public description (do not include employer name)<textarea rows="5" value={adminJobEdit.description||''} onChange={e=>setAdminJobEdit(p=>({...p,description:e.target.value}))}/></label><button className="apx-train-primary">Save Job</button>
      </form></div>}
    </div>
  }
  function AdminSettingsWorkspace() {
    return <div className="apx-workspace-stack">
      <div className="apx-analytics-grid"><ApxChartPanel title="Business Profile"><div className="apx-settings-brand"><img src="/apx-logo.svg" alt="APX logo"/><b>APX WORKS</b></div><div className="apx-insight-list"><div><span>India</span><b>Hyderabad, Telangana</b></div><div><span>United Kingdom</span><b>Virtual presence</b></div><div><span>Registration</span><b>Udyam Registered · India</b></div><div><span>Admin account</span><b>{session?.user?.email||'Admin'}</b></div></div></ApxChartPanel><ApxChartPanel title="Portal preferences"><div className="apx-insight-list"><div><span>Appearance</span><b>Automatic · Device settings</b></div><div><span>Theme currently active</span><b>{themeMode}</b></div><div><span>India currency</span><b>INR (₹)</b></div><div><span>UK currency</span><b>GBP (£)</b></div><div><span>Data</span><b>Shared APX database</b></div></div></ApxChartPanel></div>
      <div className="apx-analytics-grid"><ApxChartPanel title="Account security"><form className="apx-module-form" onSubmit={saveAdminPassword}><label>New password<input type="password" autoComplete="new-password" minLength="10" required value={adminPasswordForm.password} onChange={e=>setAdminPasswordForm(p=>({...p,password:e.target.value}))}/></label><label>Confirm password<input type="password" autoComplete="new-password" minLength="10" required value={adminPasswordForm.confirm} onChange={e=>setAdminPasswordForm(p=>({...p,confirm:e.target.value}))}/></label><button className="apx-train-primary">Change Password</button></form><p className="apx-analytics-caption">Only submit when you intend to change your current account password.</p></ApxChartPanel><ApxChartPanel title="Workspace access"><div className="apx-insight-list"><div><span>Admin</span><b>Authenticated admin access</b></div><div><span>Finance</span><b>Existing password protection</b></div><div><span>Staff</span><b>Existing authorised staff accounts</b></div></div><button className="apx-admin-back" onClick={()=>setDashboardSection('Financial Information')}>Open protected finance</button><p>Role permissions continue to use existing server-side access rules.</p></ApxChartPanel></div>
      <div className="apx-admin-panel"><div className="apx-workspace-toolbar"><h3>Account actions</h3><button className="apx-admin-back" onClick={()=>loadAdmin()}>Refresh records</button><button className="apx-admin-back" onClick={logout}>Sign out</button></div></div>
    </div>
  }

  function AdminDashboard() {
    const dashboardModules = [
      { name:'UK Programmes',label:'UK Programmes',icon:'◎' },
      { name:'Training Management',label:'Training',icon:'▤' },
      { name:'Placements',label:'Placements',icon:'♧' },
      { name:'Jobs & Careers',label:'Jobs & Careers',icon:'▣' },
      { name:'HRMS Portal',label:'HRMS',icon:'♙' },
      { name:'Financial Information',label:'Finance',icon:'₹' },
      { name:'Colleges',label:'Colleges',icon:'▥' },
      { name:'Settings & Security',label:'Settings',icon:'⚙' },
      { name:'Empanelment',label:'Empanelment',icon:'◇' },
      { name:'Recycle Bin',label:'Recycle Bin',icon:'♲' },
      { name:'Analytics & Reports',label:'Reports',icon:'▧' }
    ]
    const filteredModules=dashboardModules.filter(m=>m.name.toLowerCase().includes(dashboardSearch.toLowerCase())||m.label.toLowerCase().includes(dashboardSearch.toLowerCase()))
    const goToModule=name=>{setDashboardSection(name);setDashboardSearch('');window.scrollTo({top:0,behavior:'auto'})}
    const monthCount=adminRange==='3 months'?3:6
    const monthly=apxMonthBuckets(monthCount).map(m=>({...m,training:trainingStudents.filter(x=>String(x.enrollment_date||x.created_at||'').slice(0,7)===m.key).length,placements:placementRecords.filter(x=>x.placement_status==='Joined'&&String(x.joining_date||'').slice(0,7)===m.key).length}))
    const trainingChart=['IT','Non-IT','HR'].map(label=>({label,enrolled:trainingStudents.filter(x=>x.training_category===label).length,completed:trainingStudents.filter(x=>x.training_category===label&&x.status==='Completed').length}))
    const placementChart=['In Progress','Shortlisted','Interview Scheduled','Selected','Joined','Not Selected','On Hold'].map(label=>({label,value:placementRecords.filter(x=>x.placement_status===label).length}))
    const feeChart=[{label:'Collected',value:trainingTotalPaid,color:'#176ce3'},{label:'Outstanding',value:trainingTotalBalance,color:'#a8c8ef'}]
    const batchChart=[...new Set(trainingStudents.map(x=>x.batch_name||'Unassigned'))].slice(0,8).map(label=>{const students=trainingStudents.filter(x=>(x.batch_name||'Unassigned')===label);return {label,value:students.length?Math.round(students.filter(x=>x.status==='Completed').length/students.length*100):0}})
    const staffTrend=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const key=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');return {label:d.toLocaleDateString('en-IN',{weekday:'short'}),present:staffAttendance.filter(x=>x.attendance_date===key&&x.status==='Present').length,absent:staffAttendance.filter(x=>x.attendance_date===key&&x.status==='Absent').length}})
    const upcomingInterviews=placementRecords.filter(p=>p.interview_date&&p.interview_date>=new Date().toISOString().slice(0,10)&&p.placement_status==='Interview Scheduled').sort((a,b)=>String(a.interview_date).localeCompare(b.interview_date)).slice(0,5)
    const collegeTrend=apxMonthBuckets().map(m=>({...m,value:colleges.filter(x=>String(x.created_at||'').slice(0,7)===m.key).length}))
    return (
      <section className="apx-admin-shell" aria-label="APX WORK'S Admin Dashboard">
        <style>{`
          .apx-admin-shell{display:grid;grid-template-columns:238px minmax(0,1fr);min-height:calc(100vh - 110px);margin:0;gap:0;background:#f3f6fc;color:#13294b;border:1px solid #e5ebf5;border-radius:18px;overflow:hidden;font-family:Inter,Arial,sans-serif}
          .apx-admin-side{background:linear-gradient(180deg,#08275c,#073777);color:#fff;padding:22px 14px;display:flex;flex-direction:column;gap:8px}
          .apx-admin-brand{text-align:center;padding:4px 4px 22px;border-bottom:1px solid #ffffff2b;margin-bottom:8px}
          .apx-admin-brand-mark{font-size:48px;font-weight:900;line-height:1;background:linear-gradient(135deg,#4285f4,#34a853,#fbbc04,#ea4335);background-clip:text;-webkit-background-clip:text;color:transparent}
          .apx-admin-brand strong{display:block;font-size:18px;letter-spacing:.4px;margin-top:5px}.apx-admin-brand small{font-size:9px;letter-spacing:2px;color:#c7d9f5}
          .apx-admin-nav{display:flex;align-items:center;gap:11px;width:100%;text-align:left;color:#eaf2ff;background:transparent;border:0;border-radius:11px;padding:12px 11px;font-size:13px}
          .apx-admin-nav:hover,.apx-admin-nav.active{background:#0878ed;color:white;transform:none}.apx-admin-nav span:first-child{font-size:17px;width:23px;text-align:center}
          .apx-admin-side-note{margin-top:auto;background:#ffffff12;border:1px solid #ffffff1c;border-radius:14px;padding:15px 12px;text-align:center;font-size:12px;line-height:1.6}
          .apx-admin-side-note b{display:block;font-size:14px;margin:5px 0}.apx-admin-side-note span{color:#bcd5ff}
          .apx-admin-main{min-width:0;padding:20px 24px 26px;background:linear-gradient(145deg,#f7f9fe,#edf3fc)}
          .apx-admin-topbar{display:flex;align-items:center;justify-content:space-between;gap:14px;margin-bottom:24px}
          .apx-admin-search{width:min(520px,65%);padding:12px 17px;border:1px solid #dce5f2;border-radius:14px;background:#fff;box-shadow:0 2px 8px #163c6b0a;outline:none}
          .apx-admin-user{display:flex;align-items:center;gap:10px;font-size:13px;font-weight:700}.apx-admin-avatar{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:#dceaff;color:#1457a6;font-size:17px;font-weight:800}
          .apx-admin-welcome{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;margin-bottom:17px}.apx-admin-welcome h1{font-size:clamp(22px,3vw,30px);margin:0 0 5px;letter-spacing:-.8px;color:#102b55}.apx-admin-welcome p{margin:0;color:#6c7d97;font-size:14px}
          .apx-admin-date{font-size:12px;color:#526782;background:#fff;border:1px solid #dfe7f2;padding:10px 13px;border-radius:12px;white-space:nowrap}
          .apx-admin-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:13px;margin-bottom:16px}
          .apx-admin-kpi{position:relative;overflow:hidden;padding:18px;border-radius:15px;color:#fff;min-height:116px;box-shadow:0 8px 18px #173c6b18}
          .apx-admin-kpi:nth-child(1){background:linear-gradient(120deg,#0868dc,#168ef5)}.apx-admin-kpi:nth-child(2){background:linear-gradient(120deg,#0ba66b,#20c997)}.apx-admin-kpi:nth-child(3){background:linear-gradient(120deg,#7042d9,#9659f5)}.apx-admin-kpi:nth-child(4){background:linear-gradient(120deg,#ed9900,#ffbd24)}
          .apx-admin-kpi .symbol{font-size:22px;opacity:.95}.apx-admin-kpi strong{display:block;font-size:27px;margin:5px 0 2px}.apx-admin-kpi small{font-size:12px;opacity:.92}
          .apx-admin-panels{display:grid;grid-template-columns:1.25fr 1fr;gap:14px;margin-bottom:15px}
          .apx-admin-panel{background:#fff;border:1px solid #e1e9f4;border-radius:16px;padding:17px;box-shadow:0 4px 14px #1b3b6410;min-width:0}
          .apx-admin-panel h3{font-size:16px;margin:0 0 7px;color:#172d50}.apx-admin-panel p{font-size:12px;color:#7a8aa2;margin:0}
          .apx-admin-chart-empty{height:145px;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:8px;color:#8998ad;font-size:12px;border-bottom:1px dashed #dfe7f1;margin-top:10px}
          .apx-admin-chart-empty .chart-icon{font-size:28px;opacity:.65}
          .apx-admin-graphic-chart{height:170px;margin-top:10px;padding:3px 0 0}.apx-admin-graphic-chart svg{width:100%;height:100%;overflow:visible}.apx-admin-chart-legend{display:flex;justify-content:center;gap:18px;flex-wrap:wrap;color:#6d7e96;font-size:11px;margin-top:2px}.apx-admin-chart-legend span,.apx-admin-finance-legend span{display:flex;align-items:center;gap:6px}.apx-admin-chart-legend i,.apx-admin-finance-legend i{display:inline-block;width:9px;height:9px;border-radius:50%}.apx-admin-finance-graphic{min-height:190px;display:flex;align-items:center;justify-content:space-around;gap:12px;padding:14px 4px 0}.apx-admin-donut{width:148px;height:148px;flex:0 0 148px;border-radius:50%;background:conic-gradient(#dce5f0 0deg 360deg);display:grid;place-items:center;position:relative}.apx-admin-donut:after{content:'';position:absolute;inset:17px;background:white;border-radius:50%}.apx-admin-donut div{z-index:1;text-align:center}.apx-admin-donut strong{display:block;font-size:24px;color:#172d50}.apx-admin-donut small{font-size:12px;color:#7b8ca3}.apx-admin-finance-legend{display:flex;flex-direction:column;gap:15px;font-size:12px;color:#60718a}.apx-admin-finance-legend b{color:#203653;margin-left:auto}.apx-admin-finance-legend small{font-size:10px;color:#8a9ab0;line-height:1.4}
          @media(max-width:760px){.apx-admin-finance-graphic{justify-content:center;flex-wrap:wrap}.apx-admin-finance-legend{min-width:140px}.apx-admin-graphic-chart{height:145px}}
          .apx-admin-full-chart{height:205px;margin-top:8px}.apx-admin-full-chart svg{display:block;width:100%;height:100%}.apx-admin-panels{align-items:stretch}.apx-admin-panels>.apx-admin-panel{min-height:290px}.apx-admin-finance-graphic{min-height:215px}.apx-admin-finance-legend{min-width:130px}.apx-admin-chart-legend{padding-top:5px}
          .apx-admin-lower{display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px}
          .apx-admin-module-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin-top:13px}
          .apx-admin-module{border:1px solid #e7edf5;border-radius:12px;padding:12px 8px;background:linear-gradient(145deg,#eaf3ff,#d8eaff);text-align:center;min-width:0;color:#203653;transition:transform .18s,box-shadow .18s}.apx-admin-module:nth-child(2){background:linear-gradient(145deg,#e4fbf1,#c9f4e2)}.apx-admin-module:nth-child(3){background:linear-gradient(145deg,#f1eaff,#e5d7ff)}.apx-admin-module:nth-child(4){background:linear-gradient(145deg,#fff1df,#ffe2c1)}.apx-admin-module:nth-child(5){background:linear-gradient(145deg,#e2f8fb,#c8f0f4)}.apx-admin-module:nth-child(6){background:linear-gradient(145deg,#ffeaf2,#ffd9e8)}
          .apx-admin-module:hover{border-color:#9bbbe8;box-shadow:0 4px 12px #1b3b6412;transform:translateY(-2px)}
          .apx-admin-module .module-icon{font-size:22px;display:block;margin-bottom:5px}.apx-admin-module b{font-size:11px;display:block;line-height:1.35}.apx-admin-module small{display:block;font-size:10px;color:#7c8ba1;margin-top:4px}
          .apx-admin-empty-activity{display:flex;align-items:center;justify-content:center;min-height:150px;text-align:center;color:#8795a9;font-size:12px;line-height:1.6}
          .apx-admin-empty-activity span{font-size:25px;display:block;margin-bottom:5px}
          .apx-admin-jobs-banner{background:linear-gradient(125deg,#073a83,#0869d5);color:white;border-radius:15px;padding:18px;display:flex;flex-direction:column;justify-content:center;min-height:190px}
          .apx-admin-jobs-banner h3{font-size:19px;line-height:1.35;margin:0 0 8px;color:white}.apx-admin-jobs-banner p{font-size:12px;color:#d9e9ff;margin:0 0 14px}
          .apx-admin-jobs-banner button{align-self:flex-start;border:0;border-radius:20px;background:white;color:#0a4b9d;padding:9px 13px;font-size:11px}
          .apx-admin-section-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:8px 0 15px}.apx-admin-back{border:0;background:#e5efff;color:#1459aa;border-radius:20px;padding:9px 13px}
          .apx-admin-module-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}.apx-admin-module-detail{background:linear-gradient(145deg,#eaf3ff,#dceaff);border:1px solid #cfe0f8;border-radius:15px;padding:19px;box-shadow:0 5px 14px #1b3b640c}.apx-admin-module-detail:nth-child(2){background:linear-gradient(145deg,#e5fbf1,#d0f6e4);border-color:#c8efdc}.apx-admin-module-detail:nth-child(3){background:linear-gradient(145deg,#f2eaff,#e6d9ff);border-color:#e0d0ff}.apx-admin-module-detail:nth-child(4){background:linear-gradient(145deg,#fff2df,#ffe5c5);border-color:#f8dfbb}.apx-admin-module-detail:nth-child(5){background:linear-gradient(145deg,#e1f8fb,#c9eff3);border-color:#c5e9ee}.apx-admin-module-detail:nth-child(6){background:linear-gradient(145deg,#ffeaf2,#ffdae8);border-color:#f7d2e0}.apx-admin-module-detail h3{margin:8px 0;color:#18365e}.apx-admin-module-detail p{font-size:12px;color:#526783;line-height:1.6}
          .apx-admin-module-toggle{appearance:none;text-align:left;width:100%;font:inherit;cursor:pointer;position:relative;transition:transform .18s,box-shadow .18s,border-color .18s;min-height:145px}.apx-admin-module-toggle:hover{transform:translateY(-2px);box-shadow:0 9px 22px #17385a18}.apx-admin-module-toggle.is-open{grid-column:span 2;min-height:175px;border:2px solid #1678ee;box-shadow:0 8px 24px #1678ee20}.apx-admin-card-symbol{display:grid;place-items:center;width:28px;height:28px;border-radius:9px;background:#ffffffa8;color:#1767c5;font-size:20px;font-weight:700}.apx-admin-card-open-state{display:flex;justify-content:space-between;align-items:center;margin-top:12px;padding-top:10px;border-top:1px solid #23456a22;color:#1767c5;font-size:11px;font-weight:800;letter-spacing:.6px}@media(max-width:760px){.apx-admin-module-toggle.is-open{grid-column:1/-1}}
          @media(max-width:1050px){.apx-admin-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}.apx-admin-lower{grid-template-columns:1fr 1fr}.apx-admin-jobs-banner{grid-column:1/-1;min-height:130px}}
          @media(max-width:760px){.apx-admin-shell{display:block;min-height:0;border-radius:0;border-left:0;border-right:0}.apx-admin-side{padding:10px 10px 8px;gap:7px;position:relative}.apx-admin-brand{display:flex;align-items:center;gap:9px;text-align:left;padding:2px 5px 9px;margin:0}.apx-admin-brand-mark{font-size:30px}.apx-admin-brand strong{font-size:14px;margin:0}.apx-admin-brand small{font-size:8px}.apx-admin-nav-wrap{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px}.apx-admin-nav{width:auto;flex:0 0 auto;white-space:nowrap;padding:9px 11px;font-size:11px}.apx-admin-side-note{display:none}.apx-admin-main{padding:15px 12px 24px}.apx-admin-topbar{margin-bottom:17px}.apx-admin-search{width:100%;font-size:12px}.apx-admin-user{font-size:11px}.apx-admin-avatar{width:34px;height:34px}.apx-admin-welcome{align-items:flex-start;flex-direction:column}.apx-admin-date{font-size:11px}.apx-admin-kpis{gap:9px}.apx-admin-kpi{padding:13px;min-height:100px}.apx-admin-kpi strong{font-size:23px}.apx-admin-kpi small{font-size:10px}.apx-admin-panels{grid-template-columns:1fr}.apx-admin-lower{grid-template-columns:1fr}.apx-admin-jobs-banner{grid-column:auto;min-height:145px}.apx-admin-module-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.apx-admin-empty-activity{min-height:95px}}
        `}</style>
        <aside className="apx-admin-side">
          <div className="apx-admin-brand"><img src="/apx-logo.svg" alt="APX logo"/><strong>APX WORKS</strong></div>
          <nav className="apx-admin-nav-wrap" aria-label="Admin modules">
            <button className={'apx-admin-nav '+(dashboardSection==='Dashboard'?'active':'')} onClick={()=>goToModule('Dashboard')}><span>⌂</span><span>Dashboard</span></button>
            {dashboardModules.map(item=><button key={item.name} className={'apx-admin-nav '+(dashboardSection===item.name?'active':'')} onClick={()=>goToModule(item.name)}><span aria-hidden="true">{item.icon}</span><span>{item.label}</span></button>)}
          </nav>
          <div className="apx-admin-side-actions"><button className="apx-admin-nav" onClick={logout}><span>↗</span><span>Public Website</span></button><button className="apx-admin-nav" onClick={logout}><span>⇥</span><span>Sign out</span></button></div>
        </aside>
        <div className="apx-admin-main">
          <div className="apx-admin-topbar">
            <div className="apx-admin-heading"><h1>{dashboardSection==='Dashboard'?'Analytics Dashboard':dashboardSection}</h1><p>{adminLoading?'Refreshing records…':'APX WORKS · Admin'}</p></div>
            <div className="apx-admin-top-actions"><button type="button" className="apx-admin-back" onClick={()=>loadAdmin()} disabled={adminLoading}>Refresh</button><div className="apx-admin-user"><div className="apx-admin-avatar">A</div><div>Admin<small>Authorised access</small></div></div></div>
          </div>
          {Notice()}
          {dashboardSection==='Dashboard' ? <>
            <div className="apx-workspace-toolbar apx-dashboard-filter"><span className="apx-analytics-caption">Training, placements and finance</span><label>Period <select value={adminRange} onChange={e=>setAdminRange(e.target.value)}><option>6 months</option><option>3 months</option></select></label></div>
            <div className="apx-analytics-grid apx-dashboard-grid">
              <ApxChartPanel title="Training & Placement Trends" subtitle="Monthly student enrolments and confirmed joining records"><ApxTrend items={monthly} series={[{key:'training',label:'Training enrolments'},{key:'placements',label:'Joined placements'}]}/></ApxChartPanel>
              <ApxChartPanel title="Fee Collection · India" subtitle="Recorded payments and outstanding balances"><ApxRing items={feeChart} totalLabel="Paid + balance" format={v=>apxMoney(v)}/></ApxChartPanel>
              <ApxChartPanel title="Training by Category" subtitle="Current student records and completions"><ApxBars items={trainingChart} series={[{key:'enrolled',label:'Student records'},{key:'completed',label:'Completed'}]}/></ApxChartPanel>
              <ApxChartPanel title="Placement Pipeline" subtitle="Current stage of each placement record"><ApxBars items={placementChart} horizontal/></ApxChartPanel>
              <ApxChartPanel title="Quick Modules"><input className="apx-workspace-search" placeholder="Search modules" value={dashboardSearch} onChange={e=>setDashboardSearch(e.target.value)}/><div className="apx-quick-modules">{filteredModules.map(item=><button key={item.name} onClick={()=>goToModule(item.name)}><span aria-hidden="true">{item.icon}</span><b>{item.label}</b></button>)}</div></ApxChartPanel>
              <ApxChartPanel title="Recent Activity" subtitle="Latest training record changes"><div className="apx-activity-list">{trainingActivity.slice(0,6).map(a=><div key={a.id}><span className="apx-activity-mark">•</span><div><b>{String(a.action||'Update').toUpperCase()} · {String(a.table_name||'Training record').replaceAll('_',' ')}</b><small>{apxDate(a.changed_at)}</small></div></div>)}{!trainingActivity.length&&<ApxEmpty text="No activity recorded yet."/>}</div></ApxChartPanel>
            </div>
          </> : <>
            {dashboardSection==='UK Programmes' ? UKAdminWorkspace() : dashboardSection==='Settings & Security' ? AdminSettingsWorkspace() : dashboardSection==='Placements' ? <section className="apx-training-admin">
              <style>{`.apx-placement-card{background:#fff;border:1px solid #e2eaf4;border-radius:15px;padding:16px;min-width:0;box-shadow:0 4px 14px #1b3b640b}.apx-placement-form{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:11px}.apx-placement-form label{display:flex;flex-direction:column;gap:5px;font-size:12px;font-weight:700;color:#526782}.apx-placement-form input,.apx-placement-form select,.apx-placement-form textarea{width:100%;min-width:0;border:1px solid #dce5f1;border-radius:9px;padding:10px;background:#fff;color:#203653;font:inherit}.apx-placement-table-wrap{overflow-x:auto}.apx-placement-table{width:100%;border-collapse:collapse;font-size:12px;min-width:950px}.apx-placement-table th,.apx-placement-table td{padding:10px;border-bottom:1px solid #eaf0f7;text-align:left;white-space:nowrap}.apx-placement-table th{background:#f4f7fc;color:#526782}@media(max-width:760px){.apx-placement-form{grid-template-columns:1fr 1fr}}@media(max-width:430px){.apx-placement-form{grid-template-columns:1fr}}`}</style>
              <nav className="apx-workspace-tabs"><button className="active">Candidate Pipeline</button><button onClick={()=>goToModule('Empanelment')}>Company Empanelment</button><button onClick={()=>goToModule('Analytics & Reports')}>Reports</button></nav><div className="apx-analytics-grid"><ApxChartPanel title="Placement Pipeline" subtitle="Current stages"><ApxBars items={placementChart} horizontal/></ApxChartPanel><ApxChartPanel title="Current Status"><ApxRing items={placementChart} totalLabel="Candidates"/></ApxChartPanel></div><ApxChartPanel title="Upcoming interviews"><div className="apx-activity-list">{upcomingInterviews.map(p=><div key={p.id}><span className="apx-activity-mark">▣</span><div><b>{p.candidate_name} · {p.job_role||'Interview'}</b><small>{p.interview_date} · {p.company_name||'Employer not recorded'}</small></div></div>)}{!upcomingInterviews.length&&<ApxEmpty text="No scheduled upcoming interviews."/>}</div></ApxChartPanel><details className="apx-placement-card apx-add-record" open={placementEditing?true:undefined}><summary>{placementEditing?"Edit Placement Record":"＋ Add Placement Record"}</summary><form className="apx-placement-form" onSubmit={savePlacementRecord}>
                <label>Candidate Name<input required value={placementForm.candidate_name} onChange={e=>setPlacementForm(p=>({...p,candidate_name:e.target.value}))}/></label>
                <label>Email<input type="email" value={placementForm.email} onChange={e=>setPlacementForm(p=>({...p,email:e.target.value}))}/></label>
                <label>Mobile<input inputMode="tel" value={placementForm.mobile} onChange={e=>setPlacementForm(p=>({...p,mobile:e.target.value}))}/></label>
                <label>Course / Batch<input value={placementForm.course_name} onChange={e=>setPlacementForm(p=>({...p,course_name:e.target.value}))}/></label>
                <label>Company Name<input value={placementForm.company_name} onChange={e=>setPlacementForm(p=>({...p,company_name:e.target.value}))}/></label>
                <label>Job Role<input value={placementForm.job_role} onChange={e=>setPlacementForm(p=>({...p,job_role:e.target.value}))}/></label>
                <label>Package (LPA)<input type="number" min="0" step="0.01" value={placementForm.package_lpa} onChange={e=>setPlacementForm(p=>({...p,package_lpa:e.target.value}))}/></label>
                <label>Status<select value={placementForm.placement_status} onChange={e=>setPlacementForm(p=>({...p,placement_status:e.target.value}))}>{['In Progress','Shortlisted','Interview Scheduled','Selected','Joined','Not Selected','On Hold'].map(v=><option key={v}>{v}</option>)}</select></label>
                <label>Interview Date<input type="date" value={placementForm.interview_date} onChange={e=>setPlacementForm(p=>({...p,interview_date:e.target.value}))}/></label>
                <label>Joining Date<input type="date" value={placementForm.joining_date} onChange={e=>setPlacementForm(p=>({...p,joining_date:e.target.value}))}/></label>
                <label style={{gridColumn:'1/-1'}}>Notes<textarea rows="2" value={placementForm.notes} onChange={e=>setPlacementForm(p=>({...p,notes:e.target.value}))}/></label>
                <div style={{gridColumn:'1/-1'}}><button className="apx-train-primary">{placementEditing?'Update Placement':'Save Placement'}</button>{placementEditing&&<button type="button" className="apx-admin-back" onClick={cancelPlacementEdit}>Cancel</button>}</div>
              </form></details>
              <div className="apx-placement-card"><div className="apx-workspace-toolbar"><h3>Placement Records</h3><input className="apx-workspace-search" value={placementSearch} onChange={e=>setPlacementSearch(e.target.value)} placeholder="Search candidate, role or company"/></div><div className="apx-placement-table-wrap"><table className="apx-placement-table"><thead><tr><th>Candidate</th><th>Contact</th><th>Course</th><th>Company</th><th>Role</th><th>Package</th><th>Status</th><th>Interview</th><th>Joining</th><th>Actions</th></tr></thead><tbody>{placementRecords.filter(p=>[p.candidate_name,p.company_name,p.job_role,p.placement_status].join(" ").toLowerCase().includes(placementSearch.toLowerCase())).map(p=><tr key={p.id}><td>{p.candidate_name}</td><td>{p.email||'—'}<br/>{p.mobile||''}</td><td>{p.course_name||'—'}</td><td>{p.company_name||'—'}</td><td>{p.job_role||'—'}</td><td>{p.package_lpa===null?'—':Number(p.package_lpa).toFixed(2)+' LPA'}</td><td><select aria-label={'Placement status for '+p.candidate_name} value={p.placement_status} onChange={e=>updatePlacementStatus(p.id,e.target.value)}>{['In Progress','Shortlisted','Interview Scheduled','Selected','Joined','Not Selected','On Hold'].map(v=><option key={v}>{v}</option>)}</select></td><td>{p.interview_date||'—'}</td><td>{p.joining_date||'—'}</td><td><div className="apx-train-actions">{p.email&&<a className="apx-admin-back" href={`mailto:${encodeURIComponent(p.email)}?subject=${encodeURIComponent('APX WORKS – Placement Update')}&body=${encodeURIComponent('Dear '+p.candidate_name+',\\n\\nWe are contacting you with an update regarding your placement process with APX WORKS.\\n\\nCompany: '+(p.company_name||'To be confirmed')+'\\nRole: '+(p.job_role||'To be confirmed')+'\\nStatus: '+p.placement_status+'\\n\\nRegards,\\nAPX WORKS Recruitment Team')}`}>Send Email</a>}<button type="button" className="apx-admin-back" onClick={()=>startPlacementEdit(p)}>Edit</button><button type="button" className="apx-admin-back" onClick={()=>deletePlacementRecord(p.id)}>Delete</button></div></td></tr>)}</tbody></table>{!placementRecords.length&&<p className="apx-train-muted">No placement records yet. Add the first candidate above.</p>}</div></div>
            </section> : dashboardSection==='Jobs & Careers' ? AdminJobsWorkspace() : dashboardSection==='Training Management' ? <section className="apx-training-admin">
              <style>{`.apx-training-admin{display:grid;gap:16px}.apx-train-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.apx-train-stat{border-radius:14px;padding:15px;background:linear-gradient(135deg,#eaf3ff,#d8e9ff);border:1px solid #d8e7fa}.apx-train-stat:nth-child(2){background:linear-gradient(135deg,#e4fbf1,#cff4e2)}.apx-train-stat:nth-child(3){background:linear-gradient(135deg,#f2eaff,#e5d8ff)}.apx-train-stat:nth-child(4){background:linear-gradient(135deg,#fff1df,#ffe3c4)}.apx-train-stat b{display:block;font-size:25px;color:#17365e}.apx-train-stat span{font-size:12px;color:#657994}.apx-train-tabs{display:flex;gap:8px;flex-wrap:wrap}.apx-train-tabs button{border:1px solid #d9e4f2;background:#fff;color:#315071;padding:10px 14px;border-radius:10px;font-weight:700}.apx-train-tabs button.active{background:#0878ed;color:#fff;border-color:#0878ed}.apx-train-card{background:#fff;border:1px solid #e2eaf4;border-radius:15px;padding:16px;min-width:0;box-shadow:0 4px 14px #1b3b640b}.apx-train-card h3{margin:0 0 12px;color:#18365e}.apx-train-form{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:11px}.apx-train-form label{display:flex;flex-direction:column;gap:5px;font-size:12px;font-weight:700;color:#526782}.apx-train-form input,.apx-train-form select,.apx-train-form textarea{width:100%;min-width:0;border:1px solid #dce5f1;border-radius:9px;padding:10px;background:#fff;color:#203653;font:inherit}.apx-train-form .wide{grid-column:1/-1}.apx-train-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.apx-train-primary{border:0;border-radius:9px;background:#0878ed;color:#fff;padding:11px 16px;font-weight:700}.apx-train-table-wrap{overflow-x:auto}.apx-train-table{width:100%;border-collapse:collapse;font-size:12px;min-width:700px}.apx-train-table th,.apx-train-table td{padding:11px 9px;border-bottom:1px solid #eaf0f7;text-align:left;white-space:nowrap}.apx-train-table th{background:#f4f7fc;color:#526782}.apx-train-pill{display:inline-block;padding:4px 8px;border-radius:20px;background:#eaf3ff;color:#1764b4;font-size:11px;font-weight:700}.apx-train-muted{color:#8090a5;font-size:12px}.apx-train-toolbar{display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:12px}.apx-train-toolbar input{border:1px solid #dce5f1;border-radius:9px;padding:10px;min-width:180px}@media(max-width:760px){.apx-train-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.apx-train-form{grid-template-columns:1fr 1fr}.apx-train-card{padding:12px}}@media(max-width:430px){.apx-train-form{grid-template-columns:1fr}}`}</style>
              <div className="apx-train-tabs">{['Students','Batches','Attendance','Fees','Demo Sessions'].map(tab=><button type="button" className={trainingTab===tab?'active':''} onClick={()=>setTrainingTab(tab)} key={tab}>{tab}</button>)}</div><div className="apx-analytics-grid"><ApxChartPanel title="Training Activity" subtitle="Student records and completed courses"><ApxBars items={trainingChart} series={[{key:'enrolled',label:'Student records'},{key:'completed',label:'Completed'}]}/></ApxChartPanel><ApxChartPanel title="Batch Progress" subtitle="Completion percentage per batch"><ApxBars items={batchChart} horizontal format={v=>String(v)+'%'}/></ApxChartPanel></div>{trainingTab==='Students' ? <>
                <details className="apx-train-card apx-add-record"><summary>＋ Add Student</summary><form className="apx-train-form" onSubmit={addTrainingStudent}>
                  <label>Student Full Name<input required value={trainingStudentForm.full_name} onChange={e=>setTrainingStudentForm(p=>({...p,full_name:e.target.value}))}/></label>
                  <label>Mobile Number<input required inputMode="tel" value={trainingStudentForm.mobile} onChange={e=>setTrainingStudentForm(p=>({...p,mobile:e.target.value}))}/></label>
                  <label>Email<input type="email" value={trainingStudentForm.email} onChange={e=>setTrainingStudentForm(p=>({...p,email:e.target.value}))}/></label>
                  <label>Training Category<select value={trainingStudentForm.training_category} onChange={e=>{const cat=e.target.value;const course=cat==='IT'?'Full Stack Development':cat==='HR'?'HR Training':'Voice Process';setTrainingStudentForm(p=>({...p,training_category:cat,course_name:course,course_fee:cat==='IT'?'14999':'4499'}))}}><option>IT</option><option>Non-IT</option><option>HR</option></select></label>
                  <label>Course<select value={trainingStudentForm.course_name} onChange={e=>setTrainingStudentForm(p=>({...p,course_name:e.target.value,course_fee:p.training_category==='IT'?'14999':'4499'}))}>{(trainingStudentForm.training_category==='IT'?['Full Stack Development','Data Analytics with AI Tools']:trainingStudentForm.training_category==='HR'?['HR Training']:['Voice Process','Non-Voice Process']).map(v=><option key={v}>{v}</option>)}</select></label>
                  <label>Course Fee (₹)<input type="number" min="0" value={trainingStudentForm.course_fee} onChange={e=>setTrainingStudentForm(p=>({...p,course_fee:e.target.value}))}/></label>
                  <label>Batch Name<input placeholder="Example: IT Batch 01" value={trainingStudentForm.batch_name} onChange={e=>setTrainingStudentForm(p=>({...p,batch_name:e.target.value}))}/></label>
                  <label>Training Start Date<input type="date" value={trainingStudentForm.training_start_date} onChange={e=>setTrainingStudentForm(p=>({...p,training_start_date:e.target.value}))}/></label>
                  <label>Training End Date<input type="date" value={trainingStudentForm.training_end_date} onChange={e=>setTrainingStudentForm(p=>({...p,training_end_date:e.target.value}))}/></label>
                  <label>Reference Source<input value={trainingStudentForm.reference_source} onChange={e=>setTrainingStudentForm(p=>({...p,reference_source:e.target.value}))}/></label>
                  <label>Assigned Staff<input value={trainingStudentForm.assigned_staff_name||''} onChange={e=>setTrainingStudentForm(p=>({...p,assigned_staff_name:e.target.value}))} placeholder="Trainer / coordinator"/></label>
                  <label>Status<select value={trainingStudentForm.status} onChange={e=>setTrainingStudentForm(p=>({...p,status:e.target.value}))}>{['Enquiry','Enrolled','Active','In Training','Completed','On Hold','Dropped','Withdrawn'].map(v=><option key={v}>{v}</option>)}</select></label>
                  <label className="wide">Notes<textarea rows="2" value={trainingStudentForm.notes} onChange={e=>setTrainingStudentForm(p=>({...p,notes:e.target.value}))}/></label>
                  <div className="wide apx-train-actions"><button className="apx-train-primary">Save Student</button><span className="apx-train-muted">Placement assistance; job is not guaranteed.</span></div>
                </form></details>
                <div className="apx-train-card"><div className="apx-train-toolbar"><h3>Student Records</h3><select aria-label="Training category" value={trainingFilter} onChange={e=>setTrainingFilter(e.target.value)}>{['All','IT','Non-IT','HR'].map(v=><option key={v}>{v}</option>)}</select><input placeholder="Search students..." value={trainingSearch} onChange={e=>setTrainingSearch(e.target.value)}/></div><div className="apx-train-table-wrap"><table className="apx-train-table"><thead><tr><th>#</th><th>Student</th><th>Mobile</th><th>Course</th><th>Batch</th><th>Total Fee</th><th>Paid</th><th>Balance</th><th>Status</th><th>Actions</th></tr></thead><tbody>{trainingStudents.filter(s=>(trainingFilter==='All'||s.training_category===trainingFilter)&&[s.full_name,s.mobile,s.course_name,s.batch_name,s.training_category].join(' ').toLowerCase().includes(trainingSearch.toLowerCase())).map((s,i)=><tr key={s.id}><td>{i+1}</td><td><b>{s.full_name}</b><br/><small>{s.training_category}</small></td><td>{s.mobile}</td><td>{s.course_name}</td><td>{s.batch_name||'Unassigned'}</td><td>₹{Number(s.course_fee||0).toLocaleString('en-IN')}</td><td>₹{getTrainingStudentPaid(s.id).toLocaleString('en-IN')}</td><td><b>₹{Math.max(0,Number(s.course_fee||0)-getTrainingStudentPaid(s.id)).toLocaleString('en-IN')}</b></td><td><span className="apx-train-pill">{s.status}</span></td><td><button type="button" className="apx-admin-back" onClick={()=>startEditTrainingStudent(s)}>Edit</button> <button type="button" className="apx-admin-back" onClick={()=>moveToRecycleBin('training_students',s.id,s.full_name,[{table:'training_payments',foreignKey:'student_id',label:r=>`Payment: ₹${r.amount}`},{table:'training_attendance',foreignKey:'student_id',label:r=>`Attendance: ${r.attendance_date}`}])}>Delete</button></td></tr>)}</tbody></table>{!trainingStudents.length&&<p className="apx-train-muted">No students yet. Add the first student above.</p>}</div></div>
                {editingTrainingStudent&&<div className="apx-train-card apx-admin-drawer" role="dialog" aria-label="Student profile"><h3>Student Profile</h3><form className="apx-train-form" onSubmit={saveTrainingStudentEdit}>{['full_name','mobile','email','course_name','course_fee','batch_name','training_start_date','training_end_date','reference_source','notes'].map(key=><label key={key}>{key.replaceAll('_',' ')}<input value={trainingStudentEditForm[key]||''} onChange={e=>setTrainingStudentEditForm(p=>({...p,[key]:e.target.value}))}/></label>)}<label>Status<select value={trainingStudentEditForm.status||'Enrolled'} onChange={e=>setTrainingStudentEditForm(p=>({...p,status:e.target.value}))}><option>Enrolled</option><option>Active</option><option>Completed</option><option>On Hold</option><option>Dropped</option></select></label><div className="wide apx-train-actions"><button className="apx-train-primary">Update Student</button><button type="button" className="apx-admin-back" onClick={()=>setEditingTrainingStudent(null)}>Cancel</button></div></form></div>}
              </> : trainingTab==='Batches' ? <div className="apx-train-card"><h3>Training Batches</h3><div className="apx-train-table-wrap"><table className="apx-train-table"><thead><tr><th>Batch</th><th>Category</th><th>Students</th><th>Courses</th></tr></thead><tbody>{[...new Set(trainingStudents.map(s=>s.batch_name||'Unassigned'))].map(batch=>{const rows=trainingStudents.filter(s=>(s.batch_name||'Unassigned')===batch);return <tr key={batch}><td><b>{batch}</b></td><td>{[...new Set(rows.map(s=>s.training_category))].join(', ')}</td><td>{rows.length}</td><td>{[...new Set(rows.map(s=>s.course_name))].join(', ')}</td></tr>})}</tbody></table>{!trainingStudents.length&&<p className="apx-train-muted">No batches yet. Add a student and assign a batch name.</p>}</div></div> : trainingTab==='Attendance' ? <><div className="apx-train-card"><h3>＋ Mark Attendance</h3><form className="apx-train-form" onSubmit={addTrainingAttendance}><label>Student<select required value={trainingAttendanceForm.student_id} onChange={e=>setTrainingAttendanceForm(p=>({...p,student_id:e.target.value}))}><option value="">Select student</option>{trainingStudents.map(s=><option value={s.id} key={s.id}>{s.full_name} · {s.batch_name||'Unassigned'}</option>)}</select></label><label>Date<input type="date" value={trainingAttendanceForm.attendance_date} onChange={e=>setTrainingAttendanceForm(p=>({...p,attendance_date:e.target.value}))}/></label><label>Status<select value={trainingAttendanceForm.attendance_status} onChange={e=>setTrainingAttendanceForm(p=>({...p,attendance_status:e.target.value}))}><option>Present</option><option>Absent</option><option>Late</option><option>Leave</option></select></label><label>Topic<input value={trainingAttendanceForm.topic} onChange={e=>setTrainingAttendanceForm(p=>({...p,topic:e.target.value}))}/></label><label className="wide">Notes<input value={trainingAttendanceForm.notes} onChange={e=>setTrainingAttendanceForm(p=>({...p,notes:e.target.value}))}/></label><div className="wide"><button className="apx-train-primary">Save Attendance</button></div></form></div><div className="apx-train-card"><h3>Attendance History</h3><div className="apx-train-table-wrap"><table className="apx-train-table"><thead><tr><th>Date</th><th>Student</th><th>Batch</th><th>Status</th><th>Topic</th></tr></thead><tbody>{trainingAttendance.map(a=>{const s=trainingStudents.find(x=>x.id===a.student_id);return <tr key={a.id}><td>{a.attendance_date}</td><td>{s?.full_name||'Student record unavailable'}</td><td>{s?.batch_name||'—'}</td><td>{a.attendance_status}</td><td>{a.topic||'—'}</td></tr>})}</tbody></table>{!trainingAttendance.length&&<p className="apx-train-muted">No attendance records yet.</p>}</div></div></> : trainingTab==='Fees' ? <><div className="apx-train-stats"><div className="apx-train-stat"><b>₹{trainingTotalFees.toLocaleString('en-IN')}</b><span>Total Course Fees</span></div><div className="apx-train-stat"><b>₹{trainingTotalPaid.toLocaleString('en-IN')}</b><span>Fees Collected</span></div><div className="apx-train-stat"><b>₹{trainingTotalBalance.toLocaleString('en-IN')}</b><span>Outstanding Balance</span></div><div className="apx-train-stat"><b>{trainingStudents.length}</b><span>Students</span></div></div><div className="apx-train-card"><h3>Student Fee Balances</h3><div className="apx-train-table-wrap"><table className="apx-train-table"><thead><tr><th>Student</th><th>Course</th><th>Total Fee</th><th>Paid</th><th>Balance</th></tr></thead><tbody>{trainingStudents.map(student=>{const paid=getTrainingStudentPaid(student.id);return <tr key={student.id}><td>{student.full_name}</td><td>{student.course_name}</td><td>₹{Number(student.course_fee||0).toLocaleString('en-IN')}</td><td>₹{paid.toLocaleString('en-IN')}</td><td><b>₹{Math.max(0,Number(student.course_fee||0)-paid).toLocaleString('en-IN')}</b></td></tr>})}</tbody></table>{!trainingStudents.length&&<p className="apx-train-muted">No student fee records yet.</p>}</div></div><div className="apx-train-card"><h3>＋ Record Fee Payment</h3><form className="apx-train-form" onSubmit={addTrainingPayment}><label>Student<select required value={trainingPaymentForm.student_id} onChange={e=>setTrainingPaymentForm(p=>({...p,student_id:e.target.value}))}><option value="">Select student</option>{trainingStudents.map(s=><option value={s.id} key={s.id}>{s.full_name} · ₹{Number(s.course_fee||0).toLocaleString('en-IN')}</option>)}</select></label><label>Amount (₹)<input type="number" min="1" required value={trainingPaymentForm.amount} onChange={e=>setTrainingPaymentForm(p=>({...p,amount:e.target.value}))}/></label><label>Payment Date<input type="date" value={trainingPaymentForm.payment_date} onChange={e=>setTrainingPaymentForm(p=>({...p,payment_date:e.target.value}))}/></label><label>Installment<select value={trainingPaymentForm.installment_no} onChange={e=>setTrainingPaymentForm(p=>({...p,installment_no:e.target.value}))}><option value="1">1</option><option value="2">2</option><option value="3">3</option></select></label><label>Method<select value={trainingPaymentForm.payment_method} onChange={e=>setTrainingPaymentForm(p=>({...p,payment_method:e.target.value}))}><option>UPI</option><option>Bank Transfer</option><option>Cash</option></select></label><label>UPI / Transaction Reference<input value={trainingPaymentForm.reference_no} onChange={e=>setTrainingPaymentForm(p=>({...p,reference_no:e.target.value}))}/></label><label className="wide">Notes<input value={trainingPaymentForm.notes} onChange={e=>setTrainingPaymentForm(p=>({...p,notes:e.target.value}))}/></label><div className="wide"><button className="apx-train-primary">Save Payment</button></div></form></div><div className="apx-train-card"><h3>Payment History</h3><div className="apx-train-table-wrap"><table className="apx-train-table"><thead><tr><th>Date</th><th>Student</th><th>Amount</th><th>Installment</th><th>Method</th><th>Reference</th></tr></thead><tbody>{trainingPayments.map(p=><tr key={p.id}><td>{p.payment_date}</td><td>{trainingStudents.find(s=>s.id===p.student_id)?.full_name||'Student'}</td><td>₹{Number(p.amount).toLocaleString('en-IN')}</td><td>{p.installment_no||'—'}</td><td>{p.payment_method}</td><td>{p.reference_no||'—'}</td></tr>)}</tbody></table>{!trainingPayments.length&&<p className="apx-train-muted">No fee payments recorded yet.</p>}</div></div></> : <><div className="apx-train-card"><h3>＋ Add Demo Session</h3><form className="apx-train-form" onSubmit={addDemoSession}><label>Student Name<input required value={demoSessionForm.full_name} onChange={e=>setDemoSessionForm(p=>({...p,full_name:e.target.value}))}/></label><label>Mobile<input required value={demoSessionForm.mobile} onChange={e=>setDemoSessionForm(p=>({...p,mobile:e.target.value}))}/></label><label>Email<input type="email" value={demoSessionForm.email} onChange={e=>setDemoSessionForm(p=>({...p,email:e.target.value}))}/></label><label>Course<select value={demoSessionForm.course_name} onChange={e=>setDemoSessionForm(p=>({...p,course_name:e.target.value}))}><option>Full Stack Development</option><option>Data Analytics with AI Tools</option><option>HR Training</option><option>Voice Process</option><option>Non-Voice Process</option></select></label><label>Demo Date<input type="date" value={demoSessionForm.demo_date} onChange={e=>setDemoSessionForm(p=>({...p,demo_date:e.target.value}))}/></label><label>Attendance<select value={demoSessionForm.attendance_status} onChange={e=>setDemoSessionForm(p=>({...p,attendance_status:e.target.value}))}><option>Pending</option><option>Attended</option><option>Absent</option></select></label><label>Enquiry Status<select value={demoSessionForm.status} onChange={e=>setDemoSessionForm(p=>({...p,status:e.target.value}))}><option>Interested</option><option>Follow-up</option><option>Joined</option><option>Not Interested</option></select></label><label>Reference<input value={demoSessionForm.reference_source} onChange={e=>setDemoSessionForm(p=>({...p,reference_source:e.target.value}))}/></label><label className="wide">Notes<input value={demoSessionForm.notes} onChange={e=>setDemoSessionForm(p=>({...p,notes:e.target.value}))}/></label><div className="wide"><button className="apx-train-primary">Save Demo Session</button></div></form></div><div className="apx-train-card"><h3>Demo Sessions</h3><div className="apx-train-table-wrap"><table className="apx-train-table"><thead><tr><th>Date</th><th>Student</th><th>Mobile</th><th>Course</th><th>Attendance</th><th>Status</th></tr></thead><tbody>{demoSessions.map(d=><tr key={d.id}><td>{d.demo_date}</td><td>{d.full_name}</td><td>{d.mobile}</td><td>{d.course_name||'—'}</td><td>{d.attendance_status}</td><td>{d.status}</td></tr>)}</tbody></table>{!demoSessions.length&&<p className="apx-train-muted">No demo sessions yet.</p>}</div></div></>}
            </section> : dashboardSection==='HRMS Portal' ? <section className="apx-staff-hrms">
              <style>{`.apx-staff-hrms{display:grid;gap:14px}.apx-staff-hrms .hrms-card{background:#fff;border:1px solid #dce5f1;border-radius:15px;padding:16px;min-width:0}.apx-staff-hrms .hrms-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px}.apx-staff-hrms label{display:grid;gap:5px;font-size:12px;font-weight:700;color:#43546d}.apx-staff-hrms input,.apx-staff-hrms select,.apx-staff-hrms textarea{width:100%;padding:10px;border:1px solid #d5deeb;border-radius:9px;background:white;color:#1c2b42}.apx-staff-hrms table{width:100%;border-collapse:collapse;font-size:12px}.apx-staff-hrms th,.apx-staff-hrms td{padding:10px;border-bottom:1px solid #e7edf5;text-align:left;white-space:nowrap}.apx-staff-hrms .hrms-table{overflow-x:auto}.apx-staff-hrms .hrms-actions{display:flex;gap:6px;flex-wrap:wrap}.apx-staff-hrms .hrms-tabs{display:flex;gap:7px;overflow:auto;padding:2px 0 8px}.apx-staff-hrms .hrms-tabs button{border:1px solid #d6e1f0;border-radius:20px;padding:9px 13px;background:#fff;color:#1e477b;white-space:nowrap}.apx-staff-hrms .hrms-tabs button.active{background:#1769d2;color:white}.apx-staff-hrms .hrms-stat{padding:13px;border-radius:12px;background:#edf4ff}.apx-staff-hrms .hrms-stat b{display:block;font-size:23px;color:#164d91}.apx-staff-hrms .hrms-muted{font-size:12px;color:#73839a}@media(max-width:600px){.apx-staff-hrms .hrms-card{padding:12px}}`}</style>
              <div className="apx-analytics-grid"><ApxChartPanel title="Attendance Trend" subtitle="Recorded staff attendance over the last seven days"><ApxTrend items={staffTrend} series={[{key:'present',label:'Present'},{key:'absent',label:'Absent'}]}/></ApxChartPanel><ApxChartPanel title="Leave Requests Summary" subtitle="By leave type"><ApxBars items={apxRowsBy(staffLeaves,'leave_type')} horizontal/></ApxChartPanel></div><div className="apx-analytics-grid"><ApxChartPanel title="Document Verification"><ApxRing items={['Verified','Pending','Rejected'].map(label=>({label,value:staffDocuments.filter(d=>d.status===label).length}))} totalLabel="Documents"/></ApxChartPanel><ApxChartPanel title="Pending Leave Requests"><div className="apx-activity-list">{staffLeaves.filter(l=>l.status==='Pending').slice(0,5).map(l=><div key={l.id}><div><b>{staffEmployees.find(e=>e.id===l.employee_id)?.full_name||'Employee'}</b><small>{l.leave_type} · {l.start_date} to {l.end_date}</small></div><button className="apx-admin-back" onClick={()=>setExpandedAdminCard('Attendance & Leave')}>Review</button></div>)}{!staffLeaves.some(l=>l.status==='Pending')&&<ApxEmpty text="No pending leave requests."/>}</div></ApxChartPanel></div><div className="hrms-tabs">{['Employee Management','ID Cards','Attendance & Leave','Payroll & Payslips','Employee Performance','Staff Documents','Offer Letter Management'].map(label=><button type="button" className={expandedAdminCard===label?'active':''} key={label} onClick={()=>{if(label==='ID Cards'&&!idCardForm){const first=[...staffEmployees].sort((a,b)=>String(a.employee_code||a.full_name).localeCompare(String(b.employee_code||b.full_name)))[0];if(first)void openEmployeeIdCard(first.id);else setExpandedAdminCard(label)}else setExpandedAdminCard(label)}}>{label}</button>)}</div>
              {expandedAdminCard==='ID Cards' && EmployeeIdWorkspace()}
              {expandedAdminCard==='Employee Management' && <div className="hrms-card"><details className="apx-add-record"><summary>＋ Add Employee</summary><form className="hrms-form" onSubmit={addStaffEmployee}>
                <label>Employee Code<input value={staffEmployeeForm.employee_code} onChange={e=>setStaffEmployeeForm(p=>({...p,employee_code:e.target.value}))}/></label>
                <label>Full Name<input required value={staffEmployeeForm.full_name} onChange={e=>setStaffEmployeeForm(p=>({...p,full_name:e.target.value}))}/></label>
                <label>Mobile<input value={staffEmployeeForm.mobile} onChange={e=>setStaffEmployeeForm(p=>({...p,mobile:e.target.value}))}/></label>
                <label>Email<input type="email" value={staffEmployeeForm.email} onChange={e=>setStaffEmployeeForm(p=>({...p,email:e.target.value}))}/></label>
                <label>Designation<input value={staffEmployeeForm.designation} onChange={e=>setStaffEmployeeForm(p=>({...p,designation:e.target.value}))}/></label>
                <label>Department<input value={staffEmployeeForm.department} onChange={e=>setStaffEmployeeForm(p=>({...p,department:e.target.value}))}/></label>
                <label>Joining Date<input type="date" value={staffEmployeeForm.joining_date} onChange={e=>setStaffEmployeeForm(p=>({...p,joining_date:e.target.value}))}/></label>
                <label>Monthly Salary (₹)<input type="number" min="0" value={staffEmployeeForm.monthly_salary} onChange={e=>setStaffEmployeeForm(p=>({...p,monthly_salary:e.target.value}))}/></label>
                <label>Employment Status<select value={staffEmployeeForm.employment_status} onChange={e=>setStaffEmployeeForm(p=>({...p,employment_status:e.target.value}))}><option>Active</option><option>Inactive</option></select></label>
                <label>Notes<input value={staffEmployeeForm.notes} onChange={e=>setStaffEmployeeForm(p=>({...p,notes:e.target.value}))}/></label>
                <div><button className="apx-btn" type="submit">Add Employee</button></div>
              </form></details><div className="apx-workspace-toolbar"><h3>Employee Directory</h3><input className="apx-workspace-search" value={employeeSearch} onChange={e=>setEmployeeSearch(e.target.value)} placeholder="Search employee or department"/></div><div className="hrms-table"><table><thead><tr><th>Employee</th><th>Code</th><th>Contact</th><th>Role</th><th>Department</th><th>Salary</th><th>Status</th><th>Update</th></tr></thead><tbody>{staffEmployees.filter(emp=>[emp.full_name,emp.employee_code,emp.designation,emp.department].join(' ').toLowerCase().includes(employeeSearch.toLowerCase())).map(emp=><tr key={emp.id}><td>{emp.full_name}</td><td>{emp.employee_code||'—'}</td><td>{emp.mobile||emp.email||'—'}</td><td>{emp.designation||'—'}</td><td>{emp.department||'—'}</td><td>₹{Number(emp.monthly_salary||0).toLocaleString('en-IN')}</td><td>{emp.employment_status}</td><td><select aria-label={'Update '+emp.full_name+' status'} value={emp.employment_status||'Active'} onChange={e=>updateStaffEmployee(emp.id,'employment_status',e.target.value)}><option>Active</option><option>Inactive</option></select><button type="button" className="apx-admin-back" onClick={()=>openEmployeeIdCard(emp.id)}>ID Card</button></td></tr>)}</tbody></table>{!staffEmployees.length&&<p className="hrms-muted">No employees added yet.</p>}</div></div>}
              {expandedAdminCard==='Attendance & Leave' && <div className="hrms-card"><h3>Staff Attendance</h3><form className="hrms-form" onSubmit={saveStaffAttendance}><label>Employee<select required value={staffHRMSForm.employee_id} onChange={e=>setStaffHRMSForm(p=>({...p,employee_id:e.target.value}))}><option value="">Select employee</option>{staffEmployees.map(emp=><option key={emp.id} value={emp.id}>{emp.full_name}</option>)}</select></label><label>Date<input type="date" value={staffHRMSForm.attendance_date} onChange={e=>setStaffHRMSForm(p=>({...p,attendance_date:e.target.value}))}/></label><label>Status<select value={staffHRMSForm.status} onChange={e=>setStaffHRMSForm(p=>({...p,status:e.target.value}))}><option>Present</option><option>Absent</option><option>Half Day</option><option>Leave</option></select></label><label>Check In<input type="time" value={staffHRMSForm.check_in} onChange={e=>setStaffHRMSForm(p=>({...p,check_in:e.target.value}))}/></label><label>Check Out<input type="time" value={staffHRMSForm.check_out} onChange={e=>setStaffHRMSForm(p=>({...p,check_out:e.target.value}))}/></label><label>Notes<input value={staffHRMSForm.notes} onChange={e=>setStaffHRMSForm(p=>({...p,notes:e.target.value}))}/></label><div><button className="apx-btn">Save Attendance</button></div></form><div className="hrms-table"><table><thead><tr><th>Date</th><th>Employee</th><th>Status</th><th>In</th><th>Out</th></tr></thead><tbody>{staffAttendance.map(a=><tr key={a.id}><td>{a.attendance_date}</td><td>{staffEmployees.find(x=>x.id===a.employee_id)?.full_name||'Employee'}</td><td>{a.status}</td><td>{a.check_in||'—'}</td><td>{a.check_out||'—'}</td></tr>)}</tbody></table></div><h3>Leave Requests</h3><form className="hrms-form" onSubmit={submitStaffLeave}><label>Employee<select required value={staffLeaveForm.employee_id} onChange={e=>setStaffLeaveForm(p=>({...p,employee_id:e.target.value}))}><option value="">Select employee</option>{staffEmployees.map(emp=><option key={emp.id} value={emp.id}>{emp.full_name}</option>)}</select></label><label>Leave Type<select value={staffLeaveForm.leave_type} onChange={e=>setStaffLeaveForm(p=>({...p,leave_type:e.target.value}))}><option>Casual Leave</option><option>Sick Leave</option><option>Unpaid Leave</option><option>Other</option></select></label><label>From<input required type="date" value={staffLeaveForm.start_date} onChange={e=>setStaffLeaveForm(p=>({...p,start_date:e.target.value}))}/></label><label>To<input required type="date" value={staffLeaveForm.end_date} onChange={e=>setStaffLeaveForm(p=>({...p,end_date:e.target.value}))}/></label><label>Reason<input value={staffLeaveForm.reason} onChange={e=>setStaffLeaveForm(p=>({...p,reason:e.target.value}))}/></label><div><button className="apx-btn">Add Leave Request</button></div></form><div className="hrms-table"><table><thead><tr><th>Employee</th><th>Type</th><th>Dates</th><th>Status</th><th>Review</th></tr></thead><tbody>{staffLeaves.map(l=><tr key={l.id}><td>{staffEmployees.find(x=>x.id===l.employee_id)?.full_name||'Employee'}</td><td>{l.leave_type}</td><td>{l.start_date} – {l.end_date}</td><td>{l.status}</td><td className="hrms-actions"><button type="button" className="apx-admin-back" onClick={()=>reviewStaffLeave(l.id,'Approved')}>Approve</button><button type="button" className="apx-admin-back" onClick={()=>reviewStaffLeave(l.id,'Rejected')}>Reject</button></td></tr>)}</tbody></table></div></div>}
              {expandedAdminCard==='Payroll & Payslips' && <div className="hrms-card"><h3>Payroll & Payslips</h3><form className="hrms-form" onSubmit={createStaffPayslip}><label>Employee<select required value={payslipForm.employee_id} onChange={e=>setPayslipForm(p=>({...p,employee_id:e.target.value}))}><option value="">Select employee</option>{staffEmployees.map(emp=><option key={emp.id} value={emp.id}>{emp.full_name}</option>)}</select></label><label>Salary Month<input type="date" value={payslipForm.salary_month} onChange={e=>setPayslipForm(p=>({...p,salary_month:e.target.value}))}/></label><label>Basic Salary<input type="number" min="0" value={payslipForm.basic_salary} onChange={e=>setPayslipForm(p=>({...p,basic_salary:e.target.value}))}/></label><label>Allowances<input type="number" min="0" value={payslipForm.allowances} onChange={e=>setPayslipForm(p=>({...p,allowances:e.target.value}))}/></label><label>Deductions<input type="number" min="0" value={payslipForm.deductions} onChange={e=>setPayslipForm(p=>({...p,deductions:e.target.value}))}/></label><label>Working Days<input type="number" min="0" value={payslipForm.working_days} onChange={e=>setPayslipForm(p=>({...p,working_days:e.target.value}))}/></label><label>Paid Days<input type="number" min="0" value={payslipForm.paid_days} onChange={e=>setPayslipForm(p=>({...p,paid_days:e.target.value}))}/></label><div><button className="apx-btn">Save Payslip</button></div></form><div className="hrms-table"><table><thead><tr><th>Employee</th><th>Month</th><th>Gross</th><th>Net</th><th>Action</th></tr></thead><tbody>{staffPayslips.map(p=><tr key={p.id}><td>{p.employee_name}</td><td>{p.salary_month}</td><td>₹{Number(p.gross_salary||0).toLocaleString('en-IN')}</td><td>₹{Number(p.net_salary||0).toLocaleString('en-IN')}</td><td><button type="button" className="apx-admin-back" onClick={()=>printStaffPayslip(p)}>View / Print PDF</button></td></tr>)}</tbody></table></div></div>}
              {expandedAdminCard==='Employee Performance' && <div className="hrms-card"><h3>Employee Performance Review</h3><form className="hrms-form" onSubmit={saveStaffPerformance}><label>Employee<select required value={staffPerformanceForm.employee_id} onChange={e=>setStaffPerformanceForm(p=>({...p,employee_id:e.target.value}))}><option value="">Select employee</option>{staffEmployees.map(emp=><option key={emp.id} value={emp.id}>{emp.full_name}</option>)}</select></label><label>Review Date<input type="date" value={staffPerformanceForm.review_date} onChange={e=>setStaffPerformanceForm(p=>({...p,review_date:e.target.value}))}/></label><label>Review Period<input placeholder="e.g. Dec 2026" value={staffPerformanceForm.review_period} onChange={e=>setStaffPerformanceForm(p=>({...p,review_period:e.target.value}))}/></label><label>Rating (1–5)<select value={staffPerformanceForm.rating} onChange={e=>setStaffPerformanceForm(p=>({...p,rating:e.target.value}))}><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option><option value="5">5</option></select></label><label>Strengths<textarea value={staffPerformanceForm.strengths} onChange={e=>setStaffPerformanceForm(p=>({...p,strengths:e.target.value}))}/></label><label>Improvement Areas<textarea value={staffPerformanceForm.improvement_areas} onChange={e=>setStaffPerformanceForm(p=>({...p,improvement_areas:e.target.value}))}/></label><label>Goals<textarea value={staffPerformanceForm.goals} onChange={e=>setStaffPerformanceForm(p=>({...p,goals:e.target.value}))}/></label><div><button className="apx-btn">Save Review</button></div></form><div className="hrms-table"><table><thead><tr><th>Employee</th><th>Date</th><th>Period</th><th>Rating</th><th>Goals</th></tr></thead><tbody>{staffPerformance.map(p=><tr key={p.id}><td>{staffEmployees.find(x=>x.id===p.employee_id)?.full_name||'Employee'}</td><td>{p.review_date}</td><td>{p.review_period||'—'}</td><td>{p.rating}/5</td><td>{p.goals||'—'}</td></tr>)}</tbody></table></div></div>}
              {expandedAdminCard==='Staff Documents' && <div className="hrms-card"><h3>Private Staff Documents</h3><p className="hrms-muted">Admin-only secure storage. PDF, JPG or PNG · Maximum 10 MB.</p><form className="hrms-form" onSubmit={uploadStaffDocument}><label>Employee<select required value={staffDocumentForm.employee_id} onChange={e=>setStaffDocumentForm(p=>({...p,employee_id:e.target.value}))}><option value="">Select employee</option>{staffEmployees.map(emp=><option key={emp.id} value={emp.id}>{emp.full_name}</option>)}</select></label><label>Document Type<select value={staffDocumentForm.document_type} onChange={e=>setStaffDocumentForm(p=>({...p,document_type:e.target.value}))}>{['Resume','Educational Certificates','ID Proof','Address Proof','PAN Card','Bank Details','Joining Form','Other'].map(v=><option key={v}>{v}</option>)}</select></label><label>Choose File<input required name="staff_document_file" type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"/></label><div><button className="apx-btn">Upload Document</button></div></form><div className="hrms-table"><table><thead><tr><th>Employee</th><th>Type</th><th>File</th><th>Status</th><th>Actions</th></tr></thead><tbody>{staffDocuments.map(d=><tr key={d.id}><td>{staffEmployees.find(x=>x.id===d.employee_id)?.full_name||'Employee'}</td><td>{d.document_type}</td><td>{d.file_name}</td><td>{d.status}</td><td className="hrms-actions"><button type="button" className="apx-admin-back" onClick={()=>openStaffPrivateFile('apx-staff-documents',d.storage_path)}>View</button><button type="button" className="apx-admin-back" onClick={()=>reviewStaffDocument(d.id,'Verified')}>Verify</button><button type="button" className="apx-admin-back" onClick={()=>reviewStaffDocument(d.id,'Rejected')}>Reject</button></td></tr>)}</tbody></table></div></div>}
              {expandedAdminCard==='Offer Letter Management' && <div className="hrms-card"><h3>Issue Offer / Appointment Letter</h3><p className="hrms-muted">Admin-only release. Employee portal is not enabled.</p><form className="hrms-form" onSubmit={uploadStaffOffer}><label>Employee<select required value={staffOfferForm.employee_id} onChange={e=>setStaffOfferForm(p=>({...p,employee_id:e.target.value}))}><option value="">Select employee</option>{staffEmployees.map(emp=><option key={emp.id} value={emp.id}>{emp.full_name}</option>)}</select></label><label>Letter Type<select value={staffOfferForm.letter_type} onChange={e=>setStaffOfferForm(p=>({...p,letter_type:e.target.value}))}><option>Offer Letter</option><option>Appointment Letter</option><option>Confirmation Letter</option><option>Relieving Letter</option></select></label><label>Issued On<input type="date" value={staffOfferForm.issued_on} onChange={e=>setStaffOfferForm(p=>({...p,issued_on:e.target.value}))}/></label><label>Notes<input value={staffOfferForm.notes} onChange={e=>setStaffOfferForm(p=>({...p,notes:e.target.value}))}/></label><label>PDF File<input required name="staff_offer_file" type="file" accept="application/pdf,.pdf"/></label><div><button className="apx-btn" type="submit" disabled={staffOfferSaving}>{staffOfferSaving ? 'Uploading & Saving…' : 'Issue Letter'}</button></div></form><div className="hrms-table"><table><thead><tr><th>Employee</th><th>Type</th><th>File</th><th>Issued</th><th>Action</th></tr></thead><tbody>{staffOffers.map(o=><tr key={o.id}><td>{staffEmployees.find(x=>x.id===o.employee_id)?.full_name||'Employee'}</td><td>{o.letter_type}</td><td>{o.file_name}</td><td>{o.issued_on}</td><td><div className="hrms-actions"><button type="button" className="apx-admin-back" onClick={()=>openStaffPrivateFile('apx-staff-documents',o.storage_path)}>View PDF</button><button type="button" className="apx-admin-back" onClick={()=>deleteStaffOffer(o)}>Delete</button></div></td></tr>)}</tbody></table>{!staffOffers.length&&<p className="hrms-muted">No offer letters issued yet.</p>}</div></div>}
            </section> : dashboardSection==='Financial Information' ? <section className="apx-training-admin"><style>{'.apx-module-card{background:#fff;border:1px solid #e2eaf4;border-radius:15px;padding:16px;min-width:0}.apx-module-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px}.apx-module-form label{display:grid;gap:5px;font-size:12px;font-weight:700;color:#526782}.apx-module-form input,.apx-module-form select,.apx-module-form textarea{width:100%;min-width:0;padding:10px;border:1px solid #dce5f1;border-radius:9px;background:#fff;color:#203653}.apx-module-table{overflow-x:auto}.apx-module-table table{width:100%;border-collapse:collapse;font-size:12px}.apx-module-table th,.apx-module-table td{padding:10px;border-bottom:1px solid #eaf0f7;text-align:left;white-space:nowrap}'} </style>{!financeUnlocked ? <div className="apx-module-card"><h3>Finance Access</h3><p>Enter the existing Finance password to open financial records.</p><form className="apx-module-form" onSubmit={unlockFinance}><label>Finance Password<input type="password" required value={financePassword} onChange={e=>setFinancePassword(e.target.value)}/></label><div><button className="apx-train-primary">Unlock Finance</button></div></form></div> : <><nav className="apx-workspace-tabs" aria-label="Currency"><button type="button" className={financeCurrency==='INR'?'active':''} onClick={()=>setFinanceCurrency('INR')}>India · INR ₹</button><button type="button" className={financeCurrency==='GBP'?'active':''} onClick={()=>setFinanceCurrency('GBP')}>UK · GBP £</button><button type="button" onClick={()=>setFinanceUnlocked(false)}>Lock Finance</button></nav>{financeCurrency==='GBP'?UKPaymentWorkspace():<><div className="apx-analytics-grid"><ApxChartPanel title="Fee Collection · INR" subtitle="India student fees"><ApxRing items={feeChart} totalLabel="Paid + balance" format={v=>apxMoney(v)}/></ApxChartPanel><ApxChartPanel title="Monthly Collections · INR"><ApxBars items={trainingMonthlyRevenue.map(x=>({...x,value:x.amount}))} format={v=>apxMoney(v)}/></ApxChartPanel></div><section className="apx-admin-panel"><div className="apx-workspace-toolbar"><h3>Student Fee Balances</h3><button className="apx-train-primary" onClick={()=>{setTrainingTab('Fees');goToModule('Training Management')}}>＋ Record Payment</button></div><div className="apx-module-table"><table><thead><tr><th>Student</th><th>Course</th><th>Total</th><th>Paid</th><th>Balance</th></tr></thead><tbody>{trainingStudents.map(x=><tr key={x.id}><td>{x.full_name}</td><td>{x.course_name}</td><td>{apxMoney(x.course_fee)}</td><td>{apxMoney(getTrainingStudentPaid(x.id))}</td><td>{apxMoney(Math.max(0,Number(x.course_fee||0)-getTrainingStudentPaid(x.id)))}</td></tr>)}</tbody></table>{!trainingStudents.length&&<ApxEmpty/>}</div></section><div className="apx-admin-panel"><h3>Finance Summary</h3><div className="apx-insight-list"><div><span>Course fees</span><b>{apxMoney(trainingTotalFees)}</b></div><div><span>Expenses</span><b>{apxMoney(trainingTotalExpenses)}</b></div><div><span>Net after expenses</span><b>{apxMoney(trainingNetRevenue)}</b></div></div></div><div className="apx-module-card"><h3>Training Revenue by Category</h3><p style={{fontSize:12,color:'#7a8aa2',margin:'4px 0 12px'}}>Student count, course fees, collected and outstanding balance</p><div className="apx-module-table"><table><thead><tr><th>Category</th><th>Students</th><th>Total Fees</th><th>Collected</th><th>Balance</th></tr></thead><tbody>{trainingCategoryStats.map(item=><tr key={item.category}><td><b>{item.category}</b></td><td>{item.count}</td><td>₹{item.fees.toLocaleString('en-IN')}</td><td>₹{item.paid.toLocaleString('en-IN')}</td><td><b>₹{item.balance.toLocaleString('en-IN')}</b></td></tr>)}</tbody></table></div></div><div className="apx-module-card"><h3>Monthly Revenue</h3><p style={{fontSize:12,color:'#7a8aa2',margin:'4px 0 12px'}}>Payments received during the last six months</p><div style={{display:'grid',gridTemplateColumns:'repeat(6,minmax(0,1fr))',gap:10,alignItems:'end',minHeight:150}}>{trainingMonthlyRevenue.map(item=><div key={item.key} style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'end',gap:6,minWidth:0}}><b style={{fontSize:10,color:'#526782'}}>₹{item.amount.toLocaleString('en-IN')}</b><div title={'₹'+item.amount.toLocaleString('en-IN')} style={{height:Math.max(5,item.amount/trainingMonthlyMax*92)+'px',width:'70%',maxWidth:38,background:'#1678ee',borderRadius:'6px 6px 0 0'}}/><small style={{fontSize:10,color:'#7a8aa2'}}>{item.label}</small></div>)}</div></div><div className="apx-module-card"><h3>＋ Record Expense</h3><form className="apx-module-form" onSubmit={addFinanceExpense}><label>Date<input type="date" required value={financeExpenseForm.expense_date} onChange={e=>setFinanceExpenseForm(p=>({...p,expense_date:e.target.value}))}/></label><label>Category<select value={financeExpenseForm.category} onChange={e=>setFinanceExpenseForm(p=>({...p,category:e.target.value}))}>{['Rent','Salaries','Marketing','Software','Travel','Utilities','Office Supplies','Other'].map(x=><option key={x}>{x}</option>)}</select></label><label>Amount (₹)<input type="number" min="1" required value={financeExpenseForm.amount} onChange={e=>setFinanceExpenseForm(p=>({...p,amount:e.target.value}))}/></label><label>Description<input value={financeExpenseForm.description} onChange={e=>setFinanceExpenseForm(p=>({...p,description:e.target.value}))}/></label><div><button className="apx-train-primary">Save Expense</button></div></form></div><div className="apx-module-card"><h3>Expense History</h3><div className="apx-module-table"><table><thead><tr><th>Date</th><th>Category</th><th>Description</th><th>Amount</th></tr></thead><tbody>{financeExpenses.map(x=><tr key={x.id}><td>{x.expense_date}</td><td>{x.category}</td><td>{x.description||'—'}</td><td>₹{Number(x.amount).toLocaleString('en-IN')}</td></tr>)}</tbody></table>{!financeExpenses.length&&<p className="apx-train-muted">No expenses recorded.</p>}</div></div><div className="apx-module-card"><h3>Training Payment History</h3><div className="apx-module-table"><table><thead><tr><th>Date</th><th>Student</th><th>Amount</th><th>Method</th><th>Reference</th></tr></thead><tbody>{trainingPayments.map(p=><tr key={p.id}><td>{p.payment_date}</td><td>{trainingStudents.find(x=>x.id===p.student_id)?.full_name||'Student'}</td><td>₹{Number(p.amount).toLocaleString('en-IN')}</td><td>{p.payment_method}</td><td>{p.reference_no||'—'}</td></tr>)}</tbody></table></div></div></>}</>}</section> : dashboardSection==='Colleges' ? <section className="apx-training-admin"><style>{'.apx-module-card{background:#fff;border:1px solid #e2eaf4;border-radius:15px;padding:16px;min-width:0}.apx-module-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px}.apx-module-form label{display:grid;gap:5px;font-size:12px;font-weight:700;color:#526782}.apx-module-form input,.apx-module-form select,.apx-module-form textarea{width:100%;min-width:0;padding:10px;border:1px solid #dce5f1;border-radius:9px;background:#fff;color:#203653}.apx-module-table{overflow-x:auto}.apx-module-table table{width:100%;border-collapse:collapse;font-size:12px}.apx-module-table th,.apx-module-table td{padding:10px;border-bottom:1px solid #eaf0f7;text-align:left;white-space:nowrap}'} </style><nav className="apx-workspace-tabs"><button className="active">College Directory</button><button onClick={()=>document.getElementById('admin-workshop-schedule')?.scrollIntoView({behavior:'smooth'})}>Workshops</button><button onClick={()=>document.getElementById('admin-workshop-schedule')?.scrollIntoView({behavior:'smooth'})}>Campus Drives</button></nav><div className="apx-analytics-grid"><ApxChartPanel title="College Enquiries by Month" subtitle="College records created"><ApxTrend items={collegeTrend}/></ApxChartPanel><ApxChartPanel title="Partnership Outreach"><ApxBars items={['Prospect','Contacted','Partner','Inactive'].map(label=>({label,value:colleges.filter(x=>x.status===label).length}))} horizontal/></ApxChartPanel></div><ApxChartPanel title="Upcoming Workshops"><div className="apx-activity-list">{collegeWorkshops.filter(w=>w.event_date>=new Date().toISOString().slice(0,10)).sort((a,b)=>String(a.event_date).localeCompare(b.event_date)).slice(0,5).map(w=><div key={w.id}><span className="apx-activity-mark">▣</span><div><b>{w.workshop_title}</b><small>{w.event_date} · {w.status}</small></div></div>)}{!collegeWorkshops.some(w=>w.event_date>=new Date().toISOString().slice(0,10))&&<ApxEmpty text="No upcoming workshops scheduled."/>}</div></ApxChartPanel><details className="apx-module-card apx-add-record"><summary>＋ Add College</summary><form className="apx-module-form" onSubmit={addCollege}><label>College Name<input required value={collegeForm.college_name} onChange={e=>setCollegeForm(p=>({...p,college_name:e.target.value}))}/></label><label>Type<select value={collegeForm.college_type} onChange={e=>setCollegeForm(p=>({...p,college_type:e.target.value}))}>{['Engineering','Degree','Junior College','University','Other'].map(x=><option key={x}>{x}</option>)}</select></label><label>City<input value={collegeForm.city} onChange={e=>setCollegeForm(p=>({...p,city:e.target.value}))}/></label><label>State<input value={collegeForm.state} onChange={e=>setCollegeForm(p=>({...p,state:e.target.value}))}/></label><label>Contact Person<input value={collegeForm.contact_person} onChange={e=>setCollegeForm(p=>({...p,contact_person:e.target.value}))}/></label><label>Email<input type="email" value={collegeForm.contact_email} onChange={e=>setCollegeForm(p=>({...p,contact_email:e.target.value}))}/></label><label>Mobile<input value={collegeForm.contact_mobile} onChange={e=>setCollegeForm(p=>({...p,contact_mobile:e.target.value}))}/></label><label>Status<select value={collegeForm.status} onChange={e=>setCollegeForm(p=>({...p,status:e.target.value}))}>{['Prospect','Contacted','Partner','Inactive'].map(x=><option key={x}>{x}</option>)}</select></label><label>Notes<input value={collegeForm.notes} onChange={e=>setCollegeForm(p=>({...p,notes:e.target.value}))}/></label><div><button className="apx-train-primary">Save College</button></div></form></details><div className="apx-module-card"><div className="apx-workspace-toolbar"><h3>College Records</h3><input className="apx-workspace-search" value={collegeSearch} onChange={e=>setCollegeSearch(e.target.value)} placeholder="Search colleges"/></div><div className="apx-module-table"><table><thead><tr><th>College</th><th>Type</th><th>Location</th><th>Contact</th><th>Status</th></tr></thead><tbody>{colleges.filter(c=>[c.college_name,c.city,c.state,c.status].join(" ").toLowerCase().includes(collegeSearch.toLowerCase())).map(c=><tr key={c.id}><td>{c.college_name}</td><td>{c.college_type}</td><td>{[c.city,c.state].filter(Boolean).join(', ')}</td><td>{c.contact_person||'—'}<br/>{c.contact_email||c.contact_mobile||''}</td><td><select value={c.status} onChange={e=>updateCollegeStatus(c.id,e.target.value)}>{['Prospect','Contacted','Partner','Inactive'].map(x=><option key={x}>{x}</option>)}</select></td></tr>)}</tbody></table>{!colleges.length&&<p className="apx-train-muted">No college records yet.</p>}</div></div><div className="apx-module-card" id="admin-workshop-schedule"><h3>＋ Schedule College Workshop</h3><form className="apx-module-form" onSubmit={addCollegeWorkshop}><label>College<select required value={collegeWorkshopForm.college_id} onChange={e=>setCollegeWorkshopForm(p=>({...p,college_id:e.target.value}))}><option value="">Select college</option>{colleges.map(c=><option key={c.id} value={c.id}>{c.college_name}</option>)}</select></label><label>Workshop Title<input required value={collegeWorkshopForm.workshop_title} onChange={e=>setCollegeWorkshopForm(p=>({...p,workshop_title:e.target.value}))}/></label><label>Program Type<select value={collegeWorkshopForm.program_type} onChange={e=>setCollegeWorkshopForm(p=>({...p,program_type:e.target.value}))}>{['Workshop','Seminar','Guest Lecture','Bootcamp','Internship Orientation'].map(x=><option key={x}>{x}</option>)}</select></label><label>Event Date<input type="date" required value={collegeWorkshopForm.event_date} onChange={e=>setCollegeWorkshopForm(p=>({...p,event_date:e.target.value}))}/></label><label>Mode<select value={collegeWorkshopForm.mode} onChange={e=>setCollegeWorkshopForm(p=>({...p,mode:e.target.value}))}>{['On Campus','Online','Hybrid'].map(x=><option key={x}>{x}</option>)}</select></label><label>Trainer<input value={collegeWorkshopForm.trainer_name} onChange={e=>setCollegeWorkshopForm(p=>({...p,trainer_name:e.target.value}))}/></label><label>Capacity<input type="number" min="1" value={collegeWorkshopForm.capacity} onChange={e=>setCollegeWorkshopForm(p=>({...p,capacity:e.target.value}))}/></label><label>Fee / Student (₹)<input type="number" min="0" value={collegeWorkshopForm.fee_per_student} onChange={e=>setCollegeWorkshopForm(p=>({...p,fee_per_student:e.target.value}))}/></label><div><button className="apx-train-primary">Save Workshop</button></div></form></div><div className="apx-module-card"><div className="apx-train-toolbar"><h3>Workshop Schedule & Participants</h3><button type="button" className="apx-admin-back" onClick={exportWorkshopReport}>Export CSV</button></div><div className="apx-module-table"><table><thead><tr><th>College</th><th>Workshop</th><th>Date</th><th>Mode</th><th>Status</th><th>Participants</th></tr></thead><tbody>{collegeWorkshops.map(w=><tr key={w.id}><td>{colleges.find(c=>c.id===w.college_id)?.college_name||'College'}</td><td>{w.workshop_title}</td><td>{w.event_date}</td><td>{w.mode}</td><td><select value={w.status} onChange={e=>updateCollegeWorkshopStatus(w.id,e.target.value)}>{['Planned','Confirmed','Completed','Cancelled'].map(x=><option key={x}>{x}</option>)}</select></td><td>{workshopRegistrations.filter(x=>x.workshop_id===w.id).length}</td></tr>)}</tbody></table></div></div></section> : dashboardSection==='Empanelment' ? <section className="apx-training-admin"><div className="apx-module-card"><h3>＋ Add Company Empanelment</h3><form className="apx-module-form" onSubmit={submitCompanyEmpanelment}><label>Company Name<input required value={companyEmpanelmentForm.company_name} onChange={e=>setCompanyEmpanelmentForm(p=>({...p,company_name:e.target.value}))}/></label><label>Contact Person<input required value={companyEmpanelmentForm.contact_person} onChange={e=>setCompanyEmpanelmentForm(p=>({...p,contact_person:e.target.value}))}/></label><label>Official Email<input type="email" required value={companyEmpanelmentForm.official_email} onChange={e=>setCompanyEmpanelmentForm(p=>({...p,official_email:e.target.value}))}/></label><label>Mobile<input required value={companyEmpanelmentForm.mobile} onChange={e=>setCompanyEmpanelmentForm(p=>({...p,mobile:e.target.value}))}/></label><label>Website<input value={companyEmpanelmentForm.website} onChange={e=>setCompanyEmpanelmentForm(p=>({...p,website:e.target.value}))}/></label><label>Industry<input value={companyEmpanelmentForm.industry} onChange={e=>setCompanyEmpanelmentForm(p=>({...p,industry:e.target.value}))}/></label><label>Hiring Needs<textarea rows="2" value={companyEmpanelmentForm.hiring_needs} onChange={e=>setCompanyEmpanelmentForm(p=>({...p,hiring_needs:e.target.value}))}/></label><div><button className="apx-train-primary">Save Company</button></div></form></div><div className="apx-module-card"><h3>Company Empanelment Records</h3><div className="apx-module-table"><table><thead><tr><th>Company</th><th>Contact</th><th>Hiring Needs</th><th>Status</th><th>Submitted</th></tr></thead><tbody>{companyEmpanelments.map(c=><tr key={c.id}><td>{c.company_name}<br/><small>{c.industry||'—'}</small></td><td>{c.contact_person}<br/>{c.official_email}<br/>{c.mobile}</td><td>{c.hiring_needs||'—'}</td><td><select value={c.status} onChange={e=>updateCompanyEmpanelment(c.id,e.target.value)}>{['Submitted','Under Review','Approved','Rejected'].map(x=><option key={x}>{x}</option>)}</select></td><td>{new Date(c.submitted_at).toLocaleDateString('en-IN')}</td></tr>)}</tbody></table>{!companyEmpanelments.length&&<p className="apx-train-muted">No company empanelments yet.</p>}</div></div></section> : dashboardSection==='Recycle Bin' ? <section className="apx-training-admin"><div className="apx-module-card"><h3>Recycle Bin</h3><p className="apx-train-muted">Restore records or permanently delete them. Permanent deletion cannot be undone.</p><div className="apx-module-table"><table><thead><tr><th>Record</th><th>Source</th><th>Deleted</th><th>Actions</th></tr></thead><tbody>{recycleBin.map(item=><tr key={item.id}><td>{item.display_label||'Record'}</td><td>{item.source_table}</td><td>{new Date(item.deleted_at).toLocaleString('en-IN')}</td><td><div className="apx-train-actions"><button type="button" className="apx-admin-back" onClick={()=>restoreRecycleRecord(item)}>Restore</button><button type="button" className="apx-admin-back" onClick={()=>permanentlyDeleteRecycleRecord(item)}>Delete Permanently</button></div></td></tr>)}</tbody></table>{!recycleBin.length&&<p className="apx-train-muted">Recycle Bin is empty.</p>}</div></div></section> : dashboardSection==='Analytics & Reports' ? <section className="apx-training-admin"><div className="apx-train-stats"><div className="apx-train-stat"><b>{trainingStudents.length}</b><span>Training Students</span></div><div className="apx-train-stat"><b>{placementRecords.length}</b><span>Placement Records</span></div><div className="apx-train-stat"><b>{colleges.length}</b><span>College Records</span></div><div className="apx-train-stat"><b>{companyEmpanelments.length}</b><span>Empanelments</span></div></div><div className="apx-module-card"><h3>Reports</h3><p>Use the College Workshop CSV export in Colleges for participant-level records. Training fees and expenses are available in Financial Information.</p><button type="button" className="apx-admin-back" onClick={()=>setDashboardSection('Placements')}>Open Placement Records</button></div></section> : <div className="apx-admin-module-list">{(dashboardSection==='Financial Information'?['Revenue Overview','Fee Collections','Expenses','Payment History','Finance Reports']:dashboardSection==='Colleges'?['College Partners','Workshops','College Payments','Follow-ups']:dashboardSection==='Placements'?['Placement Records','Candidate Email Updates','Interview Tracking','Joining Status']:dashboardSection==='Empanelment'?['Company Records','Candidate Profiles','Resume Documents','Follow-ups']:dashboardSection==='Recycle Bin'?['Deleted Students','Deleted Employees','Deleted Colleges','Deleted Jobs']:dashboardSection==='Analytics & Reports'?['Business Overview','Training Reports','Finance Reports','Placement Reports']:['Admin Profile','Staff Access','Role Permissions','Security Settings']).map((label,index)=><button type="button" className={`apx-admin-module-detail apx-admin-module-toggle ${expandedAdminCard===label?'is-open':''}`} key={label} aria-expanded={expandedAdminCard===label} onClick={()=>setExpandedAdminCard(current=>current===label?null:label)}><span className="apx-admin-card-symbol">{expandedAdminCard===label?'−':'＋'}</span><h3>{label}</h3><p>{expandedAdminCard===label?'Workspace opened. Select again to close this card.':'Tap to open workspace details.'}</p>{expandedAdminCard===label&&<span className="apx-admin-card-open-state">OPEN <span>⌃</span></span>}</button>)}</div>}
          </>}
        </div>
      </section>
    )
  }

  if (loading) return <div style={{ padding: 40 }}>Loading APX JOBS...</div>

  return (
    <>
      <style>{css}</style>
      <style>{`
/* APX semantic dark palette: preserve brand imagery; invert surfaces and text only. */
#root .apx-app[data-theme="dark"] {
  --apx-bg: #0b1220;
  --apx-surface: #121e30;
  --apx-surface-raised: #18283d;
  --apx-text: #edf3fb;
  --apx-muted: #b7c4d6;
  --apx-border: #34465e;
  background: var(--apx-bg) !important;
  color: var(--apx-text) !important;
}
#root .apx-app[data-theme="dark"] .apx-main,
#root .apx-app[data-theme="dark"] .apx-section,
#root .apx-app[data-theme="dark"] .apx-courses-page,
#root .apx-app[data-theme="dark"] .apx-training-page {
  background: var(--apx-bg) !important;
  color: var(--apx-text) !important;
}
#root .apx-app[data-theme="dark"] .apx-card,
#root .apx-app[data-theme="dark"] .apx-page-intro,
#root .apx-app[data-theme="dark"] .apx-netlify-card,
#root .apx-app[data-theme="dark"] .apx-netlify-step,
#root .apx-app[data-theme="dark"] .apx-netlify-pathways article,
#root .apx-app[data-theme="dark"] .apx-search-results .apx-card {
  background: var(--apx-surface) !important;
  background-image: none !important;
  color: var(--apx-text) !important;
  border-color: var(--apx-border) !important;
  box-shadow: 0 8px 24px rgba(0,0,0,.22) !important;
}
#root .apx-app[data-theme="dark"] .apx-section h1,
#root .apx-app[data-theme="dark"] .apx-section h2,
#root .apx-app[data-theme="dark"] .apx-section h3,
#root .apx-app[data-theme="dark"] .apx-page-intro h1,
#root .apx-app[data-theme="dark"] .apx-page-intro h2,
#root .apx-app[data-theme="dark"] .apx-page-intro h3,
#root .apx-app[data-theme="dark"] .apx-card h1,
#root .apx-app[data-theme="dark"] .apx-card h2,
#root .apx-app[data-theme="dark"] .apx-card h3,
#root .apx-app[data-theme="dark"] .apx-netlify-card h2,
#root .apx-app[data-theme="dark"] .apx-netlify-card h3 {
  color: var(--apx-text) !important;
  -webkit-text-fill-color: var(--apx-text) !important;
  text-shadow: none !important;
}
#root .apx-app[data-theme="dark"] .apx-section p,
#root .apx-app[data-theme="dark"] .apx-page-intro p:not(.apx-home-eyebrow),
#root .apx-app[data-theme="dark"] .apx-card p,
#root .apx-app[data-theme="dark"] .apx-muted,
#root .apx-app[data-theme="dark"] .apx-netlify-card p,
#root .apx-app[data-theme="dark"] .apx-netlify-step p {
  color: var(--apx-muted) !important;
  -webkit-text-fill-color: var(--apx-muted) !important;
}
#root .apx-app[data-theme="dark"] .apx-clean-nav,
#root .apx-app[data-theme="dark"] .apx-nav {
  background: #101c2d !important;
  color: var(--apx-text) !important;
  border-color: var(--apx-border) !important;
}
#root .apx-app[data-theme="dark"] .apx-clean-nav a,
#root .apx-app[data-theme="dark"] .apx-nav a,
#root .apx-app[data-theme="dark"] .apx-clean-nav button {
  color: var(--apx-text) !important;
}
#root .apx-app[data-theme="dark"] .apx-footer {
  background: #070d17 !important;
  color: var(--apx-text) !important;
  border-color: var(--apx-border) !important;
}
#root .apx-app[data-theme="dark"] .apx-footer p,
#root .apx-app[data-theme="dark"] .apx-footer a {
  color: var(--apx-muted) !important;
  -webkit-text-fill-color: var(--apx-muted) !important;
}
#root .apx-app[data-theme="dark"] .apx-input,
#root .apx-app[data-theme="dark"] input,
#root .apx-app[data-theme="dark"] select,
#root .apx-app[data-theme="dark"] textarea {
  background: #0b1728 !important;
  color: var(--apx-text) !important;
  border-color: var(--apx-border) !important;
}
#root .apx-app[data-theme="dark"] input::placeholder,
#root .apx-app[data-theme="dark"] textarea::placeholder {
  color: #91a2b8 !important;
}
#root .apx-app[data-theme="dark"] .apx-table th {
  background: #1a2b42 !important;
  color: var(--apx-text) !important;
}
#root .apx-app[data-theme="dark"] .apx-table td {
  background: var(--apx-surface) !important;
  color: var(--apx-muted) !important;
  border-color: var(--apx-border) !important;
}
#root .apx-app[data-theme="dark"] .apx-section.apx-training-page {
  background: var(--apx-bg) !important;
  color: var(--apx-text) !important;
}
#root .apx-app[data-theme="dark"] .apx-section.apx-training-page .apx-page-intro {
  background: var(--apx-surface) !important;
  border-color: var(--apx-border) !important;
}
#root .apx-app[data-theme="dark"] .apx-section.apx-training-page .apx-page-intro h1,
#root .apx-app[data-theme="dark"] .apx-section.apx-training-page > h2 {
  color: var(--apx-text) !important;
  -webkit-text-fill-color: var(--apx-text) !important;
}
#root .apx-app[data-theme="dark"] .apx-section.apx-training-page .apx-page-intro p:not(.apx-home-eyebrow),
#root .apx-app[data-theme="dark"] .apx-section.apx-training-page > .apx-muted {
  color: var(--apx-muted) !important;
  -webkit-text-fill-color: var(--apx-muted) !important;
}


/* Use the full header width: brand on the left, navigation on the right. */
#root .apx-app .apx-clean-nav{
  display:flex!important;flex-direction:row!important;align-items:center!important;
  justify-content:space-between!important;gap:24px!important;width:100%!important;
  box-sizing:border-box!important;
}
#root .apx-app .apx-clean-brand{
  position:relative!important;left:auto!important;top:auto!important;
  transform:none!important;margin:0!important;width:auto!important;flex:0 0 auto!important;
}
#root .apx-app .apx-clean-brand:hover{transform:none!important}
#root .apx-app .apx-clean-links{
  position:relative!important;margin-left:0!important;flex:1 1 auto!important;
  width:auto!important;justify-content:space-evenly!important;flex-wrap:nowrap!important;
  gap:clamp(8px,1.4vw,22px)!important;
}
@media(max-width:760px){
  #root .apx-app .apx-clean-nav{
    flex-direction:column!important;justify-content:center!important;gap:8px!important;
  }
  #root .apx-app .apx-clean-brand{
    width:auto!important;align-self:flex-start!important;margin:0!important;
  }
  #root .apx-app .apx-clean-links{
    width:100%!important;flex:0 1 auto!important;justify-content:flex-start!important;
    flex-wrap:nowrap!important;overflow-x:auto!important;margin:0!important;
  }
}

/* Header brand lockup: logo at left, bold APX and compact WORKS at right. */
#root .apx-app .apx-clean-brand{
  display:flex!important;flex-direction:row!important;align-items:center!important;
  justify-content:flex-start!important;gap:13px!important;min-width:0!important;
  padding:0!important;white-space:nowrap;
}
#root .apx-app .apx-clean-brand .apx-brand-mark{
  flex:0 0 58px!important;width:58px!important;height:58px!important;
  max-height:58px!important;object-fit:contain!important;
}
#root .apx-app .apx-clean-brand .apx-brand-stack{
  display:flex!important;flex-direction:column!important;align-items:flex-start!important;
  justify-content:center!important;gap:0!important;line-height:.92!important;
}
#root .apx-app .apx-clean-brand .apx-brand-name{
  font-size:clamp(30px,3vw,38px)!important;font-weight:900!important;
  letter-spacing:-1.8px!important;color:#102a43!important;
  -webkit-text-fill-color:#102a43!important;
}
#root .apx-app .apx-clean-brand .apx-brand-tagline{
  margin-top:5px!important;font-size:12px!important;font-weight:800!important;
  letter-spacing:3.5px!important;color:#36516d!important;
  -webkit-text-fill-color:#36516d!important;
}
#root .apx-app[data-theme="dark"] .apx-clean-brand .apx-brand-name{
  color:#f5f8ff!important;-webkit-text-fill-color:#f5f8ff!important;
}
#root .apx-app[data-theme="dark"] .apx-clean-brand .apx-brand-tagline{
  color:#a9c5e8!important;-webkit-text-fill-color:#a9c5e8!important;
}
@media(max-width:650px){
  #root .apx-app .apx-clean-brand{gap:10px!important}
  #root .apx-app .apx-clean-brand .apx-brand-mark{
    flex-basis:48px!important;width:48px!important;height:48px!important;
  }
  #root .apx-app .apx-clean-brand .apx-brand-name{font-size:30px!important}
  #root .apx-app .apx-clean-brand .apx-brand-tagline{font-size:10px!important;letter-spacing:3px!important}
}
`}</style>
      <style>{`
/* Theme parity: every surface explicitly pairs its foreground with its background.
   Scoped to dark mode, preserving light mode and the existing business workflows. */
#root .apx-app[data-theme="dark"] {
  --apx-bg:#0b1220; --apx-surface:#142236; --apx-surface-raised:#1a2b42;
  --apx-text:#f2f6fc; --apx-muted:#b9c9dd; --apx-border:#354b65;
  --apx-accent:#9cc5ff; --apx-gold:#e5c18c; color-scheme:dark;
}
#root .apx-app[data-theme="dark"] :is(.apx-netlify-hero,.apx-netlify-section,.apx-netlify-about,.apx-netlify-pathways,.apx-netlify-legal,.apx-netlify-careers,.apx-netlify-contact) {
  background:var(--apx-bg)!important;color:var(--apx-text)!important;border-color:var(--apx-border)!important;
}
#root .apx-app[data-theme="dark"] :is(.apx-netlify-card,.apx-netlify-step,.apx-netlify-feature,.apx-netlify-hire,.apx-netlify-hire-panel,.apx-netlify-career-panel,.apx-netlify-pathways article,.apx-home-recruitment-list article,.apx-uk-facts article,.apx-uk-cards article,.apx-uk-panel) {
  background:var(--apx-surface)!important;background-image:none!important;color:var(--apx-text)!important;border-color:var(--apx-border)!important;
}
#root .apx-app[data-theme="dark"] :is(.apx-netlify-hero,.apx-netlify-section,.apx-netlify-about,.apx-netlify-pathways,.apx-netlify-legal,.apx-netlify-careers,.apx-netlify-contact,.apx-netlify-feature,.apx-netlify-hire,.apx-home-recruitment-list,.apx-uk-page) :is(h1,h2,h3,h4,strong) {
  color:var(--apx-text)!important;-webkit-text-fill-color:var(--apx-text)!important;
}
#root .apx-app[data-theme="dark"] :is(.apx-netlify-hero,.apx-netlify-section,.apx-netlify-about,.apx-netlify-pathways,.apx-netlify-legal,.apx-netlify-careers,.apx-netlify-contact,.apx-netlify-feature,.apx-netlify-hire,.apx-home-recruitment-list,.apx-uk-page) :is(p,li,.apx-netlify-muted,.apx-netlify-hero-note) {
  color:var(--apx-muted)!important;-webkit-text-fill-color:var(--apx-muted)!important;
}
#root .apx-app[data-theme="dark"] :is(.apx-netlify-eyebrow,.apx-netlify-index,.apx-netlify-pill,.apx-netlify-step>span,.apx-netlify-pathways article>span,.apx-netlify-hero h1 span,.apx-netlify-career-tags,.apx-netlify-contact-details span) {
  color:var(--apx-gold)!important;-webkit-text-fill-color:var(--apx-gold)!important;
}
#root .apx-app[data-theme="dark"] .apx-netlify-pill{border-color:#6f624c!important}
#root .apx-app[data-theme="dark"] :is(.apx-netlify-primary,.apx-train-primary,.apx-btn){background:#1664c5!important;border-color:#4287e6!important;color:#fff!important;-webkit-text-fill-color:#fff!important}
#root .apx-app[data-theme="dark"] :is(.apx-netlify-primary,.apx-train-primary,.apx-btn):hover{background:#1959a7!important}
#root .apx-app[data-theme="dark"] .apx-netlify-secondary{background:var(--apx-surface-raised)!important;border:1px solid #5a7696!important;color:var(--apx-text)!important;-webkit-text-fill-color:var(--apx-text)!important}
#root .apx-app[data-theme="dark"] .apx-netlify-secondary:hover{background:#253d58!important}
#root .apx-app[data-theme="dark"] .apx-netlify-card button{color:var(--apx-accent)!important;-webkit-text-fill-color:var(--apx-accent)!important}
#root .apx-app[data-theme="dark"] .apx-netlify-faq details{border-color:var(--apx-border)!important}
#root .apx-app[data-theme="dark"] .apx-netlify-faq summary{color:var(--apx-text)!important;-webkit-text-fill-color:var(--apx-text)!important}
#root .apx-app[data-theme="dark"] .apx-home-hero-points span{background:var(--apx-surface-raised)!important;color:var(--apx-text)!important;-webkit-text-fill-color:var(--apx-text)!important;border-color:var(--apx-border)!important}
#root .apx-app[data-theme="dark"] .apx-home-recruitment-list article>span{background:#234064!important;color:#c6e1ff!important;-webkit-text-fill-color:#c6e1ff!important}
#root .apx-app[data-theme="dark"] .apx-home-hero-photo{background:#18283d!important}
#root .apx-app[data-theme="dark"] .apx-home-hero-photo:before{background:rgba(11,23,41,.32)!important}
#root .apx-app[data-theme="dark"] .apx-home-hero-photo img{filter:brightness(.85) saturate(.9)!important;opacity:.85!important}
#root .apx-app[data-theme="dark"] .apx-hero-apx-mark{background:linear-gradient(145deg,#294667ec,#10243cf2)!important;border-color:#7899bd!important;outline-color:#355777!important;box-shadow:0 20px 50px #030a1655!important}
#root .apx-app[data-theme="dark"] .apx-hero-apx-mark strong{color:#dcecff!important;-webkit-text-fill-color:#dcecff!important}
#root .apx-app[data-theme="dark"] .apx-hero-apx-mark span{color:#e0edfc!important;-webkit-text-fill-color:#e0edfc!important;border-color:#577393!important}
#root .apx-app[data-theme="dark"] .apx-global-mnc>div:first-child,
#root .apx-app[data-theme="dark"] .apx-global-mnc>div:first-child>div:first-child{background:var(--apx-surface)!important;color:var(--apx-text)!important;border-color:var(--apx-border)!important}
#root .apx-app[data-theme="dark"] .apx-global-mnc>div:first-child>div:first-child>div span{background:var(--apx-surface-raised)!important;color:var(--apx-text)!important;-webkit-text-fill-color:var(--apx-text)!important;border-color:var(--apx-border)!important}
#root .apx-app[data-theme="dark"] .apx-global-mnc>div:first-child>div:first-child>p:first-child{color:var(--apx-accent)!important;-webkit-text-fill-color:var(--apx-accent)!important}
#root .apx-app[data-theme="dark"] .apx-festive-banner{background:linear-gradient(120deg,#13233a,#1b3451)!important;color:var(--apx-text)!important;border-color:var(--apx-border)!important}
#root .apx-app[data-theme="dark"] .apx-festive-banner :is(h2,p){color:var(--apx-text)!important;-webkit-text-fill-color:var(--apx-text)!important}
#root .apx-app[data-theme="dark"] .apx-festive-countdown span{background:var(--apx-surface-raised)!important;border-color:var(--apx-border)!important;color:var(--apx-muted)!important;-webkit-text-fill-color:var(--apx-muted)!important}
#root .apx-app[data-theme="dark"] .apx-festive-countdown b{color:var(--apx-accent)!important;-webkit-text-fill-color:var(--apx-accent)!important}
#root .apx-app[data-theme="dark"] :is(.apx-uk-facts span,.apx-uk-note){color:var(--apx-muted)!important;-webkit-text-fill-color:var(--apx-muted)!important}
#root .apx-app[data-theme="dark"] .apx-uk-price{color:#d7eaff!important;-webkit-text-fill-color:#d7eaff!important}
#root .apx-app[data-theme="dark"] .apx-uk-banner h2{color:#fff!important;-webkit-text-fill-color:#fff!important}
#root .apx-app[data-theme="dark"] .apx-uk-page .apx-uk-kicker{color:#9bdccc!important;-webkit-text-fill-color:#9bdccc!important}
#root .apx-app[data-theme="dark"] .apx-uk-banner .apx-btn,#root .apx-app[data-theme="dark"] .apx-uk-page .apx-uk-action{background:#d8f3ea!important;color:#173652!important;-webkit-text-fill-color:#173652!important}

/* Consistent readable login and all admin form controls, including browser autofill. */
#root .apx-app[data-theme="dark"] :is(input:not([type="checkbox"]):not([type="radio"]),select,textarea,.apx-input){
  background:#0c182a!important;color:#f1f6ff!important;-webkit-text-fill-color:#f1f6ff!important;
  border-color:#49617c!important;color-scheme:dark;caret-color:#fff;
}
#root .apx-app[data-theme="dark"] :is(input,textarea)::placeholder{color:#a3b5ce!important;-webkit-text-fill-color:#a3b5ce!important;opacity:1!important}
#root .apx-app[data-theme="dark"] :is(input,select,textarea):focus{outline:2px solid #80b5ff!important;outline-offset:2px!important}
#root .apx-app[data-theme="dark"] :is(input,textarea):-webkit-autofill{-webkit-text-fill-color:#f1f6ff!important;box-shadow:0 0 0 1000px #0c182a inset!important;caret-color:#fff;}
#root .apx-app[data-theme="dark"] :is(input,select,textarea):disabled{color:#adbed1!important;-webkit-text-fill-color:#adbed1!important}
#root .apx-app[data-theme="dark"] select option{background:#142236;color:#f2f6fc}

/* Admin dashboard panels, training/placements, HRMS and finance tables. */
#root .apx-app[data-theme="dark"] :is(.apx-admin-shell,.apx-admin-main,.apx-training-admin,.apx-staff-hrms){
  background:var(--apx-bg)!important;background-image:none!important;color:var(--apx-text)!important;border-color:var(--apx-border)!important;
}
#root .apx-app[data-theme="dark"] :is(.apx-admin-panel,.apx-train-card,.apx-placement-card,.apx-module-card,.hrms-card,.hrms-stat,.apx-train-stat,.apx-admin-date,.apx-admin-module-detail){
  background:var(--apx-surface)!important;background-image:none!important;color:var(--apx-text)!important;border-color:var(--apx-border)!important;box-shadow:none!important;
}
#root .apx-app[data-theme="dark"] :is(.apx-admin-shell,.apx-train-card,.apx-placement-card,.apx-module-card,.hrms-card) :is(h1,h2,h3,h4,legend,label,td,th,b,strong){
  color:var(--apx-text)!important;-webkit-text-fill-color:var(--apx-text)!important;
}
#root .apx-app[data-theme="dark"] :is(.apx-admin-shell,.apx-train-card,.apx-placement-card,.apx-module-card,.hrms-card) :is(p,small,.apx-train-muted,.hrms-muted,.apx-admin-chart-legend,.apx-admin-finance-legend,.apx-admin-empty-activity){
  color:var(--apx-muted)!important;-webkit-text-fill-color:var(--apx-muted)!important;
}
#root .apx-app[data-theme="dark"] :is(.apx-admin-panel,.apx-train-card,.apx-placement-card,.apx-module-card,.hrms-card) :is(table,tbody,tr,td){background:transparent!important;color:var(--apx-text)!important;border-color:var(--apx-border)!important}
#root .apx-app[data-theme="dark"] :is(.apx-admin-panel,.apx-train-card,.apx-placement-card,.apx-module-card,.hrms-card) th{background:var(--apx-surface-raised)!important;color:var(--apx-text)!important;border-color:var(--apx-border)!important}
#root .apx-app[data-theme="dark"] .apx-admin-donut:after{background:var(--apx-surface)!important}
#root .apx-app[data-theme="dark"] .apx-admin-graphic-chart{border-color:var(--apx-border)!important}
#root .apx-app[data-theme="dark"] .apx-admin-finance-legend span{color:var(--apx-muted)!important;-webkit-text-fill-color:var(--apx-muted)!important}
#root .apx-app[data-theme="dark"] :is(.apx-train-stat,.hrms-stat) span{color:var(--apx-muted)!important;-webkit-text-fill-color:var(--apx-muted)!important}
#root .apx-app[data-theme="dark"] .apx-admin-module{background:linear-gradient(145deg,#1b3856,#20334f)!important;border-color:#355475!important;color:#edf5ff!important}
#root .apx-app[data-theme="dark"] .apx-admin-module:nth-child(2){background:linear-gradient(145deg,#183b36,#1b4540)!important;border-color:#326653!important}
#root .apx-app[data-theme="dark"] .apx-admin-module:nth-child(3){background:linear-gradient(145deg,#352d5a,#44366d)!important;border-color:#60508c!important}
#root .apx-app[data-theme="dark"] .apx-admin-module:nth-child(4){background:linear-gradient(145deg,#493323,#60452e)!important;border-color:#78593d!important}
#root .apx-app[data-theme="dark"] .apx-admin-module:nth-child(5){background:linear-gradient(145deg,#1b3c49,#234e5c)!important;border-color:#397084!important}
#root .apx-app[data-theme="dark"] .apx-admin-module:nth-child(6){background:linear-gradient(145deg,#482a40,#5b3654)!important;border-color:#84526e!important}
#root .apx-app[data-theme="dark"] .apx-admin-module :is(b,.module-icon){color:#f2f6fc!important;-webkit-text-fill-color:#f2f6fc!important}
#root .apx-app[data-theme="dark"] .apx-admin-kpi:nth-child(1){background:linear-gradient(120deg,#124e9d,#1065ba)!important}
#root .apx-app[data-theme="dark"] .apx-admin-kpi:nth-child(2){background:linear-gradient(120deg,#126044,#118063)!important}
#root .apx-app[data-theme="dark"] .apx-admin-kpi:nth-child(3){background:linear-gradient(120deg,#5636a2,#7040b9)!important}
#root .apx-app[data-theme="dark"] .apx-admin-kpi:nth-child(4){background:linear-gradient(120deg,#82550b,#9b640d)!important}
#root .apx-app[data-theme="dark"] .apx-admin-kpi :is(strong,small,.symbol){color:#fff!important;-webkit-text-fill-color:#fff!important}
#root .apx-app[data-theme="dark"] :is(.apx-admin-back,.apx-train-tabs button,.hrms-tabs button,.apx-train-pill,.apx-admin-card-symbol,.apx-admin-card-open-state){background:#203854!important;border-color:#426487!important;color:#c4dfff!important;-webkit-text-fill-color:#c4dfff!important}
#root .apx-app[data-theme="dark"] :is(.apx-train-tabs button.active,.hrms-tabs button.active){background:#1664c5!important;color:#fff!important;-webkit-text-fill-color:#fff!important}
#root .apx-app[data-theme="dark"] .apx-admin-module-detail.is-open{border-color:#80b5ff!important}
#root .apx-app[data-theme="dark"] .apx-admin-jobs-banner button{background:#dcecff!important;color:#173c70!important;-webkit-text-fill-color:#173c70!important}
#root .apx-app[data-theme="dark"] .apx-admin-avatar{background:#2a4770!important;color:#e9f3ff!important}

/* Compact, single-line APX WORKS wordmark and navigation. */
#root .apx-app header.apx-clean-nav{
  display:grid!important;
  grid-template-columns:auto minmax(0,1fr)!important;
  align-items:center!important;
  justify-content:stretch!important;
  gap:16px!important;
  flex-wrap:nowrap!important;
  min-height:0!important;
  padding:9px clamp(14px,2.2vw,40px)!important;
}
#root .apx-app header.apx-clean-nav .apx-clean-brand{
  display:flex!important;align-items:center!important;justify-content:flex-start!important;
  gap:10px!important;position:relative!important;align-self:center!important;
  width:max-content!important;max-width:100%!important;min-height:0!important;
  padding:0!important;margin:0!important;
}
#root .apx-app header.apx-clean-nav .apx-brand-mark{
  width:44px!important;height:44px!important;flex:0 0 44px!important;max-height:44px!important;
}
#root .apx-app header.apx-clean-nav .apx-brand-stack{
  display:flex!important;flex-direction:row!important;align-items:center!important;line-height:1.1!important;
}
#root .apx-app header.apx-clean-nav .apx-brand-name{
  font-size:clamp(22px,1.75vw,30px)!important;font-weight:900!important;
  letter-spacing:.055em!important;white-space:nowrap!important;
}
#root .apx-app header.apx-clean-nav .apx-clean-links{
  width:100%!important;min-width:0!important;max-width:100%!important;
  display:flex!important;flex-wrap:nowrap!important;
  align-items:center!important;justify-content:space-between!important;
  gap:clamp(1px,.5vw,8px)!important;margin:0!important;padding:0!important;
  overflow-x:auto!important;scrollbar-width:thin;
}
#root .apx-app header.apx-clean-nav .apx-clean-links button{
  flex:0 0 auto!important;min-height:42px!important;white-space:nowrap!important;
  font-size:clamp(12px,.92vw,14px)!important;padding:10px clamp(6px,.65vw,12px)!important;
  margin:0!important;line-height:1.25!important;
}
#root .apx-app header.apx-clean-nav .apx-clean-links .apx-portal-link{
  padding-inline:clamp(10px,1vw,16px)!important;
}
@media(max-width:1120px){
  #root .apx-app header.apx-clean-nav{
    grid-template-columns:minmax(0,1fr)!important;gap:4px!important;padding:7px 14px 5px!important;
  }
  #root .apx-app header.apx-clean-nav .apx-clean-links{
    justify-content:space-between!important;
  }
}
@media(max-width:650px){
  #root .apx-app header.apx-clean-nav{gap:3px!important;padding:6px 12px 4px!important}
  #root .apx-app header.apx-clean-nav .apx-brand-mark{
    width:36px!important;height:36px!important;flex-basis:36px!important;max-height:36px!important;
  }
  #root .apx-app header.apx-clean-nav .apx-brand-name{font-size:22px!important}
  #root .apx-app header.apx-clean-nav .apx-clean-links{justify-content:flex-start!important;gap:3px!important}
  #root .apx-app header.apx-clean-nav .apx-clean-links button{min-height:40px!important;padding:9px 11px!important;font-size:12px!important}
}

/* Keep the mobile navigation scrollable while appearance follows the device. */
#root .apx-app .apx-clean-links{min-width:0!important;overflow-x:auto!important}
#root .apx-app footer.apx-footer .apx-brand-registration{display:flex;max-width:100%;align-items:center;justify-content:center;gap:16px 28px;flex-wrap:wrap;margin-bottom:6px}
#root .apx-app footer.apx-footer .apx-brand-registration .apx-footer-brands{width:auto!important;gap:8px;flex-wrap:wrap;font-size:clamp(16px,4vw,25px)!important}
#root .apx-app footer.apx-footer .apx-msme-badge{background:#fff;border:1px solid #dce4ef;border-radius:12px;padding:8px 14px;text-align:center;max-width:100%;box-sizing:border-box}
#root .apx-app footer.apx-footer .apx-msme-badge :is(b,div,small){display:block;color:#0b1b38!important;-webkit-text-fill-color:#0b1b38!important;font:700 15px/1.25 Arial,sans-serif;letter-spacing:0;text-transform:none}
#root .apx-app footer.apx-footer .apx-msme-badge b{font-size:29px;line-height:1.05;font-weight:900}
#root .apx-app footer.apx-footer .apx-msme-badge b::before,#root .apx-app footer.apx-footer .apx-msme-badge b::after{content:"";display:inline-block;vertical-align:middle;width:23px;height:4px;border-radius:4px;background:#ff8a00;margin:0 7px 5px}
#root .apx-app footer.apx-footer .apx-msme-badge b::after{background:#148a37}
#root .apx-app footer.apx-footer .apx-msme-badge small{font-size:11px;margin-top:2px;font-weight:600}
@media(max-width:580px){#root .apx-app footer.apx-footer .apx-brand-registration{flex-direction:column}}
#root .apx-app footer.apx-footer{background:#101f32!important;color:#f4f7fc!important}
#root .apx-app footer.apx-footer .apx-footer-brands :is(strong,span){color:#f4f7fc!important;-webkit-text-fill-color:#f4f7fc!important}
#root .apx-app footer.apx-footer .apx-footer-brands .apx-footer-divider{color:#96b0ce!important;-webkit-text-fill-color:#96b0ce!important}
#root .apx-app footer.apx-footer :is(p,a){color:#d8e4f3!important;-webkit-text-fill-color:#d8e4f3!important}

/* Unified analytics admin workspace. All records stay connected to existing backend. */
#root .apx-app.is-admin{--dash-bg:#f2f5fa;--dash-surface:#fff;--dash-text:#15243d;--dash-muted:#526782;--dash-line:#dce4ef;--dash-accent:#176ce3;background:var(--dash-bg)!important;min-height:100dvh}
#root .apx-app.is-admin[data-theme="dark"]{--dash-bg:#0c1525;--dash-surface:#142237;--dash-text:#edf4ff;--dash-muted:#b3c5dd;--dash-line:#354b67;--dash-accent:#70aaff}
#root .apx-app.is-admin>.apx-main{padding:0!important;margin:0!important;width:100%!important;max-width:none!important;background:var(--dash-bg)!important;min-height:100dvh}
#root .apx-app.is-admin .apx-admin-shell{display:grid!important;grid-template-columns:226px minmax(0,1fr)!important;gap:0!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;max-width:none!important;width:100%!important;min-height:100dvh;background:var(--dash-bg)!important;color:var(--dash-text)!important;text-align:left!important;overflow:visible}
#root .apx-app.is-admin .apx-admin-side{background:#0d1d3a!important;border:0!important;display:flex!important;flex-direction:column!important;gap:10px!important;position:sticky;top:0;height:100dvh;box-sizing:border-box;padding:22px 13px!important;overflow:auto;align-self:start}
#root .apx-app.is-admin .apx-admin-brand{display:flex!important;justify-content:flex-start!important;align-items:center!important;text-align:left!important;gap:10px;padding:5px 7px 25px!important;border:0!important;margin:0!important}
#root .apx-app.is-admin .apx-admin-brand img{width:39px;height:39px;object-fit:contain}
#root .apx-app.is-admin .apx-admin-brand strong{font-size:17px!important;white-space:nowrap;color:#f1f6ff!important;-webkit-text-fill-color:#f1f6ff!important}
#root .apx-app.is-admin .apx-admin-nav-wrap{display:flex!important;flex-direction:column;gap:4px;min-width:0}
#root .apx-app.is-admin .apx-admin-nav{display:flex!important;align-items:center!important;justify-content:flex-start!important;gap:10px!important;background:transparent!important;border:0!important;border-radius:7px!important;width:100%!important;padding:11px 10px!important;color:#e5edf9!important;-webkit-text-fill-color:#e5edf9!important;text-align:left!important;font-size:13px!important;font-weight:600;white-space:nowrap}
#root .apx-app.is-admin .apx-admin-nav span{color:inherit!important;-webkit-text-fill-color:inherit!important}
#root .apx-app.is-admin .apx-admin-nav.active{background:#216de0!important;color:#fff!important;-webkit-text-fill-color:#fff!important}
#root .apx-app.is-admin .apx-admin-nav:hover{background:#24446c!important}
#root .apx-app.is-admin .apx-admin-side-actions{display:grid;gap:4px;margin-top:auto;border-top:1px solid #ffffff20;padding-top:9px}
#root .apx-app.is-admin .apx-admin-main{padding:24px!important;min-width:0;background:var(--dash-bg)!important;background-image:none!important;color:var(--dash-text)!important;text-align:left!important}
#root .apx-app.is-admin .apx-admin-topbar{margin:0 0 18px!important;display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap}
#root .apx-app.is-admin .apx-admin-heading h1{font-size:clamp(23px,2.6vw,34px)!important;line-height:1.15!important;margin:0 0 5px!important;color:var(--dash-text)!important;-webkit-text-fill-color:var(--dash-text)!important;font-weight:780!important;letter-spacing:-.9px}
#root .apx-app.is-admin .apx-admin-heading p{font-size:12px!important;margin:0!important;color:var(--dash-muted)!important}
#root .apx-app.is-admin .apx-admin-user small{display:block;font-size:10px;color:var(--dash-muted)!important;font-weight:400}
#root .apx-app.is-admin .apx-admin-top-actions{display:flex;align-items:center;gap:10px}
#root .apx-app.is-admin .apx-admin-panel,#root .apx-app.is-admin :is(.apx-train-card,.apx-placement-card,.apx-module-card,.hrms-card,.apx-admin-module-detail){background:var(--dash-surface)!important;background-image:none!important;border:1px solid var(--dash-line)!important;border-radius:10px!important;box-shadow:none!important;padding:17px!important;color:var(--dash-text)!important;text-align:left!important;min-width:0}
#root .apx-app.is-admin :is(.apx-admin-panel,.apx-train-card,.apx-placement-card,.apx-module-card,.hrms-card) :is(h2,h3,h4){color:var(--dash-text)!important;-webkit-text-fill-color:var(--dash-text)!important;font-size:16px!important;line-height:1.35!important;margin:0 0 12px!important;text-align:left!important;font-weight:750}
#root .apx-app.is-admin .apx-analytics-caption,#root .apx-app.is-admin .apx-admin-panel p{font-size:12px!important;color:var(--dash-muted)!important;-webkit-text-fill-color:var(--dash-muted)!important;line-height:1.5!important;margin:0 0 8px!important;text-align:left!important}
#root .apx-app.is-admin .apx-analytics-grid{display:grid!important;grid-template-columns:minmax(0,1.17fr) minmax(0,1fr);align-items:stretch;gap:14px;margin:0!important;min-width:0}
#root .apx-app.is-admin .apx-dashboard-grid{grid-template-columns:minmax(0,1.25fr) minmax(0,1fr)}
#root .apx-app.is-admin .apx-analytics-wide{grid-column:1/-1}
#root .apx-app.is-admin .apx-jobs-layout{grid-template-columns:minmax(0,2.4fr) minmax(0,1fr)}
#root .apx-app.is-admin .apx-workspace-stack,#root .apx-app.is-admin .apx-training-admin,#root .apx-app.is-admin .apx-staff-hrms{display:grid!important;gap:14px!important;min-width:0;background:transparent!important;padding:0!important;margin:0!important}
#root .apx-app.is-admin .apx-workspace-toolbar{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:0 0 12px!important}
#root .apx-app.is-admin .apx-workspace-toolbar h3{margin:0!important}
#root .apx-app.is-admin .apx-dashboard-filter{margin-bottom:14px!important}
#root .apx-app.is-admin .apx-dashboard-filter label{display:flex;align-items:center;gap:7px;font-size:12px}
#root .apx-app.is-admin :is(.apx-workspace-tabs,.apx-train-tabs,.hrms-tabs){display:flex!important;align-items:center;flex-wrap:nowrap!important;gap:4px!important;overflow-x:auto;background:var(--dash-surface);border:1px solid var(--dash-line);padding:4px!important;border-radius:8px!important;margin:0!important}
#root .apx-app.is-admin :is(.apx-workspace-tabs,.apx-train-tabs,.hrms-tabs) button{padding:10px 13px!important;border:0!important;border-radius:6px!important;background:transparent!important;color:var(--dash-muted)!important;-webkit-text-fill-color:var(--dash-muted)!important;font-size:12px!important;font-weight:700;white-space:nowrap;flex:0 0 auto}
#root .apx-app.is-admin :is(.apx-workspace-tabs,.apx-train-tabs,.hrms-tabs) button.active{background:#176ce3!important;color:#fff!important;-webkit-text-fill-color:#fff!important}
#root .apx-app.is-admin :is(input:not([type=checkbox]):not([type=radio]),select,textarea){background:var(--dash-surface)!important;color:var(--dash-text)!important;-webkit-text-fill-color:var(--dash-text)!important;border:1px solid var(--dash-line)!important;border-radius:6px!important;min-height:36px!important;padding:8px 10px!important;font-size:13px!important;max-width:100%;box-sizing:border-box}
#root .apx-app.is-admin .apx-workspace-search{width:min(100%,320px)!important;display:block;margin:0 0 10px!important}
#root .apx-app.is-admin .apx-workspace-toolbar .apx-workspace-search{margin:0!important}
#root .apx-app.is-admin :is(.apx-module-form,.apx-train-form,.apx-placement-form,.hrms-form){display:grid!important;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px!important;margin:8px 0 0!important;align-items:end}
#root .apx-app.is-admin :is(.apx-module-form,.apx-train-form,.apx-placement-form,.hrms-form) label{display:grid!important;gap:5px!important;text-align:left!important;font-size:12px!important;color:var(--dash-muted)!important;-webkit-text-fill-color:var(--dash-muted)!important;font-weight:650}
#root .apx-app.is-admin :is(.apx-train-primary,.apx-btn){background:#176ce3!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border:0!important;border-radius:7px!important;padding:10px 14px!important;font-size:12px!important;font-weight:700;margin:0!important}
#root .apx-app.is-admin .apx-admin-back{background:var(--dash-surface)!important;border:1px solid var(--dash-line)!important;color:var(--dash-accent)!important;-webkit-text-fill-color:var(--dash-accent)!important;border-radius:6px!important;padding:8px 11px!important;font-size:12px!important;font-weight:650;white-space:nowrap}
#root .apx-app.is-admin .apx-add-record summary{list-style:none;cursor:pointer;font-weight:700;color:var(--dash-accent)!important;font-size:14px;border-radius:7px;display:inline-block;padding:9px 12px;background:var(--dash-bg);border:1px solid var(--dash-line)}
#root .apx-app.is-admin .apx-add-record summary::-webkit-details-marker{display:none}
#root .apx-app.is-admin .apx-add-record[open] summary{margin-bottom:12px}
#root .apx-app.is-admin :is(.apx-module-table,.apx-train-table-wrap,.apx-placement-table-wrap,.hrms-table){overflow-x:auto!important;max-width:100%;min-width:0}
#root .apx-app.is-admin :is(.apx-module-table,.apx-train-table-wrap,.apx-placement-table-wrap,.hrms-table) table{border-collapse:collapse;width:100%;font-size:12px!important;text-align:left!important;color:var(--dash-text)!important}
#root .apx-app.is-admin :is(.apx-module-table,.apx-train-table-wrap,.apx-placement-table-wrap,.hrms-table) :is(th,td){padding:10px!important;border-bottom:1px solid var(--dash-line)!important;text-align:left!important;white-space:nowrap;color:var(--dash-text)!important;-webkit-text-fill-color:var(--dash-text)!important}
#root .apx-app.is-admin :is(.apx-module-table,.apx-train-table-wrap,.apx-placement-table-wrap,.hrms-table) th{background:var(--dash-bg)!important;font-size:11px!important}
#root .apx-app.is-admin .apx-train-pill{display:inline-flex;align-items:center;border-radius:5px;padding:5px 8px;font-size:11px;background:#e0edff;color:#1559aa!important;-webkit-text-fill-color:#1559aa!important;font-weight:700;white-space:nowrap}
#root .apx-app.is-admin[data-theme=dark] .apx-train-pill{background:#244369!important;color:#cee3ff!important;-webkit-text-fill-color:#cee3ff!important}
#root .apx-app.is-admin .apx-chart{min-width:0;margin:12px 0 0!important}
#root .apx-app.is-admin .apx-trend-svg{width:100%;height:auto;display:block;overflow:visible}
#root .apx-app.is-admin .apx-axis-text{font-size:10px;fill:var(--dash-muted);font-family:Inter,Arial,sans-serif}
#root .apx-app.is-admin .apx-chart-empty{display:block;margin:9px 0!important;text-align:center!important;color:var(--dash-muted)!important;font-size:12px!important}
#root .apx-app.is-admin .apx-chart-legend{display:flex;flex-wrap:wrap;justify-content:center;gap:8px 15px;margin:12px 0 0;font-size:11px;color:var(--dash-muted)}
#root .apx-app.is-admin .apx-chart-legend span{display:flex;align-items:center;gap:6px;color:var(--dash-muted)!important}
#root .apx-app.is-admin :is(.apx-chart-legend,.apx-ring-legend) i{display:inline-block;width:10px;height:10px;border-radius:3px;flex:none}
#root .apx-app.is-admin .apx-vertical-bars{display:flex;align-items:stretch;gap:10px;height:190px;padding:12px 2px 0;border-bottom:1px solid var(--dash-line);overflow-x:auto}
#root .apx-app.is-admin .apx-vertical-bars .apx-bar-item{flex:1;min-width:48px;display:flex;flex-direction:column-reverse;align-items:center;gap:7px}
#root .apx-app.is-admin .apx-vertical-bars .apx-bar-series{display:flex;align-items:stretch;justify-content:center;flex:1;width:100%;gap:5px;min-height:0}
#root .apx-app.is-admin .apx-vertical-bars .apx-bar-unit{display:flex;flex:1;max-width:46px;min-width:0;flex-direction:column;justify-content:flex-end;align-items:center;gap:4px}
#root .apx-app.is-admin .apx-vertical-bars .apx-bar-fill{height:var(--bar-size);width:100%;max-height:calc(100% - 26px);background:var(--bar-color);border-radius:5px 5px 0 0;min-height:0}
#root .apx-app.is-admin .apx-bar-value{font-size:11px;line-height:1.25;font-weight:750;color:var(--dash-text)!important;overflow-wrap:anywhere;text-align:center}
#root .apx-app.is-admin .apx-bar-label{font-size:11px;color:var(--dash-muted)!important;line-height:1.3;text-align:center;overflow-wrap:anywhere}
#root .apx-app.is-admin .apx-horizontal-bars{display:grid;gap:12px;margin-top:16px}
#root .apx-app.is-admin .apx-horizontal-bars .apx-bar-item{display:grid;grid-template-columns:minmax(90px,34%) minmax(0,1fr);align-items:center;gap:9px;min-width:0}
#root .apx-app.is-admin .apx-horizontal-bars .apx-bar-label{text-align:left}
#root .apx-app.is-admin .apx-horizontal-bars .apx-bar-unit{display:flex;flex-direction:row-reverse;align-items:center;justify-content:flex-end;gap:7px;min-width:0;min-height:15px}
#root .apx-app.is-admin .apx-horizontal-bars .apx-bar-fill{width:var(--bar-size);max-width:calc(100% - 38px);height:15px;background:var(--bar-color);border-radius:3px}
#root .apx-app.is-admin .apx-ring-wrap{display:flex;align-items:center;justify-content:center;gap:20px;flex-wrap:wrap;margin:16px 0}
#root .apx-app.is-admin .apx-ring{width:155px;aspect-ratio:1;flex:none;border-radius:50%;display:grid;place-items:center;position:relative}
#root .apx-app.is-admin .apx-ring>div{width:76%;aspect-ratio:1;border-radius:50%;background:var(--dash-surface);display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:9px;box-sizing:border-box}
#root .apx-app.is-admin .apx-ring strong{font-size:clamp(13px,1.7vw,19px)!important;color:var(--dash-text)!important;overflow-wrap:anywhere;font-weight:800;line-height:1.2}
#root .apx-app.is-admin .apx-ring>div span{font-size:10px;color:var(--dash-muted)!important;line-height:1.35;margin-top:4px}
#root .apx-app.is-admin .apx-ring-legend{flex:1;min-width:126px;display:grid;gap:9px}
#root .apx-app.is-admin .apx-ring-legend>div{display:grid;grid-template-columns:10px minmax(0,1fr) auto;align-items:center;gap:7px;font-size:11px}
#root .apx-app.is-admin .apx-ring-legend span{color:var(--dash-muted)!important}
#root .apx-app.is-admin .apx-ring-legend b{color:var(--dash-text)!important;font-size:11px;white-space:nowrap}
#root .apx-app.is-admin .apx-quick-modules{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:12px 0 0}
#root .apx-app.is-admin .apx-quick-modules button{display:flex;flex-direction:column;justify-content:center;align-items:center;gap:6px;min-height:65px;background:var(--dash-surface)!important;color:var(--dash-text)!important;border:1px solid var(--dash-line)!important;border-radius:8px;padding:8px!important;text-align:center;font-size:12px}
#root .apx-app.is-admin .apx-quick-modules button span{font-size:20px;color:var(--dash-accent)!important}
#root .apx-app.is-admin .apx-activity-list{display:grid;gap:0}
#root .apx-app.is-admin .apx-activity-list>div{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--dash-line)}
#root .apx-app.is-admin .apx-activity-list b{display:block;color:var(--dash-text)!important;font-size:12px}
#root .apx-app.is-admin .apx-activity-list small{display:block;color:var(--dash-muted)!important;font-size:11px;margin-top:4px}
#root .apx-app.is-admin .apx-activity-mark{color:var(--dash-accent);border-radius:5px;background:var(--dash-bg);padding:6px;font-size:17px}
#root .apx-app.is-admin .apx-insight-list{display:grid;gap:0}
#root .apx-app.is-admin .apx-insight-list>div{display:flex;justify-content:space-between;align-items:center;gap:10px;border-bottom:1px solid var(--dash-line);padding:11px 0;font-size:13px}
#root .apx-app.is-admin .apx-insight-list span{color:var(--dash-muted)!important}
#root .apx-app.is-admin .apx-insight-list b{color:var(--dash-text)!important;text-align:right;overflow-wrap:anywhere}
#root .apx-app.is-admin .apx-admin-drawer{position:fixed;right:0;top:0;bottom:0;z-index:9999;width:min(420px,100vw);overflow:auto;box-sizing:border-box;background:var(--dash-surface)!important;color:var(--dash-text)!important;box-shadow:-12px 0 50px #0004!important;border-left:1px solid var(--dash-line)!important;padding:23px!important;border-radius:0!important}
#root .apx-app.is-admin .apx-admin-drawer :is(.apx-module-form,.apx-train-form){grid-template-columns:1fr!important}
#root .apx-app.is-admin .apx-public-job-preview{border:1px solid var(--dash-line);background:var(--dash-bg);padding:12px;border-radius:8px;margin:8px 0 14px}
#root .apx-app.is-admin .apx-public-job-preview strong{font-size:17px;color:var(--dash-accent)!important}
#root .apx-app.is-admin .apx-settings-brand{display:flex;align-items:center;gap:12px;margin:0 0 10px}
#root .apx-app.is-admin .apx-settings-brand img{width:44px;height:44px;object-fit:contain}
@media(max-width:1050px){#root .apx-app.is-admin .apx-admin-shell{grid-template-columns:186px minmax(0,1fr)!important}#root .apx-app.is-admin .apx-admin-main{padding:16px!important}#root .apx-app.is-admin .apx-ring-wrap{gap:12px}#root .apx-app.is-admin .apx-jobs-layout{grid-template-columns:1fr}}
@media(max-width:760px){#root .apx-app.is-admin .apx-admin-shell{display:flex!important;flex-direction:column!important;min-height:100dvh}#root .apx-app.is-admin .apx-admin-side{position:sticky;top:0;width:100%;height:auto;z-index:100;padding:9px 10px!important;gap:5px!important;overflow:hidden}#root .apx-app.is-admin .apx-admin-brand{padding:2px 5px!important;gap:7px}#root .apx-app.is-admin .apx-admin-brand img{height:28px;width:28px}#root .apx-app.is-admin .apx-admin-brand strong{font-size:14px!important}#root .apx-app.is-admin .apx-admin-nav-wrap{flex-direction:row!important;overflow-x:auto!important;scrollbar-width:thin;padding-bottom:4px}#root .apx-app.is-admin .apx-admin-nav{flex:0 0 auto;width:auto!important;padding:9px 10px!important;font-size:12px!important}#root .apx-app.is-admin .apx-admin-side-actions{display:flex;position:absolute;top:7px;right:7px;border:0;padding:0;margin:0}#root .apx-app.is-admin .apx-admin-side-actions button{font-size:10px!important;padding:6px!important;gap:3px}#root .apx-app.is-admin .apx-admin-main{padding:13px!important;width:100%;box-sizing:border-box}#root .apx-app.is-admin .apx-analytics-grid{grid-template-columns:minmax(0,1fr)!important;gap:10px}#root .apx-app.is-admin .apx-admin-top-actions .apx-admin-user{display:none}#root .apx-app.is-admin .apx-admin-heading h1{font-size:23px!important}#root .apx-app.is-admin .apx-quick-modules{grid-template-columns:repeat(3,minmax(0,1fr))}#root .apx-app.is-admin .apx-ring-wrap{justify-content:center}#root .apx-app.is-admin .apx-admin-panel{padding:13px!important}#root .apx-app.is-admin .apx-chart-legend{font-size:10px}#root .apx-app.is-admin .apx-admin-drawer{z-index:10000}}
@media(max-width:360px){#root .apx-app.is-admin .apx-admin-side-actions button span:first-child{display:none}#root .apx-app.is-admin .apx-admin-side-actions button{padding:5px!important}}



/* New Year stays independently visible alongside the Sankranti season. */
#root .apx-app .apx-newyear-strip{display:flex;justify-content:center;align-items:center;gap:clamp(16px,4vw,56px);padding:13px 24px;background:radial-gradient(ellipse at 15% 20%,#23446a 0%,transparent 60%),linear-gradient(110deg,#101c36,#152747 65%,#102039)!important;border-bottom:1px solid #c99d53;color:#fff3c9!important;text-align:center}
#root .apx-app .apx-newyear-greeting{display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap}
#root .apx-app .apx-newyear-star{color:#f8c96c!important;-webkit-text-fill-color:#f8c96c!important;font-size:26px}
#root .apx-app .apx-newyear-strip h2{font-size:clamp(19px,2.35vw,27px)!important;line-height:1.15;color:#ffe6a3!important;-webkit-text-fill-color:#ffe6a3!important;letter-spacing:-.02em;margin:0;font-weight:800}
#root .apx-app .apx-newyear-strip p{margin:0;font-size:12px;color:#e6edf8!important;-webkit-text-fill-color:#e6edf8!important}
#root .apx-app .apx-newyear-timer{display:flex;align-items:center;gap:6px}
#root .apx-app .apx-newyear-timer>span{display:flex;flex-direction:column;justify-content:center;align-items:center;min-width:47px;padding:5px 7px;border:1px solid #d1a9556b;border-radius:6px;background:#ffffff0e!important}
#root .apx-app .apx-newyear-timer b{font-size:18px;line-height:1.12;color:#ffe6a3!important;-webkit-text-fill-color:#ffe6a3!important;font-variant-numeric:tabular-nums}
#root .apx-app .apx-newyear-timer small{font-size:8px;line-height:1.3;color:#edf2ff!important;-webkit-text-fill-color:#edf2ff!important;text-transform:uppercase;letter-spacing:.07em;margin-top:2px}
@media(max-width:700px){#root .apx-app .apx-newyear-strip{flex-wrap:wrap;gap:9px;padding:13px 12px}#root .apx-app .apx-newyear-greeting{column-gap:7px;row-gap:4px}#root .apx-app .apx-newyear-greeting p{flex-basis:100%;font-size:11px}#root .apx-app .apx-newyear-star{font-size:20px}#root .apx-app .apx-newyear-timer>span{min-width:47px;padding:4px 6px}}
/* Makara Sankranti: seasonal, self-contained and accessible in both device themes. */
#root .apx-app .apx-sankranti{
  --sk-ink:#602b12;--sk-wish:#704025;--sk-gold:#e7a229;--sk-seal:#8b3c14;
  position:relative;isolation:isolate;overflow:hidden;display:grid;place-items:center;
  padding:41px clamp(82px,17vw,260px) 33px;min-height:212px;text-align:center;
  background:radial-gradient(ellipse at 50% 5%,#fff9e7 0%,transparent 65%),linear-gradient(112deg,#ffdfa5 0%,#fff3d6 35%,#fff4dd 65%,#fbc77f 100%)!important;
  border-bottom:3px solid #dd9432;color:var(--sk-ink)!important;
}
#root .apx-app .apx-sankranti-content{position:relative;z-index:3;width:100%;max-width:790px;margin:auto}
#root .apx-app .apx-sankranti-days{color:var(--sk-seal)!important;-webkit-text-fill-color:var(--sk-seal)!important;font-size:clamp(10px,1.35vw,14px);font-weight:750;letter-spacing:.13em;text-transform:uppercase;margin:0 0 9px;line-height:1.5}
#root .apx-app .apx-sankranti h2{color:var(--sk-ink)!important;-webkit-text-fill-color:var(--sk-ink)!important;font-family:Georgia,'Times New Roman',serif;font-size:clamp(29px,4.3vw,55px)!important;font-weight:700;letter-spacing:-.035em;line-height:1.08;margin:0 0 11px}
#root .apx-app .apx-sankranti-wish{color:var(--sk-wish)!important;-webkit-text-fill-color:var(--sk-wish)!important;max-width:570px;margin:0 auto;font-size:clamp(13px,1.5vw,17px);line-height:1.6}
#root .apx-app .apx-sankranti-signoff{color:var(--sk-seal)!important;-webkit-text-fill-color:var(--sk-seal)!important;margin-top:12px;font-size:11px;letter-spacing:.02em}
#root .apx-app .apx-sankranti-signoff strong{color:var(--sk-seal)!important;-webkit-text-fill-color:var(--sk-seal)!important;letter-spacing:.08em;font-weight:800}
#root .apx-app .apx-sankranti-garland{position:absolute;inset:0 0 auto;height:24px;pointer-events:none;z-index:2;background:radial-gradient(circle at 10px 1px,#1a754c 0 4px,transparent 5px) 0 0/20px 12px repeat-x,radial-gradient(circle at 10px 8px,#ee8b13 0 5px,#ffbb39 6px 8px,transparent 9px) 0 2px/20px 21px repeat-x;filter:drop-shadow(0 2px 2px #7a40002c)}
#root .apx-app .apx-sankranti-art{position:absolute;z-index:1;top:20px;bottom:0;width:min(24%,300px);pointer-events:none}
#root .apx-app .apx-sankranti-left{left:0}
#root .apx-app .apx-sankranti-right{right:0}
#root .apx-app .apx-sankranti-kite{position:absolute;width:var(--kite-size);height:var(--kite-size);transform:rotate(var(--kite-angle));transform-origin:50% 50%;filter:drop-shadow(2px 5px 4px #703f2229)}
#root .apx-app .apx-sankranti-kite>span{display:block;position:absolute;inset:0;background:conic-gradient(from 90deg,var(--kite-a) 0 25%,var(--kite-b) 0 50%,var(--kite-a) 0 75%,var(--kite-b) 0);clip-path:polygon(50% 0,100% 43%,50% 100%,0 43%);box-shadow:inset 0 0 0 1px #fff5}
#root .apx-app .apx-sankranti-kite>span:before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent calc(50% - .7px),#fff9 50%,transparent calc(50% + .7px)),linear-gradient(180deg,transparent 42%,#fff7 43%,transparent 44%)}
#root .apx-app .apx-sankranti-kite:after{content:"";position:absolute;width:35%;height:80%;top:95%;left:49%;border-left:1.5px solid #975929;transform:rotate(15deg);border-radius:50%;opacity:.6}
#root .apx-app .kite-one{--kite-size:clamp(47px,8vw,102px);--kite-angle:-17deg;--kite-a:#cc3b3c;--kite-b:#f5aa24;top:12%;left:22%}
#root .apx-app .kite-two{--kite-size:clamp(27px,4.8vw,65px);--kite-angle:15deg;--kite-a:#147e70;--kite-b:#47b3a1;top:2%;left:65%}
#root .apx-app .kite-three{--kite-size:clamp(48px,8vw,108px);--kite-angle:19deg;--kite-a:#265c98;--kite-b:#f6bd3d;top:8%;right:23%}
#root .apx-app .kite-four{--kite-size:clamp(28px,4.8vw,60px);--kite-angle:-12deg;--kite-a:#d84b72;--kite-b:#f6a666;top:37%;right:67%}
#root .apx-app .apx-sankranti-sun{position:absolute;bottom:-25%;left:-14%;width:85%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 50% 45%,#ffe3a1 0 32%,#f7b74b 33% 34%,#f9d181 35% 48%,#eaaa40 49% 50%,transparent 51%);opacity:.7;transform:rotate(-9deg)}
#root .apx-app .apx-sankranti-rangoli{position:absolute;right:-10%;bottom:-34%;width:80%;aspect-ratio:1;border:2px solid #faefc0;border-radius:50%;background:repeating-conic-gradient(from 15deg,#cf4a50 0 15deg,#f2bc3d 15deg 30deg,#1a8b75 30deg 45deg,#f9e2ad 45deg 60deg);box-shadow:0 0 0 5px #d98c38,0 0 0 9px #fff0c7;opacity:.93;transform:rotate(7deg)}
#root .apx-app .apx-sankranti-rangoli:before{content:"";position:absolute;inset:13%;border:3px dotted #fff5dd;border-radius:50%;background:repeating-conic-gradient(from 30deg,#fbd36d 0 20deg,#cd4e46 20deg 40deg,#174f5c 40deg 60deg);box-shadow:0 0 0 3px #ec9840}
#root .apx-app .apx-sankranti-rangoli i{position:absolute;inset:38%;border:3px solid #f2be44;border-radius:50%;background:#fff2c5;box-shadow:0 0 0 4px #ce4a47}
#root .apx-app[data-theme="dark"] .apx-sankranti{--sk-ink:#ffebbf;--sk-wish:#f5d9b4;--sk-seal:#ffd084;background:radial-gradient(ellipse at 50% 10%,#56351c 0%,transparent 65%),linear-gradient(115deg,#2d211a,#3e2a20 45%,#382218 70%,#694020)!important;border-bottom-color:#c18a3f}
#root .apx-app[data-theme="dark"] .apx-sankranti-sun{opacity:.52}
#root .apx-app[data-festival="sankranti"]:not(.is-admin) .apx-clean-nav{border-bottom-color:#d9a84f!important}
#root .apx-app[data-festival="sankranti"]:not(.is-admin) footer.apx-footer{border-top:3px solid #dca34e!important}
#root .apx-app[data-festival="sankranti"][data-theme="light"]:not(.is-admin) .apx-home-hero-expanded{background:linear-gradient(120deg,#fffaf1 0%,#fffcf7 62%,#f2f5f1 100%)!important;border-top:1px solid #e7cfab!important}
@media(max-width:680px){
  #root .apx-app .apx-sankranti{min-height:0;padding:35px 28px 25px}
  #root .apx-app .apx-sankranti-content{max-width:440px}
  #root .apx-app .apx-sankranti-art{width:19%;opacity:.7;top:24px}
  #root .apx-app .apx-sankranti-left{left:-12px}
  #root .apx-app .apx-sankranti-right{right:-12px}
  #root .apx-app .apx-sankranti-kite{--kite-size:26px}
  #root .apx-app .kite-two,#root .apx-app .kite-four{display:none}
  #root .apx-app .apx-sankranti-rangoli{width:90%;bottom:-8%}
  #root .apx-app .apx-sankranti-sun{width:95%;bottom:-8%}
  #root .apx-app .apx-sankranti h2{font-size:clamp(27px,7vw,38px)!important;max-width:365px;margin-inline:auto}
  #root .apx-app .apx-sankranti-wish{max-width:310px}
  #root .apx-app .apx-sankranti-days{font-size:10px;letter-spacing:.06em}
  #root .apx-app .apx-sankranti-signoff{max-width:250px;margin-inline:auto;line-height:1.5}
}
@media(prefers-reduced-motion:reduce){#root .apx-app .apx-sankranti *{animation:none!important;transition:none!important}}


/* Royal Festive Night — one premium seasonal banner in both device themes. */
#root .apx-app .apx-royal-festival{
  position:relative;isolation:isolate;overflow:hidden;display:grid;place-items:center;
  min-height:305px;text-align:center;padding:27px 15% 29px;color:#f8edcf!important;
  background:radial-gradient(ellipse at 80% 27%,#1c544b 0%,transparent 59%),radial-gradient(ellipse at 7% 0%,#344961 0%,transparent 63%),linear-gradient(124deg,#0b192c,#123330 85%)!important;
  border-bottom:3px solid #d9ae60;
}
#root .apx-app .apx-royal-copy{position:relative;z-index:3;width:100%;max-width:790px;margin:auto}
#root .apx-app .apx-royal-brand{color:#e6d19c!important;-webkit-text-fill-color:#e6d19c!important;font-size:clamp(10px,1.2vw,13px);font-weight:800;letter-spacing:.18em;margin:0 0 3px;line-height:1.45}
#root .apx-app .apx-royal-year{font-family:Georgia,'Times New Roman',serif;font-size:clamp(64px,8vw,108px);font-weight:800;letter-spacing:-.065em;line-height:.99;color:#ffe1a0!important;-webkit-text-fill-color:#ffe1a0!important;text-shadow:0 2px 18px #eeb54a38;margin:4px auto 7px}
#root .apx-app .apx-royal-newyear{font-size:clamp(23px,3vw,34px)!important;font-weight:700;line-height:1.15;color:#fff7e3!important;-webkit-text-fill-color:#fff7e3!important;margin:0}
#root .apx-app .apx-royal-rule{height:1px;width:min(80%,520px);background:linear-gradient(90deg,transparent,#e5bc70,transparent);margin:12px auto 11px}
#root .apx-app .apx-royal-sankranti{font-family:Georgia,'Times New Roman',serif;font-size:clamp(28px,4vw,47px)!important;line-height:1.12;color:#ffda83!important;-webkit-text-fill-color:#ffda83!important;font-weight:700;letter-spacing:-.035em;margin:0 0 8px}
#root .apx-app .apx-royal-wish{font-size:clamp(13px,1.5vw,16px);line-height:1.5;margin:0 auto;color:#e6dec8!important;-webkit-text-fill-color:#e6dec8!important}
#root .apx-app .apx-royal-timer{display:flex;justify-content:center;align-items:center;gap:8px;margin:16px auto 0}
#root .apx-app .apx-royal-timer>span{min-width:62px;padding:6px 9px;display:flex;flex-direction:column;align-items:center;justify-content:center;border:1px solid #e8c37d88;border-radius:7px;background:#ffffff0c!important}
#root .apx-app .apx-royal-timer b{color:#ffdf95!important;-webkit-text-fill-color:#ffdf95!important;font-size:24px;font-weight:750;line-height:1.1;font-variant-numeric:tabular-nums}
#root .apx-app .apx-royal-timer small{color:#fff1d6!important;-webkit-text-fill-color:#fff1d6!important;font-size:9px;letter-spacing:.09em;text-transform:uppercase;line-height:1.2;margin-top:4px}
#root .apx-app .apx-royal-art{position:absolute;inset:0;z-index:1;pointer-events:none}
#root .apx-app .apx-royal-spark{position:absolute;line-height:1;color:#ffe4a0!important;-webkit-text-fill-color:#ffe4a0!important;opacity:.87;font-size:clamp(18px,2.5vw,36px)}
#root .apx-app .royale-star-one{top:12%;left:9%}
#root .apx-app .royale-star-two{bottom:14%;right:11%;font-size:22px;opacity:.65}
#root .apx-app .royale-star-three{bottom:9%;left:17%;font-size:15px;opacity:.72}
#root .apx-app .apx-royal-kite{position:absolute;width:clamp(54px,10vw,130px);aspect-ratio:1;filter:drop-shadow(4px 7px 6px #030f1760)}
#root .apx-app .apx-royal-kite i{position:absolute;inset:0;display:block;clip-path:polygon(50% 0,100% 43%,50% 100%,0 43%);background:conic-gradient(from 90deg,var(--royal-kite-a) 0 25%,var(--royal-kite-b) 0 50%,var(--royal-kite-a) 0 75%,var(--royal-kite-b) 0)}
#root .apx-app .apx-royal-kite i:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent calc(50% - .7px),#ffefc488 50%,transparent calc(50% + .7px)),linear-gradient(180deg,transparent 42%,#ffefc455 43%,transparent 44%)}
#root .apx-app .apx-royal-kite:after{content:"";position:absolute;width:36%;height:86%;top:95%;left:49%;border-left:1.5px solid #dcc486;transform:rotate(18deg);border-radius:50%;opacity:.45}
#root .apx-app .royal-kite-left{--royal-kite-a:#b69b5e;--royal-kite-b:#e6c77a;left:9%;top:34%;transform:rotate(-17deg);opacity:.72}
#root .apx-app .royal-kite-right{--royal-kite-a:#2a8174;--royal-kite-b:#d1ab57;right:10%;top:12%;transform:rotate(17deg);opacity:.82}
#root .apx-app .apx-royal-rangoli{position:absolute;right:-2%;bottom:-38%;width:clamp(150px,24vw,330px);aspect-ratio:1;border-radius:50%;border:3px solid #d9b961;background:radial-gradient(circle,#e5bd71 0 10%,transparent 11%),repeating-conic-gradient(from 15deg,#c8b16c 0 15deg,#285a51 15deg 30deg,#9b7c35 30deg 45deg,#388a79 45deg 60deg);box-shadow:0 0 0 5px #ad9653;opacity:.5}
#root .apx-app .apx-royal-rangoli:before{content:"";position:absolute;inset:13%;border:3px dotted #f2d698;border-radius:50%}
#root .apx-app .apx-royal-rangoli i{position:absolute;inset:37%;border:3px solid #cfb06a;border-radius:50%;background:#dcb772}
#root .apx-app .apx-royal-harvest-only{min-height:220px;padding-block:38px}
#root .apx-app .apx-royal-harvest-only .apx-royal-sankranti{margin-top:12px}
#root .apx-app .apx-royal-harvest-only .apx-royal-rangoli{bottom:-61%}
#root .apx-app[data-festival="sankranti"]:not(.is-admin) .apx-clean-nav{border-bottom-color:#cda359!important}
#root .apx-app[data-festival="sankranti"]:not(.is-admin) footer.apx-footer{border-top-color:#cda359!important}
@media(max-width:700px){
  #root .apx-app .apx-royal-festival{min-height:0;padding:23px 16px 25px}
  #root .apx-app .apx-royal-copy{max-width:440px}
  #root .apx-app .apx-royal-year{font-size:clamp(58px,16vw,80px)}
  #root .apx-app .apx-royal-newyear{font-size:24px!important}
  #root .apx-app .apx-royal-sankranti{font-size:clamp(26px,6.8vw,35px)!important;max-width:360px;margin-inline:auto}
  #root .apx-app .apx-royal-brand{font-size:10px;letter-spacing:.12em}
  #root .apx-app .apx-royal-kite{width:45px}
  #root .apx-app .royal-kite-left{left:2%;top:32%;opacity:.48}
  #root .apx-app .royal-kite-right{right:2%;top:12%;opacity:.52}
  #root .apx-app .apx-royal-rangoli{right:-32px;bottom:-66px;width:145px;opacity:.31}
  #root .apx-app .royale-star-one{left:5%;top:9%;font-size:18px}
  #root .apx-app .royale-star-two{right:8%;bottom:15%;font-size:16px}
  #root .apx-app .royale-star-three{display:none}
  #root .apx-app .apx-royal-timer{gap:6px;margin-top:13px}
  #root .apx-app .apx-royal-timer>span{min-width:50px;padding:5px 6px}
  #root .apx-app .apx-royal-timer b{font-size:21px}
  #root .apx-app .apx-royal-timer small{font-size:8px}
  #root .apx-app .apx-royal-harvest-only{padding-block:30px}
}

/* Preserve the APX monogram on mobile: the old broad hero-art span rule
   gave its caption an extra circle, distorting the whole brand mark. */
#root .apx-app .apx-hero-apx-mark{width:clamp(156px,55%,268px)!important;aspect-ratio:1!important;min-height:0!important;height:auto!important;box-sizing:border-box!important;flex-shrink:0;padding:clamp(14px,3vw,24px)!important;overflow:hidden}
#root .apx-app .apx-hero-apx-mark strong{font-size:clamp(74px,23vw,138px)!important;line-height:.88!important}
#root .apx-app .apx-hero-apx-mark span{display:block!important;width:auto!important;height:auto!important;max-width:100%;border:0!important;border-top:1px solid #7892ac66!important;border-radius:0!important;box-shadow:none!important;padding-top:10px!important;margin-top:12px!important;font-size:clamp(8px,2.3vw,12px)!important;letter-spacing:.09em!important;line-height:1.25!important;white-space:normal!important;text-align:center!important}
`}</style>
      <div className={'apx-app'+(page==='admin'&&role==='admin'?' is-admin':'')} data-theme={themeMode} data-festival={festivalTheme.key}>

      {!(page==='admin'&&role==='admin')&&Header()}
      {publicSeasonalPage && festivalTheme.key === 'sankranti' && (
        <section className={'apx-royal-festival'+(showNewYearStrip?'':' apx-royal-harvest-only')} aria-label={showNewYearStrip?'New Year and Makara Sankranti celebration':'Makara Sankranti celebration'}>
          <div className="apx-royal-art" aria-hidden="true">
            <span className="apx-royal-spark royale-star-one">✦</span><span className="apx-royal-spark royale-star-two">✧</span><span className="apx-royal-spark royale-star-three">✦</span>
            <div className="apx-royal-kite royal-kite-left"><i></i></div><div className="apx-royal-kite royal-kite-right"><i></i></div>
            <div className="apx-royal-rangoli"><i></i></div>
          </div>
          <div className="apx-royal-copy">
            <p className="apx-royal-brand">APX WORKS &amp; APX JOBS</p>
            {showNewYearStrip && <>
              <div className="apx-royal-year">2027</div>
              <h2 className="apx-royal-newyear">Happy New Year</h2>
              <div className="apx-royal-rule" aria-hidden="true"></div>
            </>}
            <h2 className="apx-royal-sankranti">{showNewYearStrip?'Happy Makara Sankranti':festivalTheme.title}</h2>
            <p className="apx-royal-wish">New beginnings. A season of prosperity.</p>
            {showNewYearStrip && countdownNow < newYearMoment && <div className="apx-royal-timer" aria-label="Countdown to 2027">
              {getNewYearCountdown(countdownNow).map(item=><span key={item.label}><b>{String(item.value).padStart(2,'0')}</b><small>{item.label}</small></span>)}
            </div>}
          </div>
        </section>
      )}
      {publicSeasonalPage && !showNewYearStrip && festivalTheme.key === 'new-year' && (
        <section className="apx-festive-banner" aria-label="New Year 2027 celebration">
          <div className="apx-festive-inner">
            <div className="apx-festive-icons" aria-hidden="true">🎆 ✨ 🎇</div>
            <h2>Welcome 2027 – New Beginnings.</h2>
            <p>New Beginnings • New Opportunities • New Goals</p>
            <div className="apx-festive-countdown" aria-label="New Year countdown">
              {getNewYearCountdown(countdownNow).map(item => <span key={item.label}><b>{String(item.value).padStart(2, '0')}</b>{item.label}</span>)}
            </div>
          </div>
        </section>
      )}

      {siteSearchTerm && (
        <section className="apx-main apx-search-results" aria-live="polite">
          <h2>Search Results</h2>
          <p className="apx-muted">Results for “{siteSearch}” across courses, college programs, jobs and business services.</p>
          {siteSearchResults.length ? (
            <div className="apx-grid">
              {siteSearchResults.map((item, index) => (
                <div className="apx-card" key={`${item.kind}-${item.name}-${index}`}>
                  <span className="apx-pill">{item.kind}</span>
                  <h3>{item.name}</h3>
                  <p className="apx-muted">{item.summary || item.description || ''}</p>
                  {item.fee != null && <div className="apx-price">₹{Number(item.fee).toLocaleString('en-IN')}</div>}
                  <button className="apx-btn" onClick={() => { setPage(item.target); setSiteSearch('') }}>View Details</button>
                </div>
              ))}
            </div>
          ) : <div className="apx-card apx-empty">No matching results. Try another keyword.</div>}
        </section>
      )}

      <main className="apx-main" style={{ scrollMarginTop: page==='admin'?0:112 }}>
        {page === 'home' && <>
          <style>{`
.apx-home-hero-expanded{display:grid!important;grid-template-columns:minmax(0,1.05fr) minmax(300px,.95fr);align-items:center;gap:28px;text-align:left!important;padding:clamp(30px,5vw,64px)!important}
.apx-home-hero-expanded .apx-netlify-hero-inner{max-width:none!important}.apx-home-hero-expanded h1{font-size:clamp(38px,5.3vw,66px)!important;line-height:1.04!important}
.apx-home-hero-expanded .apx-netlify-hero-inner>p:not(.apx-netlify-eyebrow){max-width:620px!important;font-size:16px!important;line-height:1.8}
.apx-home-hero-photo{position:relative!important;min-height:390px!important;border-radius:24px!important;overflow:hidden!important;background:#eef3f9!important;display:grid!important;place-items:center!important}
.apx-home-hero-photo:before{content:"";position:absolute;inset:0;background:rgba(245,249,255,.58);z-index:1;pointer-events:none}.apx-home-hero-photo:after{display:none!important}.apx-home-hero-photo img{position:absolute;inset:0;width:100%;height:100%;min-height:390px;object-fit:cover;display:block;filter:brightness(1.28) saturate(.72);opacity:.55}
.apx-hero-apx-mark{position:relative;isolation:isolate;z-index:2;width:clamp(210px,56%,276px);aspect-ratio:1;border:1.5px solid rgba(255,255,255,.98);outline:1px solid rgba(25,58,94,.28);outline-offset:4px;border-radius:50%;background:linear-gradient(145deg,rgba(255,255,255,.94),rgba(239,246,255,.82));box-shadow:0 22px 58px rgba(16,42,72,.22),0 5px 16px rgba(16,42,72,.10),inset 0 1px 0 rgba(255,255,255,.98),inset 0 -10px 28px rgba(44,91,145,.07);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;color:#16385e;backdrop-filter:blur(12px)}.apx-hero-apx-mark:before{content:'';position:absolute;inset:10px;border:1px solid rgba(35,77,120,.18);border-radius:50%;pointer-events:none;z-index:-1}.apx-hero-apx-mark:after{content:'';position:absolute;inset:17px;border:1px solid rgba(255,255,255,.78);border-radius:50%;pointer-events:none;z-index:-1}
.apx-hero-apx-mark strong{font-size:clamp(104px,22vw,142px);font-weight:800;line-height:.82;letter-spacing:-.105em;color:#173f70;text-shadow:0 5px 18px rgba(23,63,112,.14);padding-right:.105em}.apx-hero-apx-mark span{margin-top:18px;padding-top:12px;border-top:1px solid rgba(39,76,115,.22);font-size:clamp(9px,1.8vw,12px);font-weight:800;letter-spacing:.15em;color:#274c73;white-space:nowrap}
.apx-home-photo-label{position:absolute;left:18px;right:18px;bottom:18px;padding:16px 18px;border-radius:15px;background:rgba(12,28,48,.82);color:white;display:flex;flex-direction:column;gap:5px}
.apx-home-photo-label b{font-size:18px}.apx-home-photo-label span{font-size:12px;color:#e0eaf5}
.apx-home-hero-points{display:flex;gap:8px;flex-wrap:wrap;margin-top:22px}.apx-home-hero-points span{font-size:11px;font-weight:700;padding:9px 12px;border:1px solid #cbd9e9;border-radius:30px;background:#ffffffb8;color:#24466b}
.apx-home-recruitment-layout{display:grid;grid-template-columns:minmax(280px,.8fr) minmax(0,1.2fr);gap:24px;align-items:stretch}
.apx-home-recruitment-photo{position:relative;min-height:100%;border-radius:20px;overflow:hidden;background:#dce6f3}.apx-home-recruitment-photo img{width:100%;height:100%;min-height:520px;object-fit:cover;display:block}
.apx-home-recruitment-photo>div{position:absolute;left:15px;right:15px;bottom:15px;padding:15px;border-radius:14px;background:#102a43e8;color:white;display:flex;flex-direction:column;gap:5px}.apx-home-recruitment-photo span{font-size:12px;color:#d7e6f5}
.apx-home-recruitment-list{display:grid;grid-template-columns:1fr 1fr;gap:12px}.apx-home-recruitment-list article{display:flex;gap:12px;padding:16px;border:1px solid #e2e8f0;border-radius:15px;background:#fff;align-items:flex-start}
.apx-home-recruitment-list article>span{display:grid;place-items:center;flex:0 0 34px;height:34px;border-radius:10px;background:#eaf2ff;color:#1759a6;font-size:12px;font-weight:800}
.apx-home-recruitment-list h3{font-size:15px;margin:2px 0 7px}.apx-home-recruitment-list p{font-size:12px;line-height:1.65;color:#65758b;margin:0}
@media(max-width:820px){.apx-home-hero-expanded{grid-template-columns:1fr!important;text-align:left!important}.apx-home-hero-photo,.apx-home-hero-photo img{min-height:270px!important}.apx-home-recruitment-layout{grid-template-columns:1fr}.apx-home-recruitment-photo img{min-height:300px}}
@media(max-width:560px){.apx-home-recruitment-list{grid-template-columns:1fr}.apx-home-hero-expanded{padding:28px 20px!important}.apx-home-hero-expanded h1{font-size:38px!important}}
`}</style>
          <section className="apx-netlify-hero" id="home">
            <div className="apx-netlify-hero-inner">
              <p className="apx-netlify-eyebrow">TALENT · TECHNOLOGY · TRAINING</p>
              <h1>Connecting talent.<br/><span>Enabling technology.</span></h1>
              <p>APX WORKS helps businesses connect with talent and technology while supporting learners through practical, career-focused IT training.</p>
              <div className="apx-netlify-actions">
                <button className="apx-netlify-primary" onClick={() => setPage('services')}>Explore Services</button>
                <button className="apx-netlify-secondary" onClick={() => setPage('enquiry')}>Talk to APX</button>
              </div>
              <div className="apx-netlify-hero-note">Hyderabad, Telangana · Serving enquiries online</div>
            </div>
            <div className="apx-netlify-hero-art" aria-hidden="true"><span>APX</span><i></i><b></b></div>
          </section>

          <section className="apx-netlify-section" id="services">
            <div className="apx-netlify-heading"><p className="apx-netlify-eyebrow">WHAT WE DO</p><h2>Services by APX WORKS</h2><p>Connecting people, skills and technology through practical business services.</p></div>
            <div className="apx-netlify-grid apx-netlify-three">
              <article className="apx-netlify-card"><img src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1400&q=85" alt="Candidates meeting a recruitment team at an office reception" loading="lazy" style={{width:'100%',height:180,objectFit:'cover',borderRadius:14,marginBottom:16}}/><span className="apx-netlify-index">01</span><h3>Recruitment &amp; Staffing</h3><p>Candidate sourcing and recruitment support for organisations seeking suitable talent.</p><button onClick={() => setPage('company-empanelment')}>Discuss Hiring <span>→</span></button></article>
              <article className="apx-netlify-card"><img src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1400&q=85" alt="Modern professional office workspace" loading="lazy" style={{width:'100%',height:180,objectFit:'cover',borderRadius:14,marginBottom:16}}/><span className="apx-netlify-index">02</span><h3>IT &amp; Business Solutions</h3><p>Technology and computer-related support to help businesses plan, manage and improve digital operations.</p><button onClick={() => setPage('enquiry')}>Discuss a Project <span>→</span></button></article>
              <article className="apx-netlify-card"><img src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1400&q=85" alt="Students attending practical computer training" loading="lazy" style={{width:'100%',height:180,objectFit:'cover',borderRadius:14,marginBottom:16}}/><span className="apx-netlify-index">03</span><h3>IT Training</h3><p>Practical, skills-focused learning for beginners and aspiring professionals.</p><button onClick={() => setPage('training')}>Explore Training <span>→</span></button></article>
            </div>
          </section>

          <WebyNestPartner />

          <section className="apx-home-recruitment apx-netlify-section" id="recruitment-support"><div className="apx-netlify-heading"><p className="apx-netlify-eyebrow">RECRUITMENT &amp; STAFFING</p><h2>Connecting the right people with the right opportunities.</h2><p>Support for employers, freshers and experienced candidates through structured recruitment coordination.</p></div><div className="apx-home-recruitment-layout"><div className="apx-home-recruitment-photo"><img src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1400&q=85" alt="Recruitment team welcoming candidates at an interview reception" loading="lazy"/><div><b>Candidate-first support</b><span>Clear communication through each recruitment stage</span></div></div><div className="apx-home-recruitment-list"><article><span>01</span><div><h3>Fresher &amp; Experienced Hiring</h3><p>Candidate sourcing and opportunity coordination across suitable experience levels.</p></div></article><article><span>02</span><div><h3>IT &amp; Non-IT Opportunities</h3><p>Support across technical, HR, voice, non-voice and customer support roles.</p></div></article><article><span>03</span><div><h3>Resume Screening &amp; Shortlisting</h3><p>Profile review and coordination against employer requirements.</p></div></article><article><span>04</span><div><h3>Interview Scheduling &amp; Follow-up</h3><p>Interview communication, scheduling and candidate follow-up.</p></div></article><article><span>05</span><div><h3>Employer &amp; HR Connections</h3><p>Company empanelment and hiring requirement coordination.</p></div></article><article><span>06</span><div><h3>College &amp; Campus Hiring Support</h3><p>Career-readiness, student engagement and campus recruitment coordination.</p></div></article></div></div><p className="apx-netlify-muted">Placement assistance and recruitment coordination do not guarantee an interview, selection or employment. Final hiring decisions rest with the employer.</p><button className="apx-netlify-primary" onClick={() => setPage('company-empanelment')}>Partner with APX <span>→</span></button></section><section className="apx-netlify-about" id="about">
            <div><p className="apx-netlify-eyebrow">ABOUT APX WORKS</p><h2>A practical partner for people, skills and business technology.</h2><img src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1400&q=85" alt="Modern collaborative business office" loading="lazy" style={{width:'100%',maxWidth:460,height:210,objectFit:'cover',borderRadius:14,marginTop:18}}/></div>
            <div><p>APX WORKS is a Hyderabad-based services business supporting employers, job seekers, students and growing teams through recruitment support, IT services and practical training.</p><ul><li>Business-focused support</li><li>Practical learning</li><li>Talent connections</li><li>Technology services</li></ul></div>
          </section>

          <section className="apx-netlify-section apx-global-mnc" id="global-presence" style={{marginTop:64}}>
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,340px),1fr))',borderRadius:26,overflow:'hidden',background:'#f3f6fb',border:'1px solid #dce4ef',boxShadow:'0 18px 45px rgba(15,35,65,.08)'}}>
              <div style={{padding:'clamp(28px,5vw,64px)',background:'#f3f6fb',color:'#14233b',display:'flex',flexDirection:'column',justifyContent:'center'}}>
                <p style={{fontSize:12,fontWeight:800,letterSpacing:3,color:'#315d99',margin:'0 0 18px'}}>APX WORK’S · GLOBAL BUSINESS NETWORK</p>
                <h2 style={{fontSize:'clamp(34px,5vw,58px)',lineHeight:1.06,letterSpacing:-1.8,margin:'0 0 18px',color:'#14233b'}}>One vision.<br/>Connected across borders.</h2>
                <p style={{fontSize:16,lineHeight:1.8,color:'#46566d',maxWidth:560,margin:0}}>A virtual-first business model connecting India-based operations with UK business relationships, international talent and employer opportunities.</p>
                <div style={{display:'flex',flexWrap:'wrap',gap:10,marginTop:26}}>
                  <span style={{border:'1px solid #cbd7e7',background:'#fff',color:'#19385f',padding:'10px 15px',borderRadius:30,fontSize:13,fontWeight:700}}>INDIA 🇮🇳 · OPERATIONS</span>
                  <span style={{border:'1px solid #cbd7e7',background:'#fff',color:'#19385f',padding:'10px 15px',borderRadius:30,fontSize:13,fontWeight:700}}>UNITED KINGDOM 🇬🇧 · VIRTUAL PRESENCE</span>
                </div>
              </div>
              <div style={{position:'relative',minHeight:320,background:'#dce5f0'}}>
                <img src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=85" alt="Modern commercial skyline representing international business connections" loading="lazy" style={{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover',display:'block'}}/>
                <div aria-hidden="true" style={{position:'absolute',inset:0,background:'linear-gradient(180deg,rgba(10,27,52,0) 45%,rgba(10,27,52,.72) 100%)'}}/>
                <div aria-hidden="true" style={{position:'absolute',left:24,bottom:22,color:'#fff',fontSize:11,fontWeight:800,letterSpacing:2}}>GLOBAL CONNECTIONS · LOCAL COORDINATION</div>
              </div>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))',gap:14,marginTop:18}}>
              <article className="apx-netlify-card" style={{padding:0,overflow:'hidden',borderTop:'3px solid #2456a6'}}><img src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&amp;fit=crop&amp;w=900&amp;q=85" alt="Modern professional office interior" loading="lazy" style={{width:'100%',height:175,objectFit:'cover',display:'block'}}/><div style={{padding:20}}><span className="apx-netlify-index">01 / INDIA</span><h3>Business &amp; Delivery Operations</h3><p>Hyderabad-based administration, training, technology services and candidate coordination.</p></div></article>
              <article className="apx-netlify-card" style={{padding:0,overflow:'hidden',borderTop:'3px solid #2456a6'}}><img src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&amp;fit=crop&amp;w=900&amp;q=85" alt="Contemporary London-style commercial architecture" loading="lazy" style={{width:'100%',height:175,objectFit:'cover',display:'block'}}/><div style={{padding:20}}><span className="apx-netlify-index">02 / UNITED KINGDOM</span><h3>Virtual Business Presence</h3><p>Remote coordination, relationship building and employer connections through a UK-based contact.</p></div></article>
              <article className="apx-netlify-card" style={{padding:0,overflow:'hidden',borderTop:'3px solid #2456a6'}}><img src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&amp;fit=crop&amp;w=900&amp;q=85" alt="Business professionals collaborating in a meeting" loading="lazy" style={{width:'100%',height:175,objectFit:'cover',display:'block'}}/><div style={{padding:20}}><span className="apx-netlify-index">03 / GLOBAL NETWORK</span><h3>Talent &amp; Employer Connections</h3><p>Exploring recruitment collaboration, talent sourcing and suitable opportunities across markets.</p></div></article>
              <article className="apx-netlify-card" style={{padding:0,overflow:'hidden',borderTop:'3px solid #2456a6'}}><img src="https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&amp;fit=crop&amp;w=900&amp;q=85" alt="Bright collaborative workspace for remote teams" loading="lazy" style={{width:'100%',height:175,objectFit:'cover',display:'block'}}/><div style={{padding:20}}><span className="apx-netlify-index">04 / DIGITAL FIRST</span><h3>Cloud-Based Collaboration</h3><p>Online meetings, shared workflows and cross-border coordination without requiring a physical UK office.</p></div></article>
            </div>
            <p className="apx-netlify-muted" style={{maxWidth:900,margin:'0 auto',textAlign:'center'}}>The UK presence is currently virtual and cloud-based. APX WORK’S does not claim a UK physical office or registered UK branch. Local representation and recruitment partnerships are subject to formal arrangements, employer verification and applicable laws.</p>
          </section>
          <section className="apx-netlify-section apx-netlify-process">
            <div className="apx-netlify-heading"><p className="apx-netlify-eyebrow">A CLEAR APPROACH</p><h2>How We Work</h2></div>
            <div className="apx-netlify-grid apx-netlify-three">
              <article className="apx-netlify-step"><span>01</span><h3>Understand</h3><p>Discuss your requirement and objectives.</p></article>
              <article className="apx-netlify-step"><span>02</span><h3>Align</h3><p>Confirm the scope, timelines, responsibilities, eligibility, applicable fees and expected deliverables before work begins.</p></article>
              <article className="apx-netlify-step"><span>03</span><h3>Support</h3><p>Deliver the agreed support and keep communication clear throughout the engagement.</p></article>
            </div>
          </section>

          <section className="apx-netlify-section apx-netlify-solutions" id="solutions">
            <div className="apx-netlify-heading"><p className="apx-netlify-eyebrow">FOR GROWING TEAMS</p><h2>Technology support shaped around your business.</h2><p>Discuss your requirements with us. Services are scoped according to your needs and agreed project terms.</p></div>
            <div className="apx-netlify-grid apx-netlify-three">
              <article className="apx-netlify-card"><h3>IT &amp; Digital Solutions</h3><p>Planning, requirements understanding and practical guidance.</p></article>
              <article className="apx-netlify-card"><h3>Web &amp; Digital Solutions</h3><p>Website planning, basic web presence and digital workflow support based on project scope.</p></article>
              <article className="apx-netlify-card"><h3>Application &amp; Technical Support</h3><p>Technical assistance and coordination for suitable application and computer-related requirements.</p></article>
            </div>
          </section>

          <section className="apx-netlify-section apx-netlify-training" id="training">
            <div className="apx-netlify-heading"><p className="apx-netlify-eyebrow">LEARN WITH APX</p><h2>Build skills. Prepare for opportunity.</h2><p>Practical concepts, guided learning and career readiness.</p></div>
            <div className="apx-netlify-feature"><div><span className="apx-netlify-pill">PRACTICAL IT TRAINING</span><h3>Learn with purpose. Grow with confidence.</h3><p>Practical, career-focused learning pathways designed around learner goals and the programmes currently available.</p><p className="apx-netlify-muted">Course availability, schedules and fees are shared directly. Contact us for upcoming batches.</p><button className="apx-netlify-primary" onClick={() => setPage('training')}>Ask About Training</button></div><div className="apx-netlify-feature-art" style={{padding:0,overflow:'hidden',minHeight:260}}><img src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1400&q=85" alt="Learners practising computer skills in a training lab" loading="lazy" style={{width:'100%',height:'100%',minHeight:260,objectFit:'cover',display:'block'}}/></div></div>
          </section>

          {UKProgrammeBanner()}

          <section className="apx-netlify-section apx-netlify-training" id="final-year-projects">
            <div className="apx-netlify-heading">
              <p className="apx-netlify-eyebrow">FINAL-YEAR STUDENT SUPPORT</p>
              <h2>Final-Year Projects &amp; Project Guidance</h2>
              <p>Build your academic project with structured mentoring, practical implementation support and presentation preparation.</p>
            </div>
            <div className="apx-netlify-grid apx-netlify-three">
              <article className="apx-netlify-card"><span className="apx-netlify-index">01</span><h3>Mini Projects</h3><p>Project planning, guided implementation, testing and demonstration.</p><strong>₹3,000 – ₹5,000</strong></article>
              <article className="apx-netlify-card"><span className="apx-netlify-index">02</span><h3>Major Projects</h3><p>Structured mentoring for full-stack and other approved academic project topics.</p><strong>₹8,000 – ₹15,000</strong></article>
              <article className="apx-netlify-card"><span className="apx-netlify-index">03</span><h3>AI / ML Projects</h3><p>Guidance on datasets, model implementation, evaluation and project demonstration.</p><strong>₹10,000 – ₹20,000</strong></article>
              <article className="apx-netlify-card"><span className="apx-netlify-index">04</span><h3>Full Stack Projects</h3><p>Frontend, backend, database integration, testing and deployment guidance.</p><strong>₹8,000 – ₹18,000</strong></article>
              <article className="apx-netlify-card"><span className="apx-netlify-index">05</span><h3>Documentation &amp; Presentation</h3><p>Report structure, PPT preparation and viva practice as separate support services.</p><strong>₹500 onwards</strong></article>
              <article className="apx-netlify-card"><span className="apx-netlify-index">06</span><h3>Project Mentorship</h3><p>Topic selection, code walkthroughs, debugging and technical mentoring.</p><strong>₹2,000 – ₹4,000</strong></article>
            </div>
            <p className="apx-netlify-muted">Prices are indicative starting ranges. Final fees depend on project scope, technology and team size. Students are guided to understand, develop and present their own academic work; ready-made submissions are not provided.</p>
            <div style={{marginTop:24}}><button className="apx-netlify-primary" onClick={() => { setEnquiryForm({ full_name: '', mobile: '', email: '', program_name: 'Final-Year Project Enquiry', qualification: '' }); setPage('enquiry') }}>Enquire About Projects <span>→</span></button></div>
          </section>

          <section className="apx-netlify-section" id="hire">
            <div className="apx-netlify-hire">
              <div><p className="apx-netlify-eyebrow">FOR EMPLOYERS</p><h2>Looking to hire talent?</h2><p>Share your hiring requirements with APX WORKS. Our team can discuss suitable recruitment support.</p></div>
              <div className="apx-netlify-hire-panel"><h3>Hiring Requirement</h3><p>Tell us about the roles, skills and hiring timelines you need. Our team will review your requirement and discuss the next steps.</p><button className="apx-netlify-primary" onClick={() => setPage('company-empanelment')}>Share Hiring Requirement <span>→</span></button></div>
            </div>
          </section>

          <section className="apx-netlify-careers" id="careers">
            <div><p className="apx-netlify-eyebrow">CAREERS WITH APX</p><h2>Explore opportunities with APX WORKS.</h2><p>Explore relevant opportunities and share your profile with our recruitment team. We will contact you if a suitable opening is available.</p><p className="apx-netlify-career-tags">Freshers <span>·</span> Experienced <span>·</span> Hyderabad Roles</p><p className="apx-netlify-muted">Resume email: <a href="mailto:recruitment@apxworks.onmicrosoft.com">recruitment@apxworks.onmicrosoft.com</a></p></div>
            <div className="apx-netlify-career-panel"><h3>Candidate Registration</h3><p>Registration does not guarantee an interview, selection or employment. Please do not submit sensitive personal information.</p><button className="apx-netlify-primary" onClick={() => { setEnquiryForm({ full_name: '', mobile: '', email: '', program_name: 'Candidate Registration', qualification: '' }); setPage('enquiry') }}>Share Your Profile <span>→</span></button></div>
          </section>


          <section className="apx-netlify-section" id="walk-in">
            <div className="apx-netlify-heading"><p className="apx-netlify-eyebrow">CANDIDATE EXPERIENCE</p><h2>Walk-In &amp; Interview Support</h2><p>Get ready for employer interactions with clear guidance and recruitment coordination.</p></div>
            <div className="apx-netlify-feature">
              <div><span className="apx-netlify-pill">CAREER SUPPORT</span><h3>Prepare. Attend. Progress.</h3><p>Follow verified interview instructions, understand role requirements and prepare the documents requested by the employer. Walk-in details are shared only when an employer confirms an active drive.</p><p className="apx-netlify-muted">Interview dates, venue and eligibility depend on each employer’s official communication.</p><button className="apx-netlify-primary" onClick={() => { setEnquiryForm({ full_name: '', mobile: '', email: '', program_name: 'Walk-In / Interview Enquiry', qualification: '' }); setPage('enquiry') }}>Enquire About Opportunities</button></div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,alignItems:'stretch',minHeight:260}}><img src="https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=1400&q=85" alt="Candidates at a professional interview and recruitment reception" loading="lazy" style={{width:'100%',height:'100%',minHeight:260,objectFit:'cover',borderRadius:18}}/><img src="https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=1400&q=85" alt="Modern business office environment for employer meetings" loading="lazy" style={{width:'100%',height:'100%',minHeight:260,objectFit:'cover',borderRadius:18}}/></div>
            </div>
          </section>
          <section className="apx-netlify-pathways" id="pathways">
            <div className="apx-netlify-heading"><p className="apx-netlify-eyebrow">ONE PLATFORM, MANY PATHWAYS</p><h2>Connecting with people and businesses.</h2></div>
            <div className="apx-netlify-grid apx-netlify-three">
              <article><span>01 / EMPLOYERS</span><h3>Recruitment and staffing support.</h3><p>Connect with APX to discuss suitable talent requirements.</p></article>
              <article><span>02 / JOB SEEKERS</span><h3>Relevant opportunity updates.</h3><p>Share your profile for consideration when suitable opportunities are available.</p></article>
              <article><span>03 / STUDENTS &amp; GRADUATES</span><h3>Practical IT learning.</h3><p>Build skills through guided learning and career-readiness support.</p></article>
            </div>
          </section>

          <section className="apx-netlify-section apx-netlify-faq" id="faq">
            <div className="apx-netlify-heading"><p className="apx-netlify-eyebrow">HELP &amp; INFORMATION</p><h2>Frequently Asked Questions</h2></div>
            <details><summary>Does candidate registration guarantee a job?</summary><p>No. Registration does not guarantee an interview, selection or employment.</p></details>
            <details><summary>Are training batches always available?</summary><p>Not necessarily. Availability depends on trainer availability, learner demand and batch planning. Contact us to confirm current batches.</p></details>
            <details><summary>How can an employer share hiring requirements?</summary><p>Use the hiring requirement form or email our HR team at <a href="mailto:hr@apxworks.onmicrosoft.com">hr@apxworks.onmicrosoft.com</a>.</p></details>
            <details><summary>Can APX discuss custom technology services?</summary><p>Yes, suitable services can be discussed and scoped according to project requirements.</p></details>
            <details><summary>Does the website store form entries?</summary><p>Enquiries submitted through the APX portal are handled by the relevant APX form workflow. You choose what information to provide. Do not submit passwords, identity document numbers, bank details or sensitive personal information.</p></details>
            <details><summary>Is Udyam registration a recruitment licence or job guarantee?</summary><p>APX WORKS operates under APX, a Udyam-registered MSME (Micro Enterprise) in India. Udyam registration is not a recruitment licence, government empanelment or guarantee of any job outcome.</p></details>
          </section>

          <section className="apx-netlify-contact" id="contact">
            <div><p className="apx-netlify-eyebrow">LET'S WORK TOGETHER</p><h2>Have a hiring, technology or training requirement?</h2><p>Tell us what you need. APX WORKS is based in Hyderabad, Telangana, and supports enquiries through online and hybrid working models.</p><button className="apx-netlify-primary" onClick={() => setPage('enquiry')}>Contact APX <span>→</span></button></div>
            <div className="apx-netlify-contact-details">
              <p><span>ADMIN</span><a href="mailto:admin@apxworks.onmicrosoft.com">admin@apxworks.onmicrosoft.com</a></p>
              <p><span>HR TEAM</span><a href="mailto:hr@apxworks.onmicrosoft.com">hr@apxworks.onmicrosoft.com</a></p>
              <p><span>RECRUITMENT</span><a href="mailto:recruitment@apxworks.onmicrosoft.com">recruitment@apxworks.onmicrosoft.com</a></p>
              <p><span>PHONE</span><a href="tel:+919346310811">+91 93463 10811</a></p>
              <p><span>WHATSAPP</span><a href="https://wa.me/919346310811" target="_blank" rel="noreferrer">Chat with APX WORKS</a></p>
            </div>
          </section>

          <section className="apx-netlify-legal" id="privacy-terms">
            <div><p className="apx-netlify-eyebrow">COMPANY INFORMATION</p><h2>APX WORKS</h2><p>Services-focused proprietary enterprise · Hyderabad, Telangana, India · Registered under Udyam as APX (MSME · Micro Enterprise).</p><p className="apx-netlify-muted">Udyam registration is not a recruitment licence, government empanelment or guarantee of any job outcome.</p></div>
            <div><h3>Privacy</h3><p>APX WORKS may use information you submit to respond to enquiries and discuss relevant services or opportunities. Do not send passwords, identity document numbers, bank details or sensitive personal information.</p><p>Privacy questions: <a href="mailto:admin@apxworks.onmicrosoft.com">admin@apxworks.onmicrosoft.com</a></p></div>
            <div><h3>Terms</h3><p>Website content is general information and services, jobs and training availability may change. Candidate registration is not a job offer or guarantee of interview or selection. Any engagement is subject to separately agreed terms.</p></div>
          </section>
        </>}

        {page === 'thank-you' && (
          <section className="apx-section" style={{ maxWidth: 760, margin: '48px auto', textAlign: 'center' }}>
            <div className="apx-card" style={{ padding: '36px 24px' }}>
              <div aria-hidden="true" style={{ fontSize: 54, marginBottom: 12 }}>✓</div>
              <p className="apx-home-eyebrow">APX</p>
              <h1>Thank You!</h1>
              <p>Your enquiry has been submitted successfully. Our team will review your details and contact you soon.</p>
              <button className="apx-btn" type="button" onClick={goHome}>Back to Home</button>
            </div>
          </section>
        )}

        {page === 'uk-programmes' && UKProgrammePage()}
        {page === 'uk-admissions' && <UKAdmissions onSuccess={() => { setMessage(''); setPage('thank-you') }} onTraining={() => setPage('uk-programmes')} />}
        {page === 'training' && <section className="apx-section apx-training-page">
          <div className="apx-page-intro">
            <p className="apx-home-eyebrow">LEARN WITH APX</p>
            <h1>Training Programs</h1>
            <p>Explore professional training or compare online options for college students.</p><button className="apx-btn" onClick={() => setPage('college')}>College Programs &amp; Fees →</button>
          </div>
          {UKProgrammeBanner()}
          <h2>Professional Courses</h2>
          <p className="apx-muted">Structured programs for students, freshers and working professionals.</p>
          {CourseCards()}
          <h2 style={{ marginTop: 42 }}>College Programs</h2>

          {CollegeCards()}
        </section>}
        {page === 'courses' && <section className="apx-section apx-courses-page">
          <div className="apx-page-intro">
            <p className="apx-home-eyebrow">FIND YOUR NEXT SKILL</p>
            <h1>Explore All Courses</h1>
            <p>Choose a course to view details and send an enquiry to APX.</p>
            <button className="apx-btn" onClick={() => setPage('college')}>College Programs &amp; Fees →</button>
          </div>
          {CourseCards()}
        </section>}
        {page === 'jobs' && JobList()}

        {page === 'apx-careers' && (
          <section className="apx-section">
            <div className="apx-hero">
              <p className="apx-hero-tag">APX | INTERNAL CAREERS</p>
              <h1>Build Your Career With APX</h1>
              <p>Explore job opportunities within APX. This portal displays APX openings only; vacancies from other companies are listed separately under Find Jobs.</p>
            </div>
            {internalVacancies.length ? internalVacancies.filter(item => item.status === 'Open').map(item => <div className="apx-card" key={item.id} style={{ maxWidth: 900, margin: '20px auto' }}>
              <h2>{item.title}</h2><p className="apx-muted">{item.department || 'APX'} · {item.employment_type} · {item.location || 'Location not specified'}</p>
              {item.salary_range && <p><b>Salary / Stipend:</b> {item.salary_range}</p>}
              {item.description && <p>{item.description}</p>}{item.requirements && <p><b>Requirements:</b> {item.requirements}</p>}
              <button className="apx-btn" onClick={() => { setEnquiryForm({ full_name: '', mobile: '', email: '', program_name: `APX Career: ${item.title}`, qualification: '' }); setPage('enquiry') }}>Apply for this Role</button>
            </div>) : <div className="apx-card" style={{ maxWidth: 760, margin: '24px auto', textAlign: 'center' }}><h2>Current Openings</h2><p>There are no active APX vacancies at the moment.</p><p className="apx-muted">Please check back later for new openings.</p><button className="apx-btn" onClick={() => { setEnquiryForm({ full_name: '', mobile: '', email: '', program_name: 'APX Career Interest', qualification: '' }); setPage('enquiry') }}>Register Your Interest</button></div>}
          </section>
        )}

        {page === 'company-empanelment' && (
          <section className="apx-section">
            <div className="apx-hero"><p className="apx-hero-tag">APX | COMPANY PARTNERS</p><h1>Company Empanelment</h1><p>Register your organisation for recruitment and hiring collaboration with APX.</p></div>
            <div className="apx-card" style={{ maxWidth: 720, margin: '24px auto' }}>
              {Notice()}
              <form onSubmit={submitCompanyEmpanelment}>
                <Field label="Company Name" value={companyEmpanelmentForm.company_name} onChange={v => setCompanyEmpanelmentForm(p => ({ ...p, company_name: v }))} required />
                <Field label="Contact Person" value={companyEmpanelmentForm.contact_person} onChange={v => setCompanyEmpanelmentForm(p => ({ ...p, contact_person: v }))} required />
                <Field label="Official Email" type="email" value={companyEmpanelmentForm.official_email} onChange={v => setCompanyEmpanelmentForm(p => ({ ...p, official_email: v }))} required />
                <Field label="Mobile Number" value={companyEmpanelmentForm.mobile} onChange={v => setCompanyEmpanelmentForm(p => ({ ...p, mobile: v }))} required />
                <Field label="Company Website" value={companyEmpanelmentForm.website} onChange={v => setCompanyEmpanelmentForm(p => ({ ...p, website: v }))} />
                <Field label="Industry" value={companyEmpanelmentForm.industry} onChange={v => setCompanyEmpanelmentForm(p => ({ ...p, industry: v }))} />
                <label className="apx-label">Hiring Requirements<textarea className="apx-input" rows="4" value={companyEmpanelmentForm.hiring_needs} onChange={e => setCompanyEmpanelmentForm(p => ({ ...p, hiring_needs: e.target.value }))} /></label>
                <button className="apx-btn" type="submit">Submit Company Registration</button>
              </form>
            </div>
          </section>
        )}

        {page === 'college' && (
          <section className="apx-section">
            <h1>College Programs</h1><p>Choose a learning format or select your branch fee to send an enquiry.</p>
            {CollegeCards()}
            <div className="apx-card"><h3>For Colleges</h3><p>Contact APX to discuss campus programs, student batches and workshop scheduling.</p>
              <button className="apx-btn" onClick={() => { setEnquiryForm({ ...enquiryForm, program_name: 'College Partnership Enquiry' }); setPage('enquiry') }}>College Partnership Enquiry</button>
            </div>
          </section>
        )}

        {page === 'services' && <section className="apx-section"><h2>APX Business Services</h2>{HiringCards()}</section>}
        {page === 'enquiry' && EnquiryPage()}
        {page === 'auth' && AuthPage()}

        {page === 'profile-setup' && (
          <div className="apx-card">
            <h2>Complete Your Account Setup</h2>
            <p>Your account is created, but its profile record was not found. Please contact APX support to complete account setup.</p>
            <button className="apx-btn" onClick={logout}>Logout</button>
          </div>
        )}

        {page === 'candidate' && role === 'candidate' && CandidateDashboard()}
        {page === 'company' && role === 'company' && CompanyDashboard()}
        {page === 'recruiter' && role === 'recruiter' && RecruiterDashboard()}
        {page === 'admin' && role === 'admin' && AdminDashboard()}
        {page === 'staff' && role === 'staff' && StaffDashboard()}

        {page === 'admin' && role !== 'admin' && (
          <div className="apx-card">
            <h2>Admin Access Restricted</h2>
            <p>Authorized APX admin account tho login avvali.</p>
            <button className="apx-btn" onClick={() => { setPage('auth'); setAuthMode('login') }}>Company Portal</button>
          </div>
        )}
      </main>

      {!(page==='admin'&&role==='admin')&&<footer className="apx-footer">
        <div className="apx-brand-registration">
          <div className="apx-footer-brands"><img src="/apx-logo.svg" width="33" height="35" alt="" /><strong className="apx-footer-works">APX WORKS</strong><span className="apx-footer-divider">|</span><strong className="apx-footer-jobs">APX JOBS</strong></div>
          <div className="apx-msme-badge">
            <b>MSME</b>
            <div>Udyam Registered</div>
            <small>APX · Micro Enterprise · India</small>
          </div>
        </div>
        <p>Recruitment &amp; Staffing • IT &amp; Digital Solutions • Training • College Programs</p>
        <p><a href="/college-programs">College Programs</a> · <a href="#privacy-terms">Privacy &amp; Terms</a> · <a href="#contact">Contact</a> · <a href="https://wa.me/919346310811" target="_blank" rel="noreferrer">WhatsApp</a> · <a href="https://www.linkedin.com/company/apxworksorg/" target="_blank" rel="noopener noreferrer">APX WORKS on LinkedIn</a></p>
        <div className="apx-footer-presence" aria-label="Business registration and presence">
          <style>{`
            #root .apx-app .apx-footer-presence{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:10px 22px;margin:20px auto 16px;padding:16px 0;border-top:1px solid #52677b66;border-bottom:1px solid #52677b66;max-width:760px;text-align:center}
            #root .apx-app .apx-footer-presence>div{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:7px;font-size:12px;line-height:1.5}
            #root .apx-app .apx-footer-presence strong{color:#f2f6fc!important;-webkit-text-fill-color:#f2f6fc!important;font-size:12px;letter-spacing:.4px}
            #root .apx-app .apx-footer-presence span{color:#c7d4e6!important;-webkit-text-fill-color:#c7d4e6!important}
            @media(max-width:520px){#root .apx-app .apx-footer-presence{flex-direction:column;gap:12px}#root .apx-app .apx-footer-presence>div{gap:5px}}
          `}</style>
          <div><strong>🇮🇳 INDIA</strong><span>· APX · Udyam-registered MSME (Micro Enterprise)</span></div>
          <div><strong>🇬🇧 UNITED KINGDOM</strong><span>· Virtual Business Presence</span></div>
        </div>
        <p>© {new Date().getFullYear()} APX WORKS. All rights reserved.</p>
      </footer>}
      </div>
    </>
  )
}

export default App
