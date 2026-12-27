
import { useEffect, useRef, useState } from 'react'
import { supabase } from './supabaseClient'
import CoordinatorPortal from './CoordinatorPortal'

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

function getFestivalTheme() {
  return { key: 'default', title: 'Welcome to APX JOBS', icons: [], message: 'Build Skills • Grow Careers • Find Opportunities' }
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

const collegeServices = [
  { name: 'Full Stack Web Development Internship', fee: 1999, category: 'IT', duration: '4 Weeks', description: 'HTML, CSS, JavaScript, React, Node.js and practical project exposure.' },
  { name: 'Python Programming Internship', fee: 1999, category: 'IT', duration: '4 Weeks', description: 'Python fundamentals, programming exercises and mini projects.' },
  { name: 'AI & Machine Learning Internship', fee: 1999, category: 'IT', duration: '4 Weeks', description: 'Artificial Intelligence and Machine Learning fundamentals with practical exposure.' },
  { name: 'Data Analytics Internship', fee: 1999, category: 'IT', duration: '4 Weeks', description: 'Excel, SQL, Power BI and data analysis projects.' },
  { name: 'Cyber Security Internship', fee: 1999, category: 'IT', duration: '4 Weeks', description: 'Cyber security fundamentals, security awareness and practical learning.' },
  { name: 'Software Testing Internship', fee: 1999, category: 'IT', duration: '4 Weeks', description: 'Manual testing, test cases and software quality assurance basics.' },
  { name: 'HR & Recruitment Internship', fee: 1999, category: 'Non-IT', duration: '4 Weeks', description: 'HR operations, recruitment process, screening and interview coordination.' },
  { name: 'Digital Marketing Internship', fee: 1999, category: 'Non-IT', duration: '4 Weeks', description: 'Digital marketing, social media and online campaign fundamentals.' },
  { name: 'Business Administration Internship', fee: 1999, category: 'Non-IT', duration: '4 Weeks', description: 'Business operations, administration and professional skills.' },
  { name: 'Business Development Internship', fee: 1999, category: 'Non-IT', duration: '4 Weeks', description: 'Business development, communication and client relationship skills.' },
  { name: 'Finance & Accounting Internship', fee: 1999, category: 'Non-IT', duration: '4 Weeks', description: 'Finance, accounting and basic business reporting exposure.' },
  { name: 'College Workshops', fee: 2000, category: 'College Program', duration: 'As per college schedule', description: 'Customised college workshops covering AI tools, AI content and video creation, website creation, coding, resume building, interview skills and career guidance. Topics and schedule can be tailored to college requirements.' }
]

const companyOpenings = [
  {
    id: 'associate-system-engineer-2026',
    category: 'IT',
    company: 'We Are Hiring',
    title: 'Associate System Engineer',
    experience: 'Freshers (0–1 Years)',
    location: 'Bangalore, Karnataka',
    salary: 'Not disclosed',
    skills: 'Software Engineering, AI, Cognitive Process Automation, Watsonx',
    eligibility: '2026 pass-outs with a Bachelor’s Degree from all branches except Civil and Mechanical Engineering.',
    process: 'As per company hiring process',
    workSchedule: 'Hybrid'
  },
  {
    id: 'manual-playwright',
    company: 'We Are Hiring',
    title: 'Manual Testing + Automation with Playwright',
    experience: '3–4 Years',
    location: 'Bangalore',
    salary: 'Not disclosed',
    skills: 'Manual Testing, Automation Testing, Playwright',
    eligibility: 'Immediate joiners preferred',
    process: 'Two-week hiring process'
  },
  {
    id: 'capgemini-cybersecurity',
    company: 'We Are Hiring',
    title: 'Cybersecurity',
    experience: '2026 pass-outs',
    location: 'South India',
    salary: '₹4.05 LPA',
    skills: 'Cybersecurity',
    eligibility: 'Trained candidates; good communication; 2026 pass-outs',
    process: 'Company screening'
  },
  {
    id: 'adobe-java-python',
    company: 'We Are Hiring',
    title: 'Java / Python',
    experience: '2026 pass-outs',
    location: 'South India',
    salary: '₹5 LPA',
    skills: 'Java / Python',
    eligibility: 'Minimum 70% academic score; trained candidates; good communication',
    process: 'Company screening'
  },
  {
    id: 'cgi-java-python',
    company: 'We Are Hiring',
    title: 'Java / Python',
    experience: '2026 pass-outs',
    location: 'South India',
    salary: '₹4 LPA',
    skills: 'Java / Python',
    eligibility: 'Minimum 65% academic score; trained candidates; good communication',
    process: 'Company screening'
  },
  {
    id: 'capgemini-azure-data',
    company: 'We Are Hiring',
    title: 'Azure Data Engineer',
    experience: '4–8 Years',
    location: 'Bangalore / Hyderabad',
    salary: 'Not disclosed',
    skills: 'Azure Data Engineering, Python, PySpark, ETL Talend, ODI',
    eligibility: 'Relevant hands-on experience',
    process: 'Company screening'
  },
  {
    id: 'nonit-healthcare-voice',
    category: 'Non-IT',
    company: 'We Are Hiring',
    title: 'Healthcare Voice Process – Patient Appointment Booking',
    experience: 'Freshers / Experienced',
    location: 'Pranava One Building, 5th Floor, beside Irrum Manzil Metro Station, Hyderabad',
    salary: '₹13,880–₹18,964 per month (language-wise)',
    skills: 'Inbound and outbound calls, patient appointment booking, healthcare package explanation, English communication',
    eligibility: '10+2 / Any Graduation. Strong English communication mandatory. Telugu, Hindi and Odia preferred. Medical terminology or healthcare process knowledge preferred.',
    process: 'HR Screening → Operations Round → Client Round → Versant Test',
    workSchedule: '5 working days; 2 split week-offs; rotational shifts. Male candidates: rotational shifts. Female candidates: day rotational shifts.',
    shiftDetails: 'Rotational shifts; female candidates are assigned day rotational shifts.',
    cab: 'Cab facility not provided.',
    interviewTimings: '10:00 AM – 2:00 PM',
    languageSalary: [
      ['Tamil', '₹17,298'], ['Telugu', '₹13,880'], ['Malayalam', '₹18,131'],
      ['Kannada', '₹18,131'], ['Bengali', '₹18,964'], ['Assamese', '₹18,964'],
      ['Oriya', '₹18,131'], ['Gujarati', 'Not specified'], ['Marathi', '₹17,298']
    ],
    responsibilities: [
      'Handle inbound and outbound customer calls.',
      'Book patient appointments.',
      'Explain healthcare packages clearly to customers.'
    ]
  },
  {
    id: 'nonit-regional-customer-support',
    category: 'Non-IT',
    employmentType: 'Permanent',
    company: 'We Are Hiring',
    title: 'Regional Language Customer Support – Voice',
    experience: 'Undergraduates / Graduates',
    location: 'Ohri Towers, Regimental Bazaar, Shivaji Nagar, Secunderabad, Telangana – 500003',
    salary: '₹13,880–₹18,964 per month (language-wise)',
    skills: 'English communication, regional language fluency, phone etiquette, interpersonal skills and customer support',
    eligibility: 'Undergraduates and graduates can apply. Fluency in English and a relevant regional language. Permanent employment.',
    process: 'HR Round → Operations Interview',
    workSchedule: '5 working days per week with 2 rotational weekly offs.',
    shiftDetails: '10 hours total login time, including 9 hours production time. Follow assigned breaks and maintain punctuality.',
    languageSalary: [
      ['Tamil', '₹17,298'], ['Telugu', '₹13,880'], ['Malayalam', '₹18,131'],
      ['Kannada', '₹18,131'], ['Bengali', '₹18,964'], ['Assamese', '₹18,964'],
      ['Oriya', '₹18,131'], ['Gujarati', 'Not specified'], ['Marathi', '₹17,298']
    ],
    responsibilities: [
      'Handle customer calls professionally.',
      'Maintain excellent phone etiquette and interpersonal skills.',
      'Complete required login and production hours.',
      'Stay updated with process knowledge and daily updates.'
    ]
  },
  {
    id: 'hr-recruiter-intern-apx',
    category: 'Non-IT',
    company: 'We Are Hiring',
    title: 'HR Recruiter Intern',
    experience: 'Freshers Eligible',
    location: 'Permanent Work From Home',
    salary: '₹10,000/month during training; ₹15,000/month after successful evaluation',
    skills: 'Good communication, basic MS Excel and Word, computer and email skills, candidate coordination and follow-up',
    eligibility: 'Any Graduate / Postgraduate. Freshers can apply. Own laptop is mandatory.',
    process: 'HR Interview → 3 Months Training → Performance Evaluation',
    employmentType: 'Permanent opportunity after successful training and performance evaluation',
    workSchedule: '9:30 AM – 6:30 PM',
    trainingDuration: '3 Months',
    responsibilities: [
      'Source and screen candidate resumes.',
      'Contact candidates and explain job opportunities.',
      'Schedule interviews and follow up with candidates.',
      'Maintain candidate records and recruitment updates.'
    ]
  },
  {
    id: 'nonit-associate-customer-support-voice',
    category: 'Non-IT',
    employmentType: 'Permanent',
    company: 'We Are Hiring',
    title: 'Associate Customer Support – Voice',
    experience: 'Undergraduates / Graduates',
    location: 'DivyaSree Omega Building, Block C, First Floor, Hyderabad',
    salary: 'Confidential',
    skills: 'English and Hindi communication, comprehension, expression, tone, pronunciation, clear speech, diction and problem-solving',
    eligibility: 'Undergraduates / Graduates from any discipline. English and Hindi mandatory (90% call volume). Kannada, Tamil and Malayalam preferred (10% call volume). SVAR score 48 and above.',
    process: 'HR Round → Operations Interview',
    workSchedule: 'Permanent employment; 5 working days after training and 2 rotational weekly offs.',
    shiftDetails: 'Male candidates: 24/7 rotational shifts. Female candidates: rotational day shifts.',
    loginDetails: '10 hours total login time, including 9 hours production time.',
    responsibilities: [
      'Handle inbound and outbound calls professionally.',
      'Maintain punctuality and follow assigned break schedules.',
      'Stay updated with process knowledge and daily updates.'
    ]
  }
]

const hiringServices = [
  { name: 'Job Placement Assistance', description: 'Candidate sourcing, profile preparation, interview coordination and recruitment support.' },
  { name: 'Company Empanelment', description: 'Onboard companies into the APX WORKS hiring network for recruitment collaboration.' },
  { name: 'Recruitment Services', description: 'Candidate screening, shortlisting, interview coordination and hiring support.' },
  { name: 'Corporate Training', description: 'Customized IT and non-IT training programs for organizations.' },
  { name: 'Custom Website Development', description: 'APX WORKS designs and develops websites based on each client’s requirements. Charges are quoted after reviewing the required pages, design, features, integrations and overall project scope.' }
]

const css = `

/* APX HRMS premium website theme: lavender canvas, navy rail, purple accents */
#root .apx-app .apx-admin-dashboard{background:#f1effb!important;color:#202844!important;border-radius:24px}
#root .apx-app .apx-admin-dashboard .apx-admin-shell{background:#f1effb!important}
#root .apx-app .apx-admin-dashboard .apx-admin-sidebar{background:linear-gradient(180deg,#171b3b 0%,#25245a 100%)!important;color:#fff!important;border:0!important;box-shadow:8px 0 28px rgba(34,28,83,.12)}
#root .apx-app .apx-admin-dashboard .apx-admin-sidebar *{color:#f5f3ff!important;-webkit-text-fill-color:#f5f3ff!important}
#root .apx-app .apx-admin-dashboard .apx-admin-sidebar button[aria-current="page"],
#root .apx-app .apx-admin-dashboard .apx-admin-sidebar button.active{background:#6d4aff!important;color:#fff!important;border-radius:12px}
#root .apx-app .apx-admin-dashboard .apx-admin-main{background:#f1effb!important;color:#202844!important}
#root .apx-app .apx-admin-dashboard .apx-admin-main h1,
#root .apx-app .apx-admin-dashboard .apx-admin-main h2,
#root .apx-app .apx-admin-dashboard .apx-admin-main h3,
#root .apx-app .apx-admin-dashboard .apx-admin-main label{color:#202844!important;-webkit-text-fill-color:#202844!important}
#root .apx-app .apx-admin-dashboard .apx-admin-main .apx-admin-overview-panel,
#root .apx-app .apx-admin-dashboard .apx-admin-main .apx-admin-category,
#root .apx-app .apx-admin-dashboard .apx-admin-main .apx-admin-card,
#root .apx-app .apx-admin-dashboard .apx-admin-main .apx-training-management details,
#root .apx-app .apx-admin-dashboard .apx-admin-main .apx-admin-module-view{
 background:#fff!important;color:#26314f!important;border:1px solid #e5e1f3!important;border-radius:16px!important;
 box-shadow:0 8px 24px rgba(43,35,91,.06)!important;
}
#root .apx-app .apx-admin-dashboard .apx-admin-main p,
#root .apx-app .apx-admin-dashboard .apx-admin-main span,
#root .apx-app .apx-admin-dashboard .apx-admin-main small,
#root .apx-app .apx-admin-dashboard .apx-admin-main td,
#root .apx-app .apx-admin-dashboard .apx-admin-main th{color:#47516d}
#root .apx-app .apx-admin-dashboard .apx-admin-main button:not(.apx-admin-sidebar button),
#root .apx-app .apx-admin-dashboard .apx-admin-main .apx-primary-button{background:#6d4aff;color:#fff;border-color:#6d4aff}
#root .apx-app .apx-admin-dashboard .apx-admin-main input,
#root .apx-app .apx-admin-dashboard .apx-admin-main select,
#root .apx-app .apx-admin-dashboard .apx-admin-main textarea{background:#fbfaff!important;color:#26314f!important;border:1px solid #dcd6f0!important}
#root .apx-app .apx-admin-dashboard .apx-admin-main .apx-admin-pie:before{background:#fff}
@media(max-width:760px){
 #root .apx-app .apx-admin-dashboard{border-radius:0}
 #root .apx-app .apx-admin-dashboard .apx-admin-sidebar{background:linear-gradient(90deg,#171b3b,#25245a)!important}
}

/* APX HRMS: restore readable white-theme card labels and preserve overview charts */
#root .apx-app .apx-admin-main .apx-training-management details>summary,
#root .apx-app .apx-admin-main .apx-training-management details>summary *,
#root .apx-app .apx-admin-main .apx-admin-category details>summary,
#root .apx-app .apx-admin-main .apx-admin-category details>summary *{
  color:#263548!important;
  -webkit-text-fill-color:#263548!important;
  opacity:1!important;
  text-shadow:none!important;
}
#root .apx-app .apx-admin-main .apx-training-management details>summary::marker,
#root .apx-app .apx-admin-main .apx-admin-category details>summary::marker{
  color:#6d3bd1!important;
}
#root .apx-app .apx-admin-main[data-active-module="overview"] .apx-admin-analytics-grid,
#root .apx-app .apx-admin-main[data-active-module="overview"] .apx-admin-workforce-chart{
  display:grid!important;
}
#root .apx-app .apx-admin-main[data-active-module="overview"] .apx-admin-overview-panel{
  background:#fff!important;color:#263548!important;border:1px solid #e2e8f0!important;
}
#root .apx-app .apx-admin-main[data-active-module="overview"] .apx-admin-overview-panel h3,
#root .apx-app .apx-admin-main[data-active-module="overview"] .apx-admin-overview-panel b,
#root .apx-app .apx-admin-main[data-active-module="overview"] .apx-admin-overview-panel small{
  color:#263548!important;-webkit-text-fill-color:#263548!important;
}

/* Responsive HRMS pie-chart cards */
.apx-admin-pie-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin:16px 0}
.apx-admin-pie-layout{display:flex;align-items:center;gap:18px;flex-wrap:wrap}
.apx-admin-pie{width:156px;height:156px;min-width:156px;border-radius:50%;display:grid;place-items:center;position:relative;box-shadow:inset 0 0 0 1px #e7eaf0}
.apx-admin-pie:before{content:"";position:absolute;inset:25px;background:#fff;border-radius:50%}
.apx-admin-pie>div{z-index:1;display:flex;flex-direction:column;align-items:center;color:#263548}
.apx-admin-pie>div b{font-size:25px}.apx-admin-pie>div small{font-size:11px;color:#64748b}
.apx-admin-pie-legend{flex:1;min-width:145px;display:grid;gap:9px}
.apx-admin-pie-legend>div{display:grid;grid-template-columns:10px 1fr auto;gap:8px;align-items:center;font-size:12px;color:#334155}
.apx-admin-pie-legend i{width:10px;height:10px;border-radius:50%}
.apx-admin-pie-legend b{color:#172033}
@media(max-width:760px){.apx-admin-pie-grid{grid-template-columns:1fr}.apx-admin-pie-layout{gap:14px}.apx-admin-pie{width:136px;height:136px;min-width:136px}}
/* Explicitly render the overview workspace and all dashboard visualisations. */
#root .apx-app .apx-admin-dashboard .apx-admin-shell .apx-admin-main[data-active-module="overview"]>.apx-admin-module-view[data-apx-module="overview"]{
  display:block!important;visibility:visible!important;opacity:1!important;
  width:100%!important;min-height:400px!important;
}
#root .apx-app .apx-admin-dashboard .apx-admin-shell .apx-admin-main[data-active-module="overview"]>.apx-admin-module-view[data-apx-module="overview"] .apx-admin-analytics-grid{
  display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:16px!important;
}
#root .apx-app .apx-admin-dashboard .apx-admin-shell .apx-admin-main[data-active-module="overview"]>.apx-admin-module-view[data-apx-module="overview"] .apx-admin-overview-panel,
#root .apx-app .apx-admin-dashboard .apx-admin-shell .apx-admin-main[data-active-module="overview"]>.apx-admin-module-view[data-apx-module="overview"] .apx-admin-workforce-chart,
#root .apx-app .apx-admin-dashboard .apx-admin-shell .apx-admin-main[data-active-module="overview"]>.apx-admin-module-view[data-apx-module="overview"] .apx-admin-overview-panels{
  display:block!important;visibility:visible!important;opacity:1!important;
}
@media(max-width:760px){
  #root .apx-app .apx-admin-dashboard .apx-admin-shell .apx-admin-main[data-active-module="overview"]>.apx-admin-module-view[data-apx-module="overview"] .apx-admin-analytics-grid{
    grid-template-columns:1fr!important;
  }
}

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

/* Sidebar navigation shows one HRMS workspace module at a time. */
.apx-admin-main [data-apx-module]{display:none!important}
.apx-admin-main[data-active-module="overview"] [data-apx-module="overview"]{display:block!important}
.apx-admin-main[data-active-module="employees"] [data-apx-module="employees"],
.apx-admin-main[data-active-module="onboarding"] [data-apx-module="onboarding"],
.apx-admin-main[data-active-module="offers"] [data-apx-module="offers"],
.apx-admin-main[data-active-module="reports"] [data-apx-module="reports"],
.apx-admin-main[data-active-module="placements"] [data-apx-module="placements"],
.apx-admin-main[data-active-module="jobs"] [data-apx-module="jobs"],
.apx-admin-main[data-active-module="finance"] [data-apx-module="finance"],
.apx-admin-main[data-active-module="colleges"] [data-apx-module="colleges"],
.apx-admin-main[data-active-module="empanelment"] [data-apx-module="empanelment"],
.apx-admin-main[data-active-module="recycle"] [data-apx-module="recycle"]{display:grid!important}
.apx-admin-main[data-active-module="attendance"] [data-apx-module="attendance"],
.apx-admin-main[data-active-module="training"] [data-apx-module="training"],
.apx-admin-main[data-active-module="enquiries"] [data-apx-module="enquiries"]{display:block!important}
.apx-admin-module-view{min-width:0}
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

/* Christmas and New Year seasonal experience */
.apx-festive-banner{
  position:relative;isolation:isolate;overflow:hidden;
  margin:0;padding:22px 18px 20px;text-align:center;color:#fff;
  background:linear-gradient(112deg,#073b2a 0%,#0b563b 42%,#761f32 100%);
  border-bottom:3px solid #d9b45b;
}
.apx-festive-banner:before{
  content:"✦  ❄  ✧  ❄  ✦  ❄  ✧  ❄  ✦";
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
.apx-app[data-festival="christmas"] .apx-clean-nav,
.apx-app[data-festival="new-year"] .apx-clean-nav{
  background:rgba(7,55,39,.97);border-bottom:1px solid #b99a52
}
.apx-app[data-festival="christmas"] .apx-clean-links button,
.apx-app[data-festival="new-year"] .apx-clean-links button{
  color:#fff;background:rgba(255,255,255,.09);border-color:rgba(255,255,255,.25)
}
.apx-app[data-festival="christmas"] .apx-logo,
.apx-app[data-festival="new-year"] .apx-logo{
  background:linear-gradient(90deg,#fff1bf,#fff,#e8c66e);
  -webkit-background-clip:text;background-clip:text;color:transparent
}
.apx-app[data-festival="christmas"] .apx-home-hero,
.apx-app[data-festival="new-year"] .apx-home-hero{
  background:linear-gradient(125deg,#e7f3e9 0%,#fff5e7 52%,#f8e8eb 100%);
  border:1px solid #e5d3a0
}
.apx-app[data-festival="christmas"] .apx-footer,
.apx-app[data-festival="new-year"] .apx-footer{
  background:linear-gradient(110deg,#073b2a,#541c2b);color:#fff;
  border-top:3px solid #d9b45b
}
.apx-app[data-festival="christmas"] .apx-footer p,
.apx-app[data-festival="new-year"] .apx-footer p,
.apx-app[data-festival="christmas"] .apx-footer strong,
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
.apx-app .apx-clean-brand .apx-brand-mark{width:46px;height:46px;border-radius:2px!important;border:1px solid #cbd5e1!important;box-shadow:none!important}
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


/* HRMS overview KPI contrast fix: labels and values stay readable in every theme */
#root .apx-app .apx-admin-dashboard .apx-admin-main .apx-grid>.apx-card{
  background:#ffffff!important;
  color:#202844!important;
  border:1px solid #ded9ef!important;
}
#root .apx-app .apx-admin-dashboard .apx-admin-main .apx-grid>.apx-card b,
#root .apx-app .apx-admin-dashboard .apx-admin-main .apx-grid>.apx-card h2{
  color:#202844!important;
  -webkit-text-fill-color:#202844!important;
  opacity:1!important;
  text-shadow:none!important;
}
#root .apx-app .apx-admin-dashboard .apx-admin-main .apx-admin-metric,
#root .apx-app .apx-admin-dashboard .apx-admin-main .apx-admin-metric *{
  opacity:1!important;
  text-shadow:none!important;
}
#root .apx-app .apx-admin-dashboard .apx-admin-main .apx-admin-metric span,
#root .apx-app .apx-admin-dashboard .apx-admin-main .apx-admin-metric small{
  color:#4b5572!important;
  -webkit-text-fill-color:#4b5572!important;
}
#root .apx-app .apx-admin-dashboard .apx-admin-main .apx-admin-metric strong{
  color:#202844!important;
  -webkit-text-fill-color:#202844!important;
}
#root .apx-app .apx-admin-dashboard .apx-admin-main .apx-admin-metric{
  background:#ffffff!important;
  border:1px solid #ded9ef!important;
  border-radius:16px!important;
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

function App() {
  const [page, setPage] = useState(() => { const path = window.location.pathname.replace(/\/+$/, ''); return path === '/thank-you' ? 'thank-you' : path === '/enquiry' ? 'enquiry' : path === '/coordinator' ? 'coordinator' : 'home' })
  const [activeAdminModule, setActiveAdminModule] = useState('overview')
  const pageHistoryReady = useRef(false)
  const skipPageHistoryPush = useRef(false)
  const [themeMode, setThemeMode] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  const [festivalTheme, setFestivalTheme] = useState(() => getFestivalTheme())
  const [countdownNow, setCountdownNow] = useState(() => Date.now())
  const [session, setSession] = useState(null)
  const [role, setRole] = useState('')
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)

  const [authMode, setAuthMode] = useState('login')
  const [authRole, setAuthRole] = useState('candidate')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')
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
  const [allJobs, setAllJobs] = useState([])
  const [companies, setCompanies] = useState([])
  const [adminCandidates, setAdminCandidates] = useState([])
  const [adminApplications, setAdminApplications] = useState([])
  const [adminStats, setAdminStats] = useState({
    candidates: 0, companies: 0, jobs: 0, applications: 0
  })
  const [adminLoading, setAdminLoading] = useState(false)
  const [trainingActivity, setTrainingActivity] = useState([])
  const [internalVacancies, setInternalVacancies] = useState([])
  const [companyEmpanelments, setCompanyEmpanelments] = useState([])
  const [candidateSubmissions, setCandidateSubmissions] = useState([])
  const [candidateSubmissionForm, setCandidateSubmissionForm] = useState({ candidate_name: '', email: '', mobile: '', partner_company: '', position_title: '', resume_url: '', submitted_on: new Date().toISOString().slice(0, 10), notes: '' })
  const [internalVacancyForm, setInternalVacancyForm] = useState({ title: '', department: '', employment_type: 'Full Time', location: '', salary_range: '', description: '', requirements: '', status: 'Open' })
  const [companyEmpanelmentForm, setCompanyEmpanelmentForm] = useState({ company_name: '', contact_person: '', official_email: '', mobile: '', website: '', industry: '', hiring_needs: '' })
  const [staffCategoryFilter, setStaffCategoryFilter] = useState('IT')
  const [staffBatchFilter, setStaffBatchFilter] = useState('All')

  const [enquiryForm, setEnquiryForm] = useState({
    full_name: '', mobile: '', email: '', program_name: '', qualification: ''
  })
  const [trainingStudents, setTrainingStudents] = useState([])
  const [staffEmployees, setStaffEmployees] = useState([])
  const [staffEmployeeForm, setStaffEmployeeForm] = useState({ employee_code: '', full_name: '', mobile: '', email: '', designation: '', department: '', joining_date: new Date().toISOString().slice(0,10), duty_start_time: '09:00', duty_end_time: '18:00', hours_per_day: '8', monthly_salary: '', total_hours_month: '0', salary_month: new Date().toISOString().slice(0,7)+'-01', salary_paid_date: '', salary_status: 'Pending', employment_status: 'Active', notes: '' })
  const [staffPayslips, setStaffPayslips] = useState([])
  const [payslipForm, setPayslipForm] = useState({ employee_id: '', salary_month: new Date().toISOString().slice(0,7)+'-01', pay_period_start: '', pay_period_end: '', working_days: '0', paid_days: '0', basic_salary: '', allowances: '0', deductions: '0', notes: '' })

  const [trainingBatches, setTrainingBatches] = useState([])
  const [trainingBatchForm, setTrainingBatchForm] = useState({ category: 'IT', batch_name: '', student_name: '', experience: '', company_name: '', package_lpa: '', reference_name: '', interview_count: '0' })
  const [editingTrainingStudent, setEditingTrainingStudent] = useState(null)
  const [trainingStudentReturnCategory, setTrainingStudentReturnCategory] = useState('')
  const [selectedTrainingFolder, setSelectedTrainingFolder] = useState('')
  const [trainingStudentEditForm, setTrainingStudentEditForm] = useState({})
  const [trainingPayments, setTrainingPayments] = useState([])
  const [trainingStaffRates, setTrainingStaffRates] = useState([])
  const [trainingStaffPayouts, setTrainingStaffPayouts] = useState([])
  const [trainingStaffPayoutForm, setTrainingStaffPayoutForm] = useState({ staff_name: 'Srinath', salary_month: new Date().toISOString().slice(0,7)+'-01', amount_paid: '', deductions: '0', paid_date: new Date().toISOString().slice(0,10), payment_reference: '', notes: '' })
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
  const [demoSessionForm, setDemoSessionForm] = useState({ full_name: '', mobile: '', email: '', course_name: 'Java + AI', reference_source: '', demo_date: new Date().toISOString().slice(0, 10), attendance_status: 'Pending', status: 'Interested', notes: '' })
  const [financeUnlocked, setFinanceUnlocked] = useState(false)
  const [financeChangeOpen, setFinanceChangeOpen] = useState(false)
  const [financePassword, setFinancePassword] = useState('')
  const [financeNewPassword, setFinanceNewPassword] = useState('')
  const [financeConfirmPassword, setFinanceConfirmPassword] = useState('')
  const [financeExpenseForm, setFinanceExpenseForm] = useState({ expense_date: new Date().toISOString().slice(0, 10), category: 'Rent', description: '', amount: '' })
  const [trainingStudentForm, setTrainingStudentForm] = useState({
    full_name: '', mobile: '', email: '', training_category: 'IT', course_name: 'Java + AI',
    course_fee: '14999', batch_name: '', training_start_date: '',
    training_end_date: '', status: 'Enrolled', notes: '', reference_source: '', assigned_staff_name: ''
  })
  const [trainingPaymentForm, setTrainingPaymentForm] = useState({
    student_id: '', amount: '', payment_date: '', payment_method: 'UPI',
    installment_no: '1', reference_no: '', notes: ''
  })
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
    const syncDeviceTheme = event => setThemeMode(event.matches ? 'dark' : 'light')
    setThemeMode(media.matches ? 'dark' : 'light')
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
      setPage(typeof previousPage === 'string' ? previousPage : 'home')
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
      page === 'thank-you' ? '/thank-you' : page === 'enquiry' ? '/enquiry' : page === 'coordinator' ? '/coordinator' : (['/thank-you', '/enquiry', '/coordinator'].includes(window.location.pathname.replace(/\/+$/, '')) ? '/' : window.location.href)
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

    supabase.auth.getSession().then(({ data }) => {
      if (active) {
        setSession(data.session)
        setLoading(false)
      }
    })

    const { data: listener } = supabase.auth.onAuthStateChange((event, newSession) => {
      setSession(newSession)
      if (event === 'PASSWORD_RECOVERY') {
        setPage('auth')
        setAuthMode('coordinator-reset')
        setNewPassword('')
        setConfirmNewPassword('')
        setMessage('Email verified. Create your new coordinator password.')
        setIsError(false)
      }
    })

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [])

  // Automatically sign out the Super Admin after 60 seconds without activity.
  // This only runs inside the admin dashboard; public pages and other roles are unaffected.
  useEffect(() => {
    if (!session?.user || role !== 'admin' || page !== 'admin') return

    let timer
    let lastActivity = Date.now()
    let signingOut = false

    const signOutForInactivity = async () => {
      if (signingOut) return
      signingOut = true
      await supabase.auth.signOut()
      setSession(null)
      setRole('')
      setPage('home')
      notice('Security logout: Admin session ended after 1 minute of inactivity.')
    }

    const resetIdleTimer = () => {
      lastActivity = Date.now()
      window.clearTimeout(timer)
      timer = window.setTimeout(signOutForInactivity, 60 * 1000)
    }

    const checkIdleTime = () => {
      if (Date.now() - lastActivity >= 60 * 1000) {
        signOutForInactivity()
      } else {
        resetIdleTimer()
      }
    }

    const activityEvents = ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart', 'wheel']
    activityEvents.forEach(eventName => window.addEventListener(eventName, resetIdleTimer, { passive: true }))
    document.addEventListener('visibilitychange', checkIdleTime)
    resetIdleTimer()

    return () => {
      window.clearTimeout(timer)
      activityEvents.forEach(eventName => window.removeEventListener(eventName, resetIdleTimer))
      document.removeEventListener('visibilitychange', checkIdleTime)
    }
  }, [session?.user?.id, role, page])

  useEffect(() => {
    loadJobs()
  }, [])

  useEffect(() => {
    if (!session?.user) {
      setRole('')
      return
    }
    identifyUser(session.user)
  }, [session])

  async function identifyUser(user) {
    if (user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
      const { data, error } = await supabase.from('app_admins')
        .select('user_id').eq('user_id', user.id).maybeSingle()
      if (error || !data) {
        await supabase.auth.signOut()
        setSession(null)
        setRole('')
        setPage('home')
        notice('Mee account ki Admin access ledu. APX WORKS administrator ni contact cheyyandi.', true)
        return
      }
      setRole('admin')
      setPage('admin')
      await loadAdmin()
      return
    }

    const { data: coordinatorAccount, error: coordinatorAccountError } = await supabase.from('apx_coordinator_accounts')
      .select('email,display_name,is_active').eq('email', user.email?.toLowerCase()).maybeSingle()
    if (coordinatorAccountError) {
      notice('Coordinator access check failed. Please try again.', true)
      return
    }
    if (coordinatorAccount?.is_active) {
      setRole('coordinator')
      setPage('coordinator')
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
    notice('Candidate or Company profile dorakaledu. Please register again or contact APX WORKS.', true)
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

  async function requestCoordinatorPasswordReset(e) {
    e.preventDefault()
    const normalizedEmail = email.trim().toLowerCase()
    if (!normalizedEmail) { notice('Enter your coordinator email address.', true); return }
    const { error } = await supabase.auth.resetPasswordForEmail(normalizedEmail, {
      redirectTo: `${window.location.origin}/coordinator?reset=1`
    })
    if (error) { notice(error.message, true); return }
    notice('Password reset link sent. Check your coordinator email inbox and open the verification link on this device.')
  }

  async function saveCoordinatorPassword(e) {
    e.preventDefault()
    if (newPassword.length < 8) { notice('Password must be at least 8 characters.', true); return }
    if (newPassword !== confirmNewPassword) { notice('New Password and Confirm Password do not match.', true); return }
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) { notice(error.message, true); return }
    await supabase.auth.signOut()
    setSession(null)
    setRole('')
    setPassword('')
    setNewPassword('')
    setConfirmNewPassword('')
    setAuthMode('coordinator-login')
    setPage('auth')
    notice('Password updated successfully. Please login with your new password.')
  }

  async function login(e) {
    e.preventDefault()
    const normalizedEmail = email.trim().toLowerCase()
    const { error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password
    })

    if (error) {
      notice(error.message, true)
      return
    }

    notice('Login successful.')
  }

  async function logout() {
    await supabase.auth.signOut()
    setSession(null)
    setRole('')
    setPage('home')
    notice('Logged out.')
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
        supabase.from('apx_candidate_submissions').select('*').order('submitted_on', { ascending: false }),
        supabase.from('apx_staff_employees').select('*').order('created_at', { ascending: false }),
        supabase.from('apx_staff_payslips').select('*').order('salary_month', { ascending: false })
      ])
      const [c, co, j, a, e, jobData, companyData, candidateData, applicationData, trainingStudentData, trainingBatchData, trainingPaymentData, trainingAttendanceData, financeExpenseData, demoSessionData, recycleBinData, collegeData, collegeWorkshopData, workshopRegistrationData, trainingActivityData, vacancyData, empanelmentData, candidateSubmissionData, staffEmployeeData, staffPayslipData] = results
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
      setAllJobs(jobData.data || [])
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
      setCandidateSubmissions(candidateSubmissionData.data || [])
      setStaffEmployees(staffEmployeeData.data || [])
      setStaffPayslips(staffPayslipData.data || [])
      const { data: staffRateData, error: staffRateError } = await supabase.from('apx_training_staff_rates').select('*').order('training_category', { ascending: true })
      if (staffRateError) throw staffRateError
      setTrainingStaffRates(staffRateData || [])
      const { data: staffPayoutData, error: staffPayoutError } = await supabase.from('apx_training_staff_payouts').select('*').order('paid_date', { ascending: false })
      if (staffPayoutError) throw staffPayoutError
      setTrainingStaffPayouts(staffPayoutData || [])
      if (!silent) notice('Dashboard refreshed successfully.')
    } catch (error) {
      notice(`Admin dashboard refresh failed: ${error.message || 'Please try again.'}`, true, false)
    } finally {
      setAdminLoading(false)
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
    w.document.write(`<!doctype html><html><head><title>APX WORKS Payslip</title><style>body{font:14px Arial,sans-serif;color:#172033;padding:36px}.head{text-align:center;border-bottom:2px solid #243b64;padding-bottom:16px}.head h1{margin:0;color:#243b64}.muted{color:#64748b}.row{display:flex;justify-content:space-between;padding:10px;border-bottom:1px solid #e2e8f0}.total{font-size:18px;font-weight:bold;background:#f1f5f9}.meta{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:22px 0}.meta div{padding:10px;background:#f8fafc}@media print{button{display:none}}</style></head><body><div class="head"><img src="${window.location.origin}/apx-logo.svg" alt="APX WORKS" style="width:220px;max-width:70%;height:auto;display:block;margin:0 auto 8px"><p>Salary Payslip</p><b>${safe(p.salary_month?.slice(0,7))}</b></div><div class="meta"><div><b>Employee</b><br>${safe(p.employee_name)}</div><div><b>Employee ID</b><br>${safe(p.employee_code)}</div><div><b>Designation / Department</b><br>${safe(p.designation)} / ${safe(p.department)}</div><div><b>Email</b><br>${safe(p.employee_email)}</div><div><b>Pay Period</b><br>${safe(p.pay_period_start)} to ${safe(p.pay_period_end)}</div><div><b>Paid / Working Days</b><br>${safe(p.paid_days)} / ${safe(p.working_days)}</div></div><h3>Earnings & Deductions</h3><div class="row"><span>Basic Salary</span><b>${money(p.basic_salary)}</b></div><div class="row"><span>Allowances</span><b>${money(p.allowances)}</b></div><div class="row"><span>Gross Salary</span><b>${money(p.gross_salary)}</b></div><div class="row"><span>Deductions</span><b>− ${money(p.deductions)}</b></div><div class="row total"><span>Net Salary</span><b>${money(p.net_salary)}</b></div><p class="muted">Notes: ${safe(p.notes)}</p><p class="muted" style="margin-top:50px">Computer-generated payslip · APX WORKS</p><button onclick="window.print()">Print / Save as PDF</button></body></html>`)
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
    notice('APX WORKS vacancy published.')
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
    notice('Company empanelment request submitted. APX WORKS team will review it.')
    setPage('home')
  }

  async function updateCompanyEmpanelment(id, status) {
    const { error } = await supabase.from('apx_company_empanelments')
      .update({ status, reviewed_by: session.user.id, updated_at: new Date().toISOString() }).eq('id', id)
    if (error) return notice(error.message, true)
    notice('Company empanelment status updated.')
    await loadAdmin({ silent: true })
  }

  async function addCandidateSubmission(e) {
    e.preventDefault()
    const payload = {
      ...candidateSubmissionForm,
      candidate_name: candidateSubmissionForm.candidate_name.trim(),
      email: candidateSubmissionForm.email.trim().toLowerCase() || null,
      mobile: candidateSubmissionForm.mobile.trim() || null,
      partner_company: candidateSubmissionForm.partner_company.trim(),
      position_title: candidateSubmissionForm.position_title.trim(),
      resume_url: candidateSubmissionForm.resume_url.trim() || null,
      submitted_on: candidateSubmissionForm.submitted_on || new Date().toISOString().slice(0, 10),
      notes: candidateSubmissionForm.notes.trim() || null,
      created_by: session.user.id
    }
    if (!payload.candidate_name || !payload.partner_company || !payload.position_title) {
      return notice('Candidate name, partner company and position are required.', true)
    }
    const { error } = await supabase.from('apx_candidate_submissions').insert(payload)
    if (error) return notice(error.message, true)
    setCandidateSubmissionForm({ candidate_name: '', email: '', mobile: '', partner_company: '', position_title: '', resume_url: '', submitted_on: new Date().toISOString().slice(0, 10), notes: '' })
    notice('Candidate submission added to Empanelment.')
    await loadAdmin({ silent: true })
  }

  async function updateCandidateSubmission(id, changes) {
    const { error } = await supabase.from('apx_candidate_submissions')
      .update({ ...changes, updated_at: new Date().toISOString() }).eq('id', id)
    if (error) return notice(error.message, true)
    notice('Candidate submission updated.')
    await loadAdmin({ silent: true })
  }

  async function updateTrainingStudentAssignment(studentId, staffName) {
    const { error } = await supabase.from('training_students')
      .update({ assigned_staff_name: staffName || null, updated_at: new Date().toISOString() })
      .eq('id', studentId)
    if (error) return notice(error.message, true)
    setTrainingStudents(current => current.map(student => student.id === studentId ? { ...student, assigned_staff_name: staffName || null } : student))
    notice('Student staff allocation saved.')
  }

  async function addTrainingStaffPayout(e) {
    e.preventDefault()
    const amountPaid = Number(trainingStaffPayoutForm.amount_paid)
    const deductions = Number(trainingStaffPayoutForm.deductions || 0)
    if (!trainingStaffPayoutForm.staff_name || !trainingStaffPayoutForm.salary_month || !Number.isFinite(amountPaid) || amountPaid <= 0 || !Number.isFinite(deductions) || deductions < 0) {
      return notice('Select staff, salary month, and valid paid amount / deductions.', true)
    }
    const { error } = await supabase.from('apx_training_staff_payouts').insert({
      ...trainingStaffPayoutForm,
      amount_paid: amountPaid,
      deductions,
      payment_reference: trainingStaffPayoutForm.payment_reference || null,
      notes: trainingStaffPayoutForm.notes || null,
      recorded_by: session.user.id
    })
    if (error) return notice(error.message, true)
    setTrainingStaffPayoutForm(p => ({ ...p, amount_paid: '', deductions: '0', payment_reference: '', notes: '' }))
    notice('Staff payout recorded.')
    await loadAdmin({ silent: true })
  }

  async function saveTrainingStaffRate(rate) {
    const currentRate = trainingStaffRates.find(item => item.id === rate.id) || rate
    const amount = Number(currentRate.payout_per_student || 0)
    if (!Number.isFinite(amount) || amount < 0) return notice('Enter a valid per-student payout amount.', true)
    const { error } = await supabase.from('apx_training_staff_rates')
      .update({ payout_per_student: amount, updated_at: new Date().toISOString() })
      .eq('id', currentRate.id)
    if (error) return notice(error.message, true)
    notice('Per-student payout rate saved.')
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
      assigned_staff_name: trainingStudentForm.assigned_staff_name || null,
      created_by: session.user.id
    }
    const { error } = await supabase.from('training_students').insert(payload)
    if (error) return notice(error.message, true)
    setTrainingStudentForm({
      full_name: '', mobile: '', email: '', training_category: 'IT', course_name: 'Java + AI',
      course_fee: '18999', batch_name: '', training_start_date: '',
      training_end_date: '', status: 'Enrolled', notes: '', reference_source: '', assigned_staff_name: ''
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
      notes: student.notes || ''
    })
  }

  async function saveTrainingStudentEdit(e) {
    e.preventDefault()
    if (!editingTrainingStudent) return
    const payload = {
      ...trainingStudentEditForm,
      assigned_staff_name: trainingStudentEditForm.training_category === 'Non-IT' ? 'Srinath' : trainingStudentEditForm.training_category === 'HR' ? 'Mounika' : null,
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
    await loadAdmin({ silent: true })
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
    setDemoSessionForm({ full_name: '', mobile: '', email: '', course_name: 'Java + AI', reference_source: '', demo_date: new Date().toISOString().slice(0, 10), attendance_status: 'Pending', status: 'Interested', notes: '' })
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
 ${sheet('Jobs', ['Company', 'Job Title', 'Location', 'Salary', 'Job Type', 'Openings', 'Status', 'Created Date'], allJobs.map(j => [companyName(j.company_user_id), j.title, j.location, j.salary, j.job_type, j.openings, j.status, dateText(j.created_at)]))}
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
    `${j.title} ${j.company_name} ${j.description || ''}`.toLowerCase().includes(search.toLowerCase()) &&
    (j.location || '').toLowerCase().includes(location.toLowerCase()) &&
    (jobType === 'All' || j.job_type === jobType)
  )

  const siteSearchTerm = siteSearch.trim().toLowerCase()
  const siteSearchResults = siteSearchTerm ? [
    ...courses.map(item => ({ ...item, kind: 'Training', target: 'courses', summary: item.duration })),
    ...collegeServices.map(item => ({ ...item, kind: item.name.toLowerCase().includes('workshop') ? 'Workshop' : 'Internship', target: 'college', summary: item.description || item.duration })),
    ...hiringServices.map(item => ({ ...item, kind: 'Business Service', target: 'services', summary: item.description })),
    ...jobs.filter(item => item.status === 'active').map(item => ({ ...item, name: item.title, kind: 'Job', target: 'services', summary: [item.company_name, item.location, item.job_type, item.description].filter(Boolean).join(' · ') }))
  ].filter(item => `${item.name} ${item.kind} ${item.category || ''} ${item.summary || ''} ${item.company_name || ''} ${item.location || ''}`.toLowerCase().includes(siteSearchTerm)).slice(0, 12) : []

  function Notice() {
    return message
      ? <div className={`apx-notice ${isError ? 'apx-error' : ''}`}>{message}</div>
      : null
  }

  function Header() {
    return (
      <header className="apx-nav apx-clean-nav">
        <button className="apx-clean-brand" type="button" onClick={() => setPage('home')} aria-label="APX WORKS Home">
          <span className="apx-brand-stack">
            <img className="apx-brand-mark" src="/apx-logo.svg" alt="Original APX team and monogram logo" />
            <span className="apx-brand-name">APX WORKS</span>
            <span className="apx-brand-tagline">LET'S WORK TOGETHER</span>
          </span>
        </button>
        <nav className="apx-clean-links" aria-label="Main navigation">
          <button onClick={() => setPage('home')}>Home</button>
          <button onClick={() => setPage('courses')}>Courses</button>
          <button onClick={() => setPage('training')}>Training</button>
          <button onClick={() => setPage('jobs')}>Careers</button>
          <button onClick={() => { setEnquiryForm({ ...enquiryForm, program_name: 'General APX WORKS Enquiry' }); setPage('enquiry') }}>Contact</button>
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
      <div className="apx-grid">
        {courses.map(c => (
          <div className="apx-card" key={c.name}>
            <p className="apx-muted">{c.category} TRAINING</p>
            <h3>{c.name}</h3>
            <p>{c.duration}</p>
            {c.description && <p>{c.description}</p>}
            <p className="apx-muted">100% Placement Assistance with interview preparation, profile support and recruitment coordination.</p>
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
    return (
      <div className="apx-grid">
        {collegeServices.map(c => (
          <div className="apx-card" key={c.name}>
            <p className="apx-muted">{c.category}</p>
            <h3>{c.name}</h3>
            <div className="apx-price">₹{c.fee.toLocaleString('en-IN')}</div>
            <p><b>Duration:</b> {c.duration}</p>
            <p>{c.description}</p>
            <button className="apx-btn" onClick={() => {
              setEnquiryForm({ ...enquiryForm, program_name: c.name })
              setPage('enquiry')
            }}>College Enquiry</button>
          </div>
        ))}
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
            }}>Contact APX WORKS</button>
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
        <p className="apx-muted">Latest hiring requirements shared with APX WORKS. Select a role to send your interest.</p>
        <div className="apx-card apx-grid">
          <input className="apx-input" placeholder="Search job title, skill or company" value={search} onChange={e => setSearch(e.target.value)} />
          <input className="apx-input" placeholder="Location" value={location} onChange={e => setLocation(e.target.value)} />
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
        )) : <div className="apx-card apx-empty">No matching company openings. Try another search.</div>}
        {filteredJobs.length > 0 && <>
          <h3>Other Active Jobs</h3>
          {filteredJobs.map(j => {
            const descriptionParts = String(j.description || '').split(/(?=(?:Position|Company Name|Work Mode|Training Duration|Working Hours|Salary During Training|After Training|Eligibility|Required Skills|Roles & Responsibilities|Responsibilities|Benefits)\\s*:)/i).filter(Boolean)
            const hasStructuredDescription = descriptionParts.some(part => /^(Position|Work Mode|Training Duration|Working Hours|Salary During Training|After Training|Eligibility|Required Skills|Roles & Responsibilities|Responsibilities|Benefits)\\s*:/i.test(part))
            return (
              <article className="apx-card apx-job-card" key={j.id}>
                <div className="apx-job-card-top">
                  <span className="apx-job-type">{j.job_type || 'Job Opportunity'}</span>
                  <span className="apx-job-location">{j.location || 'Location not specified'}</span>
                </div>
                <h3 className="apx-job-title">{j.title}</h3>
                <p className="apx-job-company">Company Name: Confidential</p>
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
        </>}
      </section>
    )
  }

  function AuthPage() {
    const isStaffSetup = authMode === 'staff-setup'
    const isCoordinatorReset = authMode === 'coordinator-reset'
    const isCoordinatorForgot = authMode === 'coordinator-forgot'
    const isStaffLogin = authMode === 'staff-login'
    const isCoordinatorLogin = authMode === 'coordinator-login'
    const isEmployeeArea = isStaffSetup || isStaffLogin
    if (isCoordinatorReset) return (
      <div className="apx-card" style={{ maxWidth: 530, margin: '30px auto' }}>
        <h2>Set New Coordinator Password</h2>
        <p className="apx-muted">Email verification complete. Create a secure password for the coordinator account.</p>
        {Notice()}
        <form onSubmit={saveCoordinatorPassword}>
          <Field label="New Password" value={newPassword} onChange={setNewPassword} type="password" required />
          <Field label="Confirm Password" value={confirmNewPassword} onChange={setConfirmNewPassword} type="password" required />
          <p className="apx-muted">Minimum 8 characters. Both passwords must match.</p>
          <button className="apx-btn" type="submit" disabled={newPassword.length < 8 || newPassword !== confirmNewPassword}>Update Password</button>
        </form>
      </div>
    )
    if (isCoordinatorForgot) return (
      <div className="apx-card" style={{ maxWidth: 530, margin: '30px auto' }}>
        <h2>Reset Coordinator Password</h2>
        <p className="apx-muted">Enter your coordinator email. We will send a secure password reset link.</p>
        {Notice()}
        <form onSubmit={requestCoordinatorPasswordReset}>
          <Field label="Coordinator Email" value={email} onChange={setEmail} type="email" required />
          <button className="apx-btn" type="submit">Send Reset Link</button>
        </form>
        <button type="button" className="apx-btn2" onClick={() => { setAuthMode('coordinator-login'); setPassword('') }}>Back to Coordinator Login</button>
      </div>
    )
    return (
      <div className="apx-card" style={{ maxWidth: 530, margin: '30px auto' }}>
        <h2>{isStaffSetup ? 'APX WORKS Employee Account Setup' : isStaffLogin ? 'APX WORKS Employees Login' : isCoordinatorLogin ? 'APX WORKS Coordinator Login' : 'APX WORKS Company Portal'}</h2>
        <p className="apx-muted">{isStaffSetup ? 'Approved employee email tho first-time password set cheskondi. Employees ki Students Form and Attendance Sheet maatrame access.' : isStaffLogin ? 'APX WORKS employees kosam separate login. Students Form and Attendance Sheet access only.' : isCoordinatorLogin ? 'Authorised WFH Coordinator account tho login avvandi. Coordinator ki assigned enquiries, student follow-ups, demos, attendance and fee updates access.' : 'For APX WORKS authorised admin access only. Candidates and companies can send enquiries without creating an account.'}</p>
        {Notice()}
        <form onSubmit={isStaffSetup ? staffSetup : login}>
          <Field label={isEmployeeArea ? 'Employee Email' : isCoordinatorLogin ? 'Coordinator Email' : 'Admin Email'} value={email} onChange={setEmail} type="email" required />
          <Field label="Password" value={password} onChange={setPassword} type="password" required />
          <button className="apx-btn">{isStaffSetup ? 'Create Employee Login' : isStaffLogin ? 'Employee Login' : isCoordinatorLogin ? 'Coordinator Login' : 'Login & Open Dashboard'}</button>
        </form>
        {isEmployeeArea && <button type="button" className="apx-btn2" onClick={() => { setAuthMode('login'); setEmail(''); setPassword('') }}>Company Portal Login</button>}
        {isCoordinatorLogin && <>
          <button type="button" className="apx-btn2" onClick={() => { setAuthMode('coordinator-forgot'); setEmail('hr@apxworks.onmicrosoft.com'); setPassword(''); setMessage(''); }}>Forgot Password? / Set New Password</button>
          <button type="button" className="apx-btn2" onClick={() => { setAuthMode('login'); setEmail(''); setPassword('') }}>Admin Login</button>
        </>}
      </div>
    )
  }

  function StaffDashboard() {
    const staffBatches = [...new Set(trainingStudents.filter(s => (s.training_category || 'IT') === staffCategoryFilter).map(s => s.batch_name || 'Unassigned'))].sort()
    const visibleStudents = trainingStudents.filter(s => (s.training_category || 'IT') === staffCategoryFilter && (staffBatchFilter === 'All' || (s.batch_name || 'Unassigned') === staffBatchFilter))
    const visibleAttendance = trainingAttendance.filter(a => visibleStudents.some(s => s.id === a.student_id))
    return (
      <section className="apx-section apx-admin-dashboard">
        <h2>APX WORKS — Staff Dashboard</h2>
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
          <div className="apx-tablewrap"><table className="apx-table"><thead><tr><th>S.No.</th><th>Student</th><th>Mobile</th><th>Course</th><th>Batch</th></tr></thead><tbody>{visibleStudents.map((st,i)=><tr key={st.id}><td>{i+1}</td><td>{st.full_name}</td><td>{st.mobile}</td><td>{st.course_name}</td><td>{st.batch_name||'Unassigned'}</td></tr>)}</tbody></table></div>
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

  function EnquiryPage() {
    return (
      <div className="apx-card" style={{ maxWidth: 600, margin: '25px auto' }}>
        <h2>APX WORKS Enquiry Form</h2>
        <p className="apx-muted">Course, internship, workshop, recruitment or company empanelment enquiry.</p>
        {Notice()}
        {(() => {
          const selectedCourse = courses.find(c => c.name === enquiryForm.program_name)
          const isWebsiteService = enquiryForm.program_name === 'Custom Website Development'
          return isWebsiteService ? (
            <div className="apx-card" style={{ background: '#f8fbff', borderColor: '#d2e3fc' }}>
              <h3 style={{ marginTop: 0 }}>Custom Website Development</h3>
              <p>APX WORKS creates websites based on your business or project requirements.</p>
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

  function AdminDashboard() {
    const activeModule = activeAdminModule
    const setActiveModule = setActiveAdminModule
    const moduleTitles = { overview:'HRMS Overview', employees:'Employees', onboarding:'Employee Onboarding', offers:'Offer Letter Management', attendance:'Attendance & Leave', training:'Training Management', enquiries:'Enquiries', placements:'Placements', jobs:'Jobs & Careers', finance:'Payroll & Finance', colleges:'Colleges', empanelment:'Empanelment', reports:'Reports & Analytics', recycle:'Recycling Bin' }
    const openModule = (module) => { setActiveModule(module); window.scrollTo({ top: 0, behavior: 'smooth' }) }
    const todayKey = new Date().toISOString().slice(0, 10)
    const todayAttendance = trainingAttendance.filter(item => item.attendance_date === todayKey)
    const activeJobCount = allJobs.filter(item => item.status === 'active').length
    const activeEmployeeCount = staffEmployees.filter(item => item.employment_status === 'Active').length
    const onLeaveCount = staffEmployees.filter(item => item.employment_status === 'On Leave').length
    const todayPresentCount = todayAttendance.filter(item => item.attendance_status === 'Present').length
    const monthKeys = Array.from({length: 6}, (_, i) => {
      const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - (5 - i))
      return d.toISOString().slice(0, 7)
    })
    const revenueMonths = monthKeys.map(key => ({
      label: new Date(key + '-01T00:00:00').toLocaleDateString('en-IN', {month:'short'}),
      amount: trainingPayments.filter(p => String(p.payment_date || '').slice(0,7) === key).reduce((sum,p) => sum + Number(p.amount || 0), 0)
    }))
    const maxRevenue = Math.max(1, ...revenueMonths.map(m => m.amount))
    const applicationStages = ['Applied','Shortlisted','Interview','Selected','Rejected']
    const applicationCounts = applicationStages.map(stage => ({
      stage, count: adminApplications.filter(a => String(a.status || '').toLowerCase() === stage.toLowerCase()).length
    }))
    const recentActivityItems = [
      ...enquiries.slice(0, 5).map(x => ({key:'enq-'+x.id, title:'New enquiry: '+(x.full_name || x.name || 'Candidate'), detail:x.program_name || x.course_name || 'Course / service enquiry', date:x.created_at})),
      ...adminApplications.slice(0, 5).map(x => ({key:'app-'+x.id, title:'Candidate application updated', detail:x.status || 'Application received', date:x.updated_at || x.created_at})),
      ...trainingActivity.slice(0, 5).map(x => ({key:'act-'+x.id, title:x.action || x.activity_type || 'Training record updated', detail:x.description || x.entity_type || 'APX activity', date:x.changed_at})),
      ...trainingPayments.slice(0, 5).map(x => ({key:'pay-'+x.id, title:'Payment received', detail:'₹'+Number(x.amount || 0).toLocaleString('en-IN'), date:x.payment_date}))
    ].filter(x => x.date).sort((a,b) => new Date(b.date) - new Date(a.date)).slice(0, 8)
    const workforcePie = [
      {label:'Active', value:staffEmployees.filter(x=>x.employment_status==='Active').length, color:'#16a34a'},
      {label:'On Leave', value:staffEmployees.filter(x=>x.employment_status==='On Leave').length, color:'#f59e0b'},
      {label:'Other / Inactive', value:staffEmployees.filter(x=>!['Active','On Leave'].includes(x.employment_status)).length, color:'#94a3b8'}
    ]
    const recruitmentPie = applicationCounts.map((x,i)=>({label:x.stage,value:x.count,color:['#6d3bd1','#2563eb','#0d9488','#16a34a','#e11d48'][i]}))
    const pieBackground = items => {
      const total = items.reduce((sum,item)=>sum+item.value,0)
      if (!total) return 'conic-gradient(#e8edf4 0% 100%)'
      let cursor = 0
      return 'conic-gradient('+items.filter(x=>x.value>0).map(item=>{const start=cursor;cursor+=item.value/total*100;return item.color+' '+start+'% '+cursor+'%'}).join(',')+')'
    }
    return (
      <section className="apx-section apx-admin-dashboard">
        <div className="apx-admin-shell">
          <aside className="apx-admin-sidebar">
            <div className="apx-admin-sidebar-brand"><span className="apx-admin-brand-mark">A</span><span><b>APX WORK’S</b><small>ADMIN WORKSPACE</small></span></div>
            <p className="apx-admin-sidebar-label">WORKSPACE</p>
            {[
              ['Overview','overview'],['Employees','employees'],['Onboarding','onboarding'],['Offer Letters','offers'],
              ['Attendance & Leave','attendance'],['Payroll & Finance','finance'],['Training Management','training'],
              ['Enquiries','enquiries'],['Placements','placements'],['Jobs & Careers','jobs'],['Colleges','colleges'],
              ['Empanelment','empanelment'],['Reports','reports'],['Recycling Bin','recycle']
            ].map(([label,module]) => <button type="button" key={module} className={activeModule===module?'active':''} onClick={() => openModule(module)}>{label}</button>)}
            <div className="apx-admin-sidebar-foot">Secure Admin Access</div>
            <button type="button" className="apx-admin-logout" onClick={logout}>↪ Log out</button>
          </aside>
          <div className="apx-admin-main" id="apx-admin-main" data-active-module={activeModule}>
        <div className="apx-admin-module-title"><div><p className="apx-admin-eyebrow">APX WORK’S WORKSPACE</p><h2>{moduleTitles[activeModule]}</h2></div>{activeModule!=='overview'&&<button type="button" className="apx-admin-back" onClick={()=>openModule('overview')}>← Back to Overview</button>}</div>
        <div className="apx-admin-module-view" data-apx-module="overview">
        <div className="apx-admin-heading">
          <div><p className="apx-admin-eyebrow">BUSINESS OVERVIEW</p><h2>Welcome to APX WORK’S</h2><p className="apx-muted">Your training, recruitment and workforce operations in one place.</p></div>
          <span className="apx-admin-live">Admin Workspace</span>
        </div>
        <p className="apx-muted">Admin: {session?.user?.email}</p>
        {Notice()}
        <div className="apx-card" style={{ marginBottom: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <h3 style={{ margin: '0 0 6px' }}>Coordinator Account</h3>
            <p className="apx-muted" style={{ margin: 0 }}>hr@apxworks.onmicrosoft.com · Separate coordinator access</p>
          </div>
          <button type="button" className="apx-btn" onClick={async () => {
            const { data: account, error: accountError } = await supabase.from('apx_coordinator_accounts')
              .select('email,is_active').eq('email', 'hr@apxworks.onmicrosoft.com').maybeSingle()
            if (accountError || !account?.is_active) {
              notice('Active coordinator account record was not found. Please verify the account first.', true)
              return
            }
            const { error } = await supabase.auth.resetPasswordForEmail(account.email, {
              redirectTo: window.location.origin + '/coordinator?reset=1'
            })
            if (error) notice('Setup email could not be sent: ' + error.message, true)
            else notice('Coordinator password setup link requested. Check the coordinator email inbox.')
          }}>Create / Send Setup Link</button>
        </div>
        <div className="apx-grid">
          {[
            ['Candidates', adminStats.candidates],
            ['Companies', adminStats.companies],
            ['Jobs', adminStats.jobs],
            ['Applications', adminStats.applications],
            ['Course & Service Enquiries', enquiries.length]
          ].map(([label, value]) => (
            <div className="apx-card" key={label}><b>{label}</b><h2>{value}</h2></div>
          ))}
        </div>
        <div className="apx-admin-metric-grid">
          <div className="apx-admin-metric"><span>Total Employees</span><strong>{staffEmployees.length}</strong><small>{activeEmployeeCount} active</small></div>
          <div className="apx-admin-metric"><span>Present Today</span><strong>—</strong><small>Employee attendance setup required</small></div>
          <div className="apx-admin-metric"><span>On Leave</span><strong>{onLeaveCount}</strong><small>Based on employee status</small></div>
          <div className="apx-admin-metric"><span>Active Jobs</span><strong>{activeJobCount}</strong><small>Published opportunities</small></div>
        </div>
        <div className="apx-admin-metric-grid apx-admin-secondary-metrics">
          <div className="apx-admin-metric"><span>Training Students</span><strong>{trainingStudents.length}</strong><small>Across all batches</small></div>
          <div className="apx-admin-metric"><span>Candidates</span><strong>{adminStats.candidates}</strong><small>Registered profiles</small></div>
          <div className="apx-admin-metric"><span>Applications</span><strong>{adminStats.applications}</strong><small>Recruitment pipeline</small></div>
          <div className="apx-admin-metric"><span>New Enquiries</span><strong>{enquiries.length}</strong><small>Course & service enquiries</small></div>
        </div>
        <div className="apx-admin-analytics-grid">
          <div className="apx-admin-overview-panel">
            <h3>Attendance Graph — Training Records</h3>
            <p className="apx-muted">Present vs absent, based on recorded student attendance. Employee check-in tracking is not yet connected.</p>
            <div className="apx-admin-chart-bars">{['Present','Absent','Leave'].map((status,i)=>{const count=trainingAttendance.filter(x=>x.attendance_status===status).length;const max=Math.max(1,...['Present','Absent','Leave'].map(s=>trainingAttendance.filter(x=>x.attendance_status===s).length));return <div className="apx-admin-chart-column" key={status}><b>{count}</b><i style={{height:(count/max*100)+'%'}}/><small>{status}</small></div>})}</div>
          </div>
          <div className="apx-admin-overview-panel">
            <h3>Finance & Revenue — Last 6 Months</h3>
            <p className="apx-muted">Collected training fees from saved payment records.</p>
            <div className="apx-admin-revenue-bars">{revenueMonths.map(m=><div className="apx-admin-revenue-column" key={m.label+m.amount}><b>₹{m.amount.toLocaleString('en-IN')}</b><i style={{height:(m.amount/maxRevenue*100)+'%'}}/><small>{m.label}</small></div>)}</div>
          </div>
          <div className="apx-admin-overview-panel">
            <h3>Leave Overview</h3>
            <div className="apx-admin-leave-number">{onLeaveCount}</div>
            <p className="apx-muted">Employees marked “On Leave”. Leave dates and approval history need a dedicated leave register.</p>
          </div>
          <div className="apx-admin-overview-panel">
            <h3>Recruitment Overview</h3>
            {applicationCounts.map(x=><div className="apx-admin-progress-row" key={x.stage}><span>{x.stage}</span><b>{x.count}</b></div>)}
            {!adminApplications.length&&<p className="apx-muted">No candidate applications recorded yet.</p>}
          </div>
        </div>
        <div className="apx-admin-pie-grid">
          <div className="apx-admin-overview-panel">
            <h3>Recruitment Pipeline — Pie Chart</h3>
            <div className="apx-admin-pie-layout">
              <div className="apx-admin-pie" style={{background:pieBackground(recruitmentPie)}}><div><b>{adminApplications.length}</b><small>Applications</small></div></div>
              <div className="apx-admin-pie-legend">{recruitmentPie.map(x=><div key={x.label}><i style={{background:x.color}}/><span>{x.label}</span><b>{x.value}</b></div>)}</div>
            </div>
          </div>
          <div className="apx-admin-overview-panel">
            <h3>Employee Status — Pie Chart</h3>
            <div className="apx-admin-pie-layout">
              <div className="apx-admin-pie" style={{background:pieBackground(workforcePie)}}><div><b>{staffEmployees.length}</b><small>Employees</small></div></div>
              <div className="apx-admin-pie-legend">{workforcePie.map(x=><div key={x.label}><i style={{background:x.color}}/><span>{x.label}</span><b>{x.value}</b></div>)}</div>
            </div>
          </div>
        </div>
        <div className="apx-admin-overview-panel apx-admin-workforce-chart">
          <h3>Workforce Overview</h3>
          <p className="apx-muted">Employee status distribution from saved employee records.</p>
          {[
            ['Active',staffEmployees.filter(x=>x.employment_status==='Active').length,'#16a34a'],
            ['On Leave',staffEmployees.filter(x=>x.employment_status==='On Leave').length,'#d97706'],
            ['Other / Inactive',staffEmployees.filter(x=>!['Active','On Leave'].includes(x.employment_status)).length,'#64748b']
          ].map(([label,count,color])=><div className="apx-admin-workforce-row" key={label}><div><b>{label}</b><strong>{count}</strong></div><div className="apx-admin-workforce-track"><span style={{width:(Number(count)/Math.max(1,staffEmployees.length)*100)+'%',background:color}}/></div></div>)}
        </div>
        <div className="apx-admin-overview-panels">
          <div className="apx-admin-overview-panel"><h3>Recent Enquiries</h3>{enquiries.slice(0,5).map((item,index)=><div className="apx-admin-activity" key={item.id || index}><span className="apx-admin-activity-dot"/><div><b>{item.full_name || item.name || 'New enquiry'}</b><small>{item.program_name || item.course_name || item.enquiry_type || 'Course / service enquiry'}</small></div></div>)}{!enquiries.length&&<p className="apx-muted">No enquiries recorded yet.</p>}</div>
          <div className="apx-admin-overview-panel"><h3>Recent Activity & Payments</h3>{recentActivityItems.map(item=><div className="apx-admin-activity" key={item.key}><span className="apx-admin-activity-dot"/><div><b>{item.title}</b><small>{item.detail} · {new Date(item.date).toLocaleDateString('en-IN')}</small></div></div>)}{!recentActivityItems.length&&<p className="apx-muted">No recent activity recorded yet.</p>}</div>
        </div>
        </div>
        <div className="apx-admin-category" id="apx-admin-onboarding" data-apx-module="onboarding">
          <h3>Employee Onboarding</h3>
          <p className="apx-muted">New joiner checklist based on saved employee profiles.</p>
          <div className="apx-admin-metric-grid">
            <div className="apx-admin-metric"><span>Total Profiles</span><strong>{staffEmployees.length}</strong></div>
            <div className="apx-admin-metric"><span>Profile Complete</span><strong>{staffEmployees.filter(x=>x.full_name&&x.mobile&&x.email&&x.designation&&x.department&&x.joining_date).length}</strong></div>
            <div className="apx-admin-metric"><span>Details Pending</span><strong>{staffEmployees.filter(x=>!x.mobile||!x.email||!x.designation||!x.department||!x.joining_date).length}</strong></div>
            <div className="apx-admin-metric"><span>Active Employees</span><strong>{activeEmployeeCount}</strong></div>
          </div>
          <div className="apx-tablewrap"><table className="apx-table"><thead><tr><th>Employee</th><th>Department / Role</th><th>Joining Date</th><th>Checklist</th></tr></thead><tbody>
            {staffEmployees.map(emp=>{const missing=[!emp.mobile&&'Mobile',!emp.email&&'Email',!emp.designation&&'Designation',!emp.department&&'Department',!emp.joining_date&&'Joining date'].filter(Boolean);return <tr key={emp.id}><td><b>{emp.full_name}</b></td><td>{emp.department||'—'}<small>{emp.designation||'Role pending'}</small></td><td>{emp.joining_date||'Not set'}</td><td>{missing.length?missing.join(', ') : 'Profile complete'}</td></tr>})}
            {!staffEmployees.length&&<tr><td colSpan="4">No employees yet. Add an employee to begin onboarding.</td></tr>}
          </tbody></table></div>
          <button type="button" className="apx-button" onClick={()=>openModule('employees')}>+ Add Employee</button>
        </div>
        <div className="apx-admin-category" id="apx-admin-offers" data-apx-module="offers">
          <h3>Offer Letter Release</h3>
          <p className="apx-muted">Prepare a print-ready offer draft from an employee record. Verify all details before signing and release.</p>
          <div className="apx-tablewrap"><table className="apx-table"><thead><tr><th>Employee</th><th>Designation</th><th>Monthly Salary</th><th>Joining Date</th><th>Action</th></tr></thead><tbody>
            {staffEmployees.map(emp=><tr key={emp.id}><td><b>{emp.full_name}</b><small>{emp.email||emp.mobile||''}</small></td><td>{emp.designation||'—'}</td><td>₹{Number(emp.monthly_salary||0).toLocaleString('en-IN')}</td><td>{emp.joining_date||'—'}</td><td><button type="button" className="apx-button" onClick={()=>{const w=window.open('','_blank');if(!w)return;w.document.write('<html><head><title>APX WORKS Offer Letter</title></head><body style="font-family:Arial;max-width:760px;margin:50px auto;line-height:1.7"><h1 style="text-align:center;color:#6425a5">APX WORK’S</h1><h2 style="text-align:center">OFFER OF EMPLOYMENT</h2><p>Date: '+new Date().toLocaleDateString('en-IN')+'</p><p>Dear '+String(emp.full_name||'').replace(/[&<>]/g,'')+',</p><p>We are pleased to offer you the position of '+String(emp.designation||'').replace(/[&<>]/g,'')+' in '+String(emp.department||'').replace(/[&<>]/g,'')+'.</p><p>Your joining date is '+String(emp.joining_date||'To be confirmed')+'. Monthly gross salary: ₹'+Number(emp.monthly_salary||0).toLocaleString('en-IN')+'.</p><p>Please confirm your acceptance and complete the onboarding formalities with HR.</p><br><br><p>For APX WORK’S</p><br><p>Authorised Signatory</p><script>window.onload=()=>window.print()</script></body></html>');w.document.close();}}>Preview / Print Offer</button></td></tr>)}
            {!staffEmployees.length&&<tr><td colSpan="5">Add an employee profile before preparing an offer letter.</td></tr>}
          </tbody></table></div>
          <p className="apx-muted">Print-ready draft only. Admin must verify, sign and formally issue the offer.</p>
        </div>
        <div className="apx-admin-category" id="apx-admin-reports" data-apx-module="reports">
          <h3>Reports & Analytics</h3>
          <div className="apx-admin-metric-grid">
            <div className="apx-admin-metric"><span>Employees</span><strong>{staffEmployees.length}</strong></div>
            <div className="apx-admin-metric"><span>Training Students</span><strong>{trainingStudents.length}</strong></div>
            <div className="apx-admin-metric"><span>Applications</span><strong>{adminStats.applications}</strong></div>
            <div className="apx-admin-metric"><span>Enquiries</span><strong>{enquiries.length}</strong></div>
          </div>
          <div className="apx-admin-overview-panel"><h3>Department Distribution</h3>{Array.from(new Set(staffEmployees.map(x=>x.department||'Unassigned'))).map(dept=>{const count=staffEmployees.filter(x=>(x.department||'Unassigned')===dept).length;return <div className="apx-admin-progress-row" key={dept}><span>{dept}</span><b>{count}</b><div><span style={{width:(count/Math.max(1,staffEmployees.length)*100)+'%'}}/></div></div>})}{!staffEmployees.length&&<p className="apx-muted">Employee data will appear here after records are added.</p>}</div>
        </div>
        <div className="apx-admin-category" id="apx-admin-employees" data-apx-module="employees">
          <h3>👥 Staff &amp; Employees</h3>
          <div className="apx-admin-module-grid">
            <details onToggle={(event) => { const card = event.currentTarget; const dashboard = card.closest('.apx-admin-dashboard'); const scrollToCard = () => requestAnimationFrame(() => requestAnimationFrame(() => { const top = card.getBoundingClientRect().top + window.scrollY - 150; window.scrollTo({ top, behavior: 'smooth' }); })); if (card.open) { dashboard?.querySelectorAll('details[open]').forEach(other => { if (other !== card) { other.dataset.autoClosedByAccordion = 'true'; other.open = false; } }); scrollToCard(); } else if (card.dataset.autoClosedByAccordion === 'true') { delete card.dataset.autoClosedByAccordion; } else { scrollToCard(); } }} className="apx-card">
              <summary style={{cursor:'pointer',fontWeight:800,fontSize:18,padding:'4px 0'}}>👤 Employees — {staffEmployees.length} | Add Employee &amp; Salary</summary>
              <div className="apx-grid">
                <div className="apx-card"><b>Total Employees</b><h2>{staffEmployees.length}</h2></div>
                <div className="apx-card"><b>Active Employees</b><h2>{staffEmployees.filter(x=>x.employment_status==='Active').length}</h2></div>
                <div className="apx-card"><b>Monthly Salary Budget</b><h2>₹{staffEmployees.filter(x=>x.employment_status==='Active').reduce((s,x)=>s+Number(x.monthly_salary||0),0).toLocaleString('en-IN')}</h2></div>
                <div className="apx-card"><b>Pending Salaries</b><h2>₹{staffEmployees.filter(x=>x.employment_status==='Active'&&x.salary_status!=='Paid').reduce((s,x)=>s+Number(x.monthly_salary||0),0).toLocaleString('en-IN')}</h2></div>
              </div>
              <h3>Add Employee</h3>
              <form onSubmit={addStaffEmployee}>
                <div className="apx-grid">
                  <Field label="Employee ID (optional)" value={staffEmployeeForm.employee_code} onChange={v=>setStaffEmployeeForm(p=>({...p,employee_code:v}))}/>
                  <Field label="Employee Name" value={staffEmployeeForm.full_name} onChange={v=>setStaffEmployeeForm(p=>({...p,full_name:v}))} required/>
                  <Field label="Mobile" value={staffEmployeeForm.mobile} onChange={v=>setStaffEmployeeForm(p=>({...p,mobile:v}))}/>
                  <Field label="Email" type="email" value={staffEmployeeForm.email} onChange={v=>setStaffEmployeeForm(p=>({...p,email:v}))}/>
                  <Field label="Designation" value={staffEmployeeForm.designation} onChange={v=>setStaffEmployeeForm(p=>({...p,designation:v}))}/>
                  <Field label="Department" value={staffEmployeeForm.department} onChange={v=>setStaffEmployeeForm(p=>({...p,department:v}))}/>
                  <Field label="Joining Date" type="date" value={staffEmployeeForm.joining_date} onChange={v=>setStaffEmployeeForm(p=>({...p,joining_date:v}))}/>
                  <Field label="Duty From" type="time" value={staffEmployeeForm.duty_start_time} onChange={v=>setStaffEmployeeForm(p=>({...p,duty_start_time:v}))}/>
                  <Field label="Duty To" type="time" value={staffEmployeeForm.duty_end_time} onChange={v=>setStaffEmployeeForm(p=>({...p,duty_end_time:v}))}/>
                  <Field label="Daily Working Hours" type="number" value={staffEmployeeForm.hours_per_day} onChange={v=>setStaffEmployeeForm(p=>({...p,hours_per_day:v}))}/>
                  <Field label="Monthly Total Hours (month end)" type="number" value={staffEmployeeForm.total_hours_month} onChange={v=>setStaffEmployeeForm(p=>({...p,total_hours_month:v}))}/>
                  <Field label="Monthly Salary (₹)" type="number" value={staffEmployeeForm.monthly_salary} onChange={v=>setStaffEmployeeForm(p=>({...p,monthly_salary:v}))} required/>
                  <Field label="Salary Month" type="month" value={staffEmployeeForm.salary_month.slice(0,7)} onChange={v=>setStaffEmployeeForm(p=>({...p,salary_month:v+'-01'}))}/>
                  <Field label="Salary Paid Date" type="date" value={staffEmployeeForm.salary_paid_date} onChange={v=>setStaffEmployeeForm(p=>({...p,salary_paid_date:v}))}/>
                  <label className="apx-label">Salary Status<select className="apx-input" value={staffEmployeeForm.salary_status} onChange={e=>setStaffEmployeeForm(p=>({...p,salary_status:e.target.value}))}><option>Pending</option><option>Paid</option><option>Partially Paid</option></select></label>
                  <label className="apx-label">Employment Status<select className="apx-input" value={staffEmployeeForm.employment_status} onChange={e=>setStaffEmployeeForm(p=>({...p,employment_status:e.target.value}))}><option>Active</option><option>On Leave</option><option>Inactive</option></select></label>
                  <label className="apx-label" style={{gridColumn:'1/-1'}}>Notes<textarea className="apx-input" rows="2" value={staffEmployeeForm.notes} onChange={e=>setStaffEmployeeForm(p=>({...p,notes:e.target.value}))}/></label>
                </div>
                <button className="apx-btn" type="submit">Add Employee</button>
              </form>
              <div className="apx-card" style={{marginTop:22}}>
                <h3>🧾 Payslip Management</h3>
                <p className="apx-muted">Create a monthly payslip, save it, and print or save it as PDF. Salary amounts are entered manually by the admin.</p>
                <form onSubmit={createStaffPayslip}>
                  <div className="apx-grid">
                    <label className="apx-label">Employee<select className="apx-input" value={payslipForm.employee_id} onChange={e=>setPayslipForm(p=>({...p,employee_id:e.target.value}))} required><option value="">Select employee</option>{staffEmployees.map(emp=><option key={emp.id} value={emp.id}>{emp.full_name}{emp.employee_code?' · '+emp.employee_code:''}</option>)}</select></label>
                    <Field label="Salary Month" type="month" value={payslipForm.salary_month.slice(0,7)} onChange={v=>setPayslipForm(p=>({...p,salary_month:v+'-01'}))} required/>
                    <Field label="Period From" type="date" value={payslipForm.pay_period_start} onChange={v=>setPayslipForm(p=>({...p,pay_period_start:v}))}/>
                    <Field label="Period To" type="date" value={payslipForm.pay_period_end} onChange={v=>setPayslipForm(p=>({...p,pay_period_end:v}))}/>
                    <Field label="Working Days" type="number" value={payslipForm.working_days} onChange={v=>setPayslipForm(p=>({...p,working_days:v}))}/>
                    <Field label="Paid Days" type="number" value={payslipForm.paid_days} onChange={v=>setPayslipForm(p=>({...p,paid_days:v}))}/>
                    <Field label="Basic Salary (₹)" type="number" value={payslipForm.basic_salary} onChange={v=>setPayslipForm(p=>({...p,basic_salary:v}))} required/>
                    <Field label="Allowances (₹)" type="number" value={payslipForm.allowances} onChange={v=>setPayslipForm(p=>({...p,allowances:v}))}/>
                    <Field label="Deductions (₹)" type="number" value={payslipForm.deductions} onChange={v=>setPayslipForm(p=>({...p,deductions:v}))}/>
                    <Field label="Notes" value={payslipForm.notes} onChange={v=>setPayslipForm(p=>({...p,notes:v}))}/>
                  </div>
                  <p><b>Gross:</b> ₹{(Number(payslipForm.basic_salary||0)+Number(payslipForm.allowances||0)).toLocaleString('en-IN')} &nbsp; <b>Net:</b> ₹{(Number(payslipForm.basic_salary||0)+Number(payslipForm.allowances||0)-Number(payslipForm.deductions||0)).toLocaleString('en-IN')}</p>
                  <button className="apx-btn" type="submit">Create / Update Payslip</button>
                </form>
                <h4>Saved Payslips ({staffPayslips.length})</h4>
                <div className="apx-tablewrap"><table className="apx-table"><thead><tr><th>Employee</th><th>Month</th><th>Gross</th><th>Deductions</th><th>Net Salary</th><th>Actions</th></tr></thead><tbody>
                  {staffPayslips.map(p=><tr key={p.id}><td>{p.employee_name}<br/><small>{p.employee_email||'No email on file'}</small></td><td>{p.salary_month?.slice(0,7)}</td><td>₹{Number(p.gross_salary||0).toLocaleString('en-IN')}</td><td>₹{Number(p.deductions||0).toLocaleString('en-IN')}</td><td><b>₹{Number(p.net_salary||0).toLocaleString('en-IN')}</b></td><td><button type="button" className="apx-btn2" onClick={()=>printStaffPayslip(p)}>Print / Save PDF</button> <button type="button" className="apx-btn2" onClick={()=>notice('Email delivery will be enabled after you configure the sender account.',true)}>Share by Email</button></td></tr>)}
                  {!staffPayslips.length&&<tr><td colSpan="6">No payslips created yet.</td></tr>}
                </tbody></table></div>
                <p className="apx-muted">Email delivery button is ready in the interface; actual sending will be connected after the sender email account is configured.</p>
              </div>
              <h3>Employee Records &amp; Monthly Payroll</h3>
              <div className="apx-tablewrap"><table className="apx-table">
                <thead><tr><th>Employee</th><th>Designation / Department</th><th>Duty Time</th><th>Hours / Day</th><th>Month Total Hours</th><th>Monthly Salary</th><th>Salary Month</th><th>Paid Date</th><th>Salary Status</th><th>Employment</th><th>Update</th></tr></thead>
                <tbody>{staffEmployees.map(emp=><tr key={emp.id}>
                  <td>{emp.full_name}<br/><small>{emp.employee_code||''} {emp.mobile||''}</small></td>
                  <td>{emp.designation||'—'}<br/><small>{emp.department||'—'}</small></td>
                  <td>{emp.duty_start_time?.slice(0,5)||'—'} – {emp.duty_end_time?.slice(0,5)||'—'}</td>
                  <td>{emp.hours_per_day??'—'}</td>
                  <td><input className="apx-input" style={{width:90}} type="number" min="0" value={emp.total_hours_month??0} onChange={e=>setStaffEmployees(prev=>prev.map(x=>x.id===emp.id?{...x,total_hours_month:e.target.value}:x))} onBlur={e=>updateStaffEmployee(emp.id,'total_hours_month',Number(e.target.value))}/></td>
                  <td>₹{Number(emp.monthly_salary||0).toLocaleString('en-IN')}</td>
                  <td>{emp.salary_month?.slice(0,7)||'—'}</td>
                  <td>{emp.salary_paid_date||'—'}</td>
                  <td><select className="apx-input" value={emp.salary_status} onChange={e=>updateStaffEmployee(emp.id,'salary_status',e.target.value)}><option>Pending</option><option>Paid</option><option>Partially Paid</option></select></td>
                  <td><select className="apx-input" value={emp.employment_status} onChange={e=>updateStaffEmployee(emp.id,'employment_status',e.target.value)}><option>Active</option><option>Inactive</option></select></td>
                  <td><button type="button" className="apx-btn2" onClick={()=>updateStaffEmployee(emp.id,'salary_paid_date',new Date().toISOString().slice(0,10))}>Mark Paid Today</button></td>
                </tr>)}</tbody>
              </table></div>
            </details>
          </div>
        </div>
        <div className="apx-card apx-admin-attendance-module" data-apx-module="attendance"><h3>Attendance Overview</h3><p className="apx-muted">Training attendance records summary.</p><div className="apx-admin-metric-grid"><div className="apx-admin-metric"><span>Present</span><strong>{trainingAttendance.filter(x=>x.attendance_status==='Present').length}</strong></div><div className="apx-admin-metric"><span>Absent</span><strong>{trainingAttendance.filter(x=>x.attendance_status==='Absent').length}</strong></div><div className="apx-admin-metric"><span>Leave</span><strong>{trainingAttendance.filter(x=>x.attendance_status==='Leave').length}</strong></div></div><div className="apx-tablewrap"><table className="apx-table"><thead><tr><th>Student</th><th>Date</th><th>Status</th><th>Topic</th></tr></thead><tbody>{trainingAttendance.slice(0,60).map(a=>{const st=trainingStudents.find(x=>x.id===a.student_id)||{};return <tr key={a.id}><td>{st.full_name||'Student'}</td><td>{a.attendance_date}</td><td>{a.attendance_status}</td><td>{a.topic||'—'}</td></tr>})}</tbody></table></div>{!trainingAttendance.length&&<p className="apx-muted">Attendance records inka levu.</p>}</div><div className="apx-card apx-training-management" id="apx-admin-training" data-apx-module="training">
          <h3>APX WORKS — Training Management</h3>
          <p className="apx-muted">Student records, course fees, instalments and attendance. Admission form lo category select chesthe allocation automatic ga set avutundi: Non-IT → Srinath, HR → Mounika, IT → Unassigned.</p>
          
          <details onToggle={(event) => { const card = event.currentTarget; const dashboard = card.closest('.apx-admin-dashboard'); const scrollToCard = () => requestAnimationFrame(() => requestAnimationFrame(() => { const top = card.getBoundingClientRect().top + window.scrollY - 150; window.scrollTo({ top, behavior: 'smooth' }); })); if (card.open) { dashboard?.querySelectorAll('details[open]').forEach(other => { if (other !== card) { other.dataset.autoClosedByAccordion = 'true'; other.open = false; } }); scrollToCard(); } else if (card.dataset.autoClosedByAccordion === 'true') { delete card.dataset.autoClosedByAccordion; } else { scrollToCard(); } }} className="apx-card apx-training-module" style={{ marginTop: 0 }}>
            <summary style={{ cursor: 'pointer', fontWeight: 800, fontSize: 18, padding: '4px 0' }}>👤 Add Student Form — Click to Open</summary>
            <form onSubmit={addTrainingStudent}>
            <div className="apx-grid">
              <Field label="Student Full Name" value={trainingStudentForm.full_name} onChange={v => setTrainingStudentForm(p => ({ ...p, full_name: v }))} required />
              <Field label="Mobile Number" value={trainingStudentForm.mobile} onChange={v => setTrainingStudentForm(p => ({ ...p, mobile: v }))} required />
              <Field label="Email (optional)" type="email" value={trainingStudentForm.email} onChange={v => setTrainingStudentForm(p => ({ ...p, email: v }))} />
              <label className="apx-label">Student Category
                <select className="apx-input" value={trainingStudentForm.training_category} onChange={e => { const category = e.target.value; setTrainingStudentForm(p => ({ ...p, training_category: category, assigned_staff_name: category === 'Non-IT' ? 'Srinath' : category === 'HR' ? 'Mounika' : '', course_name: category === 'IT' ? 'Java + AI' : category === 'HR' ? 'HR Training' : 'Non-IT Training', course_fee: category === 'IT' ? '14999' : category === 'HR' ? '9999' : '9999' })) }}>
                  <option value="IT">IT Students</option><option value="Non-IT">Non-IT Students</option><option value="HR">HR Students</option>
                </select>
              </label>
              <label className="apx-label">Allocation — Staff
                <select className="apx-input" value={trainingStudentForm.assigned_staff_name} onChange={e => setTrainingStudentForm(p => ({ ...p, assigned_staff_name: e.target.value }))}>
                  <option value="">Unassigned</option>
                  {trainingStudentForm.training_category === 'Non-IT' && <option value="Srinath">Srinath</option>}
                  {trainingStudentForm.training_category === 'HR' && <option value="Mounika">Mounika</option>}
                </select>
              </label>
              <label className="apx-label">Course
                <select className="apx-input" value={trainingStudentForm.course_name} onChange={e => { const course = e.target.value; const category = course === 'Java + AI' ? 'IT' : course === 'HR Training' ? 'HR' : 'Non-IT'; setTrainingStudentForm(p => ({ ...p, course_name: course, training_category: category, assigned_staff_name: category === 'Non-IT' ? 'Srinath' : category === 'HR' ? 'Mounika' : '', course_fee: course === 'Java + AI' ? '14999' : course === 'HR Training' ? '9999' : '9999' })) }}>
                  <option>Java + AI</option><option>HR Training</option><option>Non-IT Training</option>
                </select>
              </label>
              <Field label="Total Course Fee (₹)" type="number" value={trainingStudentForm.course_fee} onChange={v => setTrainingStudentForm(p => ({ ...p, course_fee: v }))} required />
              <Field label="Batch Number / Name (e.g. Batch 1)" value={trainingStudentForm.batch_name} onChange={v => setTrainingStudentForm(p => ({ ...p, batch_name: v }))} />
              <Field label="Training Start Date" type="date" value={trainingStudentForm.training_start_date} onChange={v => setTrainingStudentForm(p => ({ ...p, training_start_date: v }))} />
              <Field label="Training End Date" type="date" value={trainingStudentForm.training_end_date} onChange={v => setTrainingStudentForm(p => ({ ...p, training_end_date: v }))} />
              <label className="apx-label">Student Status
                <select className="apx-input" value={trainingStudentForm.status} onChange={e => setTrainingStudentForm(p => ({ ...p, status: e.target.value }))}>
                  {['Enquiry','Enrolled','In Training','Completed','On Hold','Withdrawn'].map(v => <option key={v}>{v}</option>)}
                </select>
              </label>
              <Field label="Reference (who referred this student?)" value={trainingStudentForm.reference_source} onChange={v => setTrainingStudentForm(p => ({ ...p, reference_source: v }))} />
              <Field label="Notes (optional)" value={trainingStudentForm.notes} onChange={v => setTrainingStudentForm(p => ({ ...p, notes: v }))} />
            </div>
            <button className="apx-btn" type="submit">Add Training Student</button>
            </form>
          </details>
          <details onToggle={(event) => { const card = event.currentTarget; const dashboard = card.closest('.apx-admin-dashboard'); const scrollToCard = () => requestAnimationFrame(() => requestAnimationFrame(() => { const top = card.getBoundingClientRect().top + window.scrollY - 150; window.scrollTo({ top, behavior: 'smooth' }); })); if (card.open) { dashboard?.querySelectorAll('details[open]').forEach(other => { if (other !== card) { other.dataset.autoClosedByAccordion = 'true'; other.open = false; } }); scrollToCard(); } else if (card.dataset.autoClosedByAccordion === 'true') { delete card.dataset.autoClosedByAccordion; } else { scrollToCard(); } }} className="apx-card apx-training-module" id="apx-admin-training-students" data-apx-module="training">
          <summary style={{ cursor: 'pointer', fontWeight: 800, fontSize: 18, padding: '4px 0' }}>👨‍🎓 Student Records ({trainingStudents.length} Total Students)</summary>
          {['IT', 'Non-IT', 'HR'].map(category => {
            const categoryStudents = trainingStudents.filter(student => (student.training_category || (student.course_name === 'Java + AI' ? 'IT' : student.course_name === 'HR Training' ? 'HR' : 'Non-IT')) === category)
            const batchNames = [...new Set(categoryStudents.map(student => (student.batch_name || '').trim() || 'Unassigned'))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
            const folderPrefix = `${category}::`
            const selectedBatch = selectedTrainingFolder.startsWith(folderPrefix) ? selectedTrainingFolder.slice(folderPrefix.length) : ''
            const batchStudents = selectedBatch ? categoryStudents.filter(student => ((student.batch_name || '').trim() || 'Unassigned') === selectedBatch) : []
            return <div id={`apx-training-category-${category}`} className="apx-card" key={category} style={{ marginTop: 16, scrollMarginTop: 24 }}>
              <h3>{category === 'IT' ? 'IT Students' : category === 'HR' ? 'HR Students' : 'Non-IT Students'} ({categoryStudents.length})</h3>
              {batchNames.length ? <div className="apx-grid">
                {batchNames.map(batchName => {
                  const count = categoryStudents.filter(student => ((student.batch_name || '').trim() || 'Unassigned') === batchName).length
                  const folderKey = `${category}::${batchName}`
                  const isOpen = selectedTrainingFolder === folderKey
                  return <button key={folderKey} type="button" className={isOpen ? 'apx-btn' : 'apx-btn2'} onClick={() => setSelectedTrainingFolder(isOpen ? '' : folderKey)} style={{ minHeight: 54, textAlign: 'left' }}>
                    📁 {batchName} · {count} Students
                  </button>
                })}
              </div> : <p className="apx-muted">No {category} batches yet. Add a student and enter a batch name to create the first folder.</p>}
              {selectedBatch && <div style={{ marginTop: 16 }}>
                <h4>📁 {selectedBatch} — {batchStudents.length} Students</h4>
                <div className="apx-tablewrap"><table className="apx-table apx-training-fee-table">
                  <thead><tr><th>S.No.</th><th>Student</th><th>Mobile</th><th>Course</th><th>Reference</th><th>Assigned Staff</th><th>Fee</th><th>Paid</th><th>Balance</th><th>Status</th><th>Edit</th><th>Delete</th></tr></thead>
                  <tbody>{batchStudents.map((student, studentIndex) => {
                    const paid = trainingPayments.filter(payment => payment.student_id === student.id).reduce((sum, payment) => sum + Number(payment.amount || 0), 0)
                    return <tr key={student.id}>
                      <td>{studentIndex + 1}</td><td>{student.full_name}</td><td>{student.mobile}</td><td>{student.course_name}</td><td>{student.reference_source || '—'}</td>
                      <td><select value={student.assigned_staff_name || ''} onChange={e => updateTrainingStudentAssignment(student.id, e.target.value)}><option value="">Unassigned</option>{category === 'Non-IT' && <option value="Srinath">Srinath</option>}{category === 'HR' && <option value="Mounika">Mounika</option>}</select></td>
                      <td>₹{Number(student.course_fee).toLocaleString('en-IN')}</td><td>₹{paid.toLocaleString('en-IN')}</td>
                      <td>₹{Math.max(0, Number(student.course_fee) - paid).toLocaleString('en-IN')}</td>
                      <td><select value={student.status} onChange={e => updateTrainingStudentStatus(student.id, e.target.value)}>{['Enquiry','Enrolled','In Training','Completed','On Hold','Withdrawn'].map(value => <option key={value}>{value}</option>)}</select></td>
                      <td><button className="apx-btn2" type="button" onClick={() => startEditTrainingStudent(student)}>Edit</button></td>
                      <td><button className="apx-btn2" type="button" onClick={() => moveToRecycleBin('training_students', student.id, `Student: ${student.full_name}`, [{ table: 'training_payments', foreignKey: 'student_id', label: row => `Payment: ${row.amount}` }, { table: 'training_attendance', foreignKey: 'student_id', label: row => `Attendance: ${row.attendance_date}` }])}>Delete</button></td>
                    </tr>
                  })}</tbody>
                </table></div>
                {batchStudents.some(student => student.id === editingTrainingStudent) && <form id="apx-edit-training-student-form" onSubmit={saveTrainingStudentEdit} className="apx-card" style={{ marginTop: 14, border: '1px solid #c90018' }}>
                  <h4>Edit {category} Student Details</h4>
                  <div className="apx-grid">
                    <Field label="Student Full Name" value={trainingStudentEditForm.full_name || ''} onChange={value => setTrainingStudentEditForm(p => ({ ...p, full_name: value }))} required />
                    <Field label="Mobile Number" value={trainingStudentEditForm.mobile || ''} onChange={value => setTrainingStudentEditForm(p => ({ ...p, mobile: value }))} required />
                    <Field label="Email" type="email" value={trainingStudentEditForm.email || ''} onChange={value => setTrainingStudentEditForm(p => ({ ...p, email: value }))} />
                    <label className="apx-label">Student Category
                      <select className="apx-input" value={trainingStudentEditForm.training_category || category} onChange={e => setTrainingStudentEditForm(p => ({ ...p, training_category: e.target.value }))}>
                        <option value="IT">IT Students</option><option value="Non-IT">Non-IT Students</option><option value="HR">HR Students</option>
                      </select>
                    </label>
                    <Field label="Course Name" value={trainingStudentEditForm.course_name || ''} onChange={value => setTrainingStudentEditForm(p => ({ ...p, course_name: value }))} required />
                    <Field label="Total Course Fee (₹)" type="number" value={trainingStudentEditForm.course_fee || ''} onChange={value => setTrainingStudentEditForm(p => ({ ...p, course_fee: value }))} required />
                    <Field label="Batch Number / Name" value={trainingStudentEditForm.batch_name || ''} onChange={value => setTrainingStudentEditForm(p => ({ ...p, batch_name: value }))} />
                    <Field label="Training Start Date" type="date" value={trainingStudentEditForm.training_start_date || ''} onChange={value => setTrainingStudentEditForm(p => ({ ...p, training_start_date: value }))} />
                    <Field label="Training End Date" type="date" value={trainingStudentEditForm.training_end_date || ''} onChange={value => setTrainingStudentEditForm(p => ({ ...p, training_end_date: value }))} />
                    <label className="apx-label">Student Status
                      <select className="apx-input" value={trainingStudentEditForm.status || 'Enrolled'} onChange={e => setTrainingStudentEditForm(p => ({ ...p, status: e.target.value }))}>
                        {['Enquiry','Enrolled','In Training','Completed','On Hold','Withdrawn'].map(value => <option key={value}>{value}</option>)}
                      </select>
                    </label>
                    <Field label="Reference" value={trainingStudentEditForm.reference_source || ''} onChange={value => setTrainingStudentEditForm(p => ({ ...p, reference_source: value }))} />
                    <Field label="Notes" value={trainingStudentEditForm.notes || ''} onChange={value => setTrainingStudentEditForm(p => ({ ...p, notes: value }))} />
                  </div>
                  <button className="apx-btn" type="submit">Save Changes</button>
                  <button className="apx-btn2" type="button" onClick={() => { setEditingTrainingStudent(null); setTrainingStudentEditForm({}) }}>Cancel</button>
                </form>}
              </div>}
            </div>
          })}
          </details>
          <details onToggle={(event) => { const card = event.currentTarget; const dashboard = card.closest('.apx-admin-dashboard'); const scrollToCard = () => requestAnimationFrame(() => requestAnimationFrame(() => { const top = card.getBoundingClientRect().top + window.scrollY - 150; window.scrollTo({ top, behavior: 'smooth' }); })); if (card.open) { dashboard?.querySelectorAll('details[open]').forEach(other => { if (other !== card) { other.dataset.autoClosedByAccordion = 'true'; other.open = false; } }); scrollToCard(); } else if (card.dataset.autoClosedByAccordion === 'true') { delete card.dataset.autoClosedByAccordion; } else { scrollToCard(); } }} className="apx-card apx-training-module">
          <summary style={{ cursor: 'pointer', fontWeight: 800, fontSize: 18, padding: '4px 0' }}>💳 Record Course Fee Instalment</summary>
          <form onSubmit={addTrainingPayment}>
            <div className="apx-grid">
              <label className="apx-label">Student
                <select className="apx-input" value={trainingPaymentForm.student_id} onChange={e => setTrainingPaymentForm(p => ({ ...p, student_id: e.target.value }))} required>
                  <option value="">Select student</option>{trainingStudents.map(t => <option key={t.id} value={t.id}>{t.full_name} — {t.course_name}</option>)}
                </select>
              </label>
              <Field label="Amount Paid (₹)" type="number" value={trainingPaymentForm.amount} onChange={v => setTrainingPaymentForm(p => ({ ...p, amount: v }))} required />
              <Field label="Payment Date" type="date" value={trainingPaymentForm.payment_date} onChange={v => setTrainingPaymentForm(p => ({ ...p, payment_date: v }))} />
              <label className="apx-label">Payment Method
                <select className="apx-input" value={trainingPaymentForm.payment_method} onChange={e => setTrainingPaymentForm(p => ({ ...p, payment_method: e.target.value }))}>
                  {['UPI','Cash','Bank Transfer','Other'].map(v => <option key={v}>{v}</option>)}
                </select>
              </label>
              <Field label="Instalment Number" type="number" value={trainingPaymentForm.installment_no} onChange={v => setTrainingPaymentForm(p => ({ ...p, installment_no: v }))} />
              <Field label="UPI / Transaction Reference" value={trainingPaymentForm.reference_no} onChange={v => setTrainingPaymentForm(p => ({ ...p, reference_no: v }))} />
            </div>
            <button className="apx-btn" type="submit" disabled={!trainingStudents.length}>Save Payment</button>
          </form>
          </details>
          <details onToggle={(event) => { const card = event.currentTarget; const dashboard = card.closest('.apx-admin-dashboard'); const scrollToCard = () => requestAnimationFrame(() => requestAnimationFrame(() => { const top = card.getBoundingClientRect().top + window.scrollY - 150; window.scrollTo({ top, behavior: 'smooth' }); })); if (card.open) { dashboard?.querySelectorAll('details[open]').forEach(other => { if (other !== card) { other.dataset.autoClosedByAccordion = 'true'; other.open = false; } }); scrollToCard(); } else if (card.dataset.autoClosedByAccordion === 'true') { delete card.dataset.autoClosedByAccordion; } else { scrollToCard(); } }} className="apx-card apx-training-module">
          <summary style={{ cursor: 'pointer', fontWeight: 800, fontSize: 18, padding: '4px 0' }}>🗓️ Training Attendance</summary>
          <form onSubmit={addTrainingAttendance}>
            <div className="apx-grid">
              <label className="apx-label">Student
                <select className="apx-input" value={trainingAttendanceForm.student_id} onChange={e => setTrainingAttendanceForm(p => ({ ...p, student_id: e.target.value }))} required>
                  <option value="">Select student</option>{trainingStudents.map(t => <option key={t.id} value={t.id}>{t.full_name} — {t.course_name}</option>)}
                </select>
              </label>
              <Field label="Attendance Date" type="date" value={trainingAttendanceForm.attendance_date} onChange={v => setTrainingAttendanceForm(p => ({ ...p, attendance_date: v }))} required />
              <label className="apx-label">Attendance
                <select className="apx-input" value={trainingAttendanceForm.attendance_status} onChange={e => setTrainingAttendanceForm(p => ({ ...p, attendance_status: e.target.value }))}>
                  {['Present','Absent','Leave'].map(v => <option key={v}>{v}</option>)}
                </select>
              </label>
              <Field label="Topic / Session" value={trainingAttendanceForm.topic} onChange={v => setTrainingAttendanceForm(p => ({ ...p, topic: v }))} />
            </div>
            <button className="apx-btn" type="submit" disabled={!trainingStudents.length}>Save Attendance</button>
          </form>
          </details>
          <details onToggle={(event) => { const card = event.currentTarget; const dashboard = card.closest('.apx-admin-dashboard'); const scrollToCard = () => requestAnimationFrame(() => requestAnimationFrame(() => { const top = card.getBoundingClientRect().top + window.scrollY - 150; window.scrollTo({ top, behavior: 'smooth' }); })); if (card.open) { dashboard?.querySelectorAll('details[open]').forEach(other => { if (other !== card) { other.dataset.autoClosedByAccordion = 'true'; other.open = false; } }); scrollToCard(); } else if (card.dataset.autoClosedByAccordion === 'true') { delete card.dataset.autoClosedByAccordion; } else { scrollToCard(); } }} className="apx-card apx-training-module">
          <summary style={{ cursor: 'pointer', fontWeight: 800, fontSize: 18, padding: '4px 0' }}>📋 Recent Attendance ({trainingAttendance.length})</summary>
          <div className="apx-tablewrap">
            <table className="apx-table">
              <thead><tr><th>Student</th><th>Date</th><th>Status</th><th>Topic</th><th>Action</th></tr></thead>
              <tbody>{trainingAttendance.slice(0, 30).map(a => {
                const t = trainingStudents.find(x => x.id === a.student_id) || {}
                return <tr key={a.id}><td>{t.full_name || 'Student'}</td><td>{a.attendance_date}</td><td>{a.attendance_status}</td><td>{a.topic || '—'}</td><td><button className="apx-btn2" type="button" onClick={() => moveToRecycleBin('training_attendance', a.id, `Attendance: ${t.full_name || 'Student'} ${a.attendance_date}`)}>Delete</button></td></tr>
              })}</tbody>
            </table>
          </div>
          </details>
          <details onToggle={(event) => { const card = event.currentTarget; const dashboard = card.closest('.apx-admin-dashboard'); const scrollToCard = () => requestAnimationFrame(() => requestAnimationFrame(() => { const top = card.getBoundingClientRect().top + window.scrollY - 150; window.scrollTo({ top, behavior: 'smooth' }); })); if (card.open) { dashboard?.querySelectorAll('details[open]').forEach(other => { if (other !== card) { other.dataset.autoClosedByAccordion = 'true'; other.open = false; } }); scrollToCard(); } else if (card.dataset.autoClosedByAccordion === 'true') { delete card.dataset.autoClosedByAccordion; } else { scrollToCard(); } }} className="apx-card" style={{ marginTop: 20, border: '1px solid #3b82f6' }}>
            <summary style={{ cursor: 'pointer', fontWeight: 800, fontSize: 18, padding: '4px 0' }}>🎥 Demo Sessions ({demoSessions.length}) — Click to Open</summary>
            <p className="apx-muted">Attended: {demoSessions.filter(item => item.attendance_status === 'Attended').length} · Absent: {demoSessions.filter(item => item.attendance_status === 'Absent').length} · Pending: {demoSessions.filter(item => item.attendance_status === 'Pending').length}</p>
            <form onSubmit={addDemoSession}>
              <div className="apx-grid">
                <Field label="Student Name" value={demoSessionForm.full_name} onChange={v => setDemoSessionForm(p => ({ ...p, full_name: v }))} required />
                <Field label="Mobile Number" value={demoSessionForm.mobile} onChange={v => setDemoSessionForm(p => ({ ...p, mobile: v }))} required />
                <Field label="Email (optional)" type="email" value={demoSessionForm.email} onChange={v => setDemoSessionForm(p => ({ ...p, email: v }))} />
                <label className="apx-label">Course
                  <select className="apx-input" value={demoSessionForm.course_name} onChange={e => setDemoSessionForm(p => ({ ...p, course_name: e.target.value }))}>
                    <option>Java + AI</option><option>Non-IT Training</option><option>HR Training</option>
                  </select>
                </label>
                <Field label="Reference" value={demoSessionForm.reference_source} onChange={v => setDemoSessionForm(p => ({ ...p, reference_source: v }))} />
                <Field label="Demo Date" type="date" value={demoSessionForm.demo_date} onChange={v => setDemoSessionForm(p => ({ ...p, demo_date: v }))} required />
                <label className="apx-label">Attendance
                  <select className="apx-input" value={demoSessionForm.attendance_status} onChange={e => setDemoSessionForm(p => ({ ...p, attendance_status: e.target.value }))}>
                    <option>Pending</option><option>Attended</option><option>Absent</option>
                  </select>
                </label>
                <label className="apx-label">Demo Status
                  <select className="apx-input" value={demoSessionForm.status} onChange={e => setDemoSessionForm(p => ({ ...p, status: e.target.value }))}>
                    <option>Interested</option><option>Joined</option><option>Not Interested</option><option>Follow Up</option>
                  </select>
                </label>
              </div>
              <button className="apx-btn" type="submit">Save Demo Session</button>
            </form>
            <div className="apx-tablewrap" style={{ marginTop: 14 }}><table className="apx-table">
              <thead><tr><th>Student</th><th>Mobile</th><th>Course</th><th>Reference</th><th>Date</th><th>Attendance</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>{demoSessions.map(item => <tr key={item.id}><td>{item.full_name}</td><td>{item.mobile}</td><td>{item.course_name}</td><td>{item.reference_source || '—'}</td><td>{item.demo_date}</td><td>{item.attendance_status}</td><td>{item.status}</td><td><button className="apx-btn2" type="button" onClick={() => moveToRecycleBin('apx_demo_sessions', item.id, `Demo: ${item.full_name}`)}>Delete</button></td></tr>)}</tbody>
            </table></div>
          </details>
  
        
          <details id="apx-admin-enquiries" data-apx-module="enquiries" onToggle={(event) => { const card = event.currentTarget; const dashboard = card.closest('.apx-admin-dashboard'); const scrollToCard = () => requestAnimationFrame(() => requestAnimationFrame(() => { const top = card.getBoundingClientRect().top + window.scrollY - 150; window.scrollTo({ top, behavior: 'smooth' }); })); if (card.open) { dashboard?.querySelectorAll('details[open]').forEach(other => { if (other !== card) { other.dataset.autoClosedByAccordion = 'true'; other.open = false; } }); scrollToCard(); } else if (card.dataset.autoClosedByAccordion === 'true') { delete card.dataset.autoClosedByAccordion; } else { scrollToCard(); } }} className="apx-card apx-training-module">
          <summary style={{ cursor: 'pointer', fontWeight: 800, fontSize: 18, padding: '4px 0' }}>📩 Course, Internship, Workshop & Business Enquiries — Click to Open</summary>
          <button className="apx-btn" onClick={downloadExcel}>Download Excel (.xls)</button>
          <button className="apx-btn2" onClick={loadAdmin} disabled={adminLoading} aria-live="polite">
            {adminLoading ? 'Refreshing…' : 'Refresh Dashboard'}
          </button>
          {adminLoading && <p className="apx-muted" role="status">Latest dashboard data load avuthondi…</p>}
          <div className="apx-tablewrap">
            <table className="apx-table">
              <thead><tr>{['Name', 'Mobile', 'Email', 'Enquiry', 'Qualification', 'Status', 'Update / Delete'].map(x => <th key={x}>{x}</th>)}</tr></thead>
              <tbody>
                {enquiries.map(e => (
                  <tr key={e.id}>
                    <td>{e.full_name}</td><td>{e.mobile}</td><td>{e.email}</td><td>{e.program_name}</td><td>{e.qualification}</td><td>{e.status}</td>
                    <td><select value={e.status} onChange={ev => updateEnquiry(e.id, ev.target.value)}><option>New</option><option>Contacted</option><option>Joined</option></select><button className="apx-btn2" style={{ background: '#b3261e', color: '#fff' }} onClick={() => deleteEnquiry(e.id, e.full_name)}>Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
        </div>
        <div className="apx-admin-category" id="apx-admin-placements" data-apx-module="placements">
          <h3>🏆 Placements</h3>
          <div className="apx-admin-module-grid">
            <details onToggle={(event) => { const card = event.currentTarget; const dashboard = card.closest('.apx-admin-dashboard'); const scrollToCard = () => requestAnimationFrame(() => requestAnimationFrame(() => { const top = card.getBoundingClientRect().top + window.scrollY - 150; window.scrollTo({ top, behavior: 'smooth' }); })); if (card.open) { dashboard?.querySelectorAll('details[open]').forEach(other => { if (other !== card) { other.dataset.autoClosedByAccordion = 'true'; other.open = false; } }); scrollToCard(); } else if (card.dataset.autoClosedByAccordion === 'true') { delete card.dataset.autoClosedByAccordion; } else { scrollToCard(); } }} className="apx-card" style={{ marginBottom: 18 }}>
            <summary style={{ cursor: 'pointer', fontWeight: 800, fontSize: 18, padding: '4px 0' }}>🎓 Batch Placement Management ({trainingBatches.length})</summary>
            <p className="apx-muted">Add placement company and annual package for each IT or Non-IT batch. Existing student records remain unchanged.</p>
            <form onSubmit={addTrainingBatch}>
              <div className="apx-grid">
                <label className="apx-label">Batch Category
                  <select className="apx-input" value={trainingBatchForm.category} onChange={e => setTrainingBatchForm(p => ({ ...p, category: e.target.value }))}>
                    <option value="IT">IT</option><option value="Non-IT">Non-IT</option>
                  </select>
                </label>
                <Field label="Batch Name / Number" value={trainingBatchForm.batch_name} onChange={v => setTrainingBatchForm(p => ({ ...p, batch_name: v }))} required />
                <Field label="Student Name" value={trainingBatchForm.student_name} onChange={v => setTrainingBatchForm(p => ({ ...p, student_name: v }))} required />
                <Field label="Experience" value={trainingBatchForm.experience} onChange={v => setTrainingBatchForm(p => ({ ...p, experience: v }))} placeholder="e.g. Fresher / 2 Years" />
                <Field label="Placed Company Name" value={trainingBatchForm.company_name} onChange={v => setTrainingBatchForm(p => ({ ...p, company_name: v }))} required />
                <Field label="Package (LPA)" type="number" value={trainingBatchForm.package_lpa} onChange={v => setTrainingBatchForm(p => ({ ...p, package_lpa: v }))} required />
                <Field label="Reference Name" value={trainingBatchForm.reference_name} onChange={v => setTrainingBatchForm(p => ({ ...p, reference_name: v }))} />
                <Field label="Number of Interviews" type="number" value={trainingBatchForm.interview_count} onChange={v => setTrainingBatchForm(p => ({ ...p, interview_count: v }))} required />
              </div>
              <button className="apx-btn" type="submit">Save Batch Placement</button>
            </form>
            <div className="apx-grid apx-placement-card-grid" style={{ marginTop: 18, gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
              {trainingBatches.map((batch, index) => (
                <article className="apx-card apx-placement-record-card" key={batch.id} style={{ marginBottom: 0, borderTop: '4px solid #1a73e8' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                    <span className="apx-pill">S.No. {index + 1}</span>
                    <span className="apx-pill">{batch.category}</span>
                  </div>
                  <h3 style={{ marginBottom: 6 }}>{batch.student_name || 'Student name not added'}</h3>
                  <p className="apx-muted" style={{ marginTop: 0 }}>{batch.batch_name}</p>
                  <div className="apx-grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
                    <div><span className="apx-muted">Experience</span><div><b>{batch.experience || '—'}</b></div></div>
                    <div><span className="apx-muted">Company</span><div><b>{batch.company_name}</b></div></div>
                    <div><span className="apx-muted">Package</span><div><b>₹{Number(batch.package_lpa).toFixed(2)} LPA</b></div></div>
                    <div><span className="apx-muted">Reference</span><div><b>{batch.reference_name || '—'}</b></div></div>
                    <div><span className="apx-muted">Interviews</span><div><b>{Number(batch.interview_count || 0)}</b></div></div>
                  </div>
                  <button className="apx-btn2" type="button" style={{ marginTop: 14 }} onClick={() => deleteTrainingBatch(batch.id)}>Delete Record</button>
                </article>
              ))}
              {!trainingBatches.length && <div className="apx-card apx-empty">No batch placement records added yet.</div>}
            </div>
          </details>
          </div>
        </div>
        <div className="apx-admin-category" id="apx-admin-jobs" data-apx-module="jobs">
          <h3>💼 Jobs & Careers</h3>
          <div className="apx-admin-module-grid">
            <details onToggle={(event) => { const card = event.currentTarget; const dashboard = card.closest('.apx-admin-dashboard'); const scrollToCard = () => requestAnimationFrame(() => requestAnimationFrame(() => { const top = card.getBoundingClientRect().top + window.scrollY - 150; window.scrollTo({ top, behavior: 'smooth' }); })); if (card.open) { dashboard?.querySelectorAll('details[open]').forEach(other => { if (other !== card) { other.dataset.autoClosedByAccordion = 'true'; other.open = false; } }); scrollToCard(); } else if (card.dataset.autoClosedByAccordion === 'true') { delete card.dataset.autoClosedByAccordion; } else { scrollToCard(); } }} className="apx-card">
          <summary style={{ cursor: 'pointer', fontWeight: 800, fontSize: 18, padding: '4px 0' }}>💼 Job Approval Management — Pending ({allJobs.filter(j => j.status === 'pending').length})</summary>
          <div className="apx-tablewrap"><table className="apx-table">
            <thead><tr><th>Job</th><th>Location</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>{renderJobRows(allJobs.filter(j => j.status === 'pending'))}</tbody>
          </table></div>
        </details>
            <details onToggle={(event) => { const card = event.currentTarget; const dashboard = card.closest('.apx-admin-dashboard'); const scrollToCard = () => requestAnimationFrame(() => requestAnimationFrame(() => { const top = card.getBoundingClientRect().top + window.scrollY - 150; window.scrollTo({ top, behavior: 'smooth' }); })); if (card.open) { dashboard?.querySelectorAll('details[open]').forEach(other => { if (other !== card) { other.dataset.autoClosedByAccordion = 'true'; other.open = false; } }); scrollToCard(); } else if (card.dataset.autoClosedByAccordion === 'true') { delete card.dataset.autoClosedByAccordion; } else { scrollToCard(); } }} className="apx-card">
          <summary style={{ cursor: 'pointer', fontWeight: 800, fontSize: 18, padding: '4px 0' }}>✅ Approved Jobs ({allJobs.filter(j => j.status === 'active').length})</summary>
          <div className="apx-tablewrap"><table className="apx-table">
            <thead><tr><th>Job</th><th>Location</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>{renderJobRows(allJobs.filter(j => j.status === 'active'))}</tbody>
          </table></div>
        </details>
            <details onToggle={(event) => { const card = event.currentTarget; const dashboard = card.closest('.apx-admin-dashboard'); const scrollToCard = () => requestAnimationFrame(() => requestAnimationFrame(() => { const top = card.getBoundingClientRect().top + window.scrollY - 150; window.scrollTo({ top, behavior: 'smooth' }); })); if (card.open) { dashboard?.querySelectorAll('details[open]').forEach(other => { if (other !== card) { other.dataset.autoClosedByAccordion = 'true'; other.open = false; } }); scrollToCard(); } else if (card.dataset.autoClosedByAccordion === 'true') { delete card.dataset.autoClosedByAccordion; } else { scrollToCard(); } }} className="apx-card">
          <summary style={{ cursor: 'pointer', fontWeight: 800, fontSize: 18, padding: '4px 0' }}>🔒 Closed Jobs ({allJobs.filter(j => j.status === 'closed').length})</summary>
          <div className="apx-tablewrap"><table className="apx-table">
            <thead><tr><th>Job</th><th>Location</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>{renderJobRows(allJobs.filter(j => j.status === 'closed'))}</tbody>
          </table></div>
        </details>
            <details onToggle={(event) => { const card = event.currentTarget; const dashboard = card.closest('.apx-admin-dashboard'); const scrollToCard = () => requestAnimationFrame(() => requestAnimationFrame(() => { const top = card.getBoundingClientRect().top + window.scrollY - 150; window.scrollTo({ top, behavior: 'smooth' }); })); if (card.open) { dashboard?.querySelectorAll('details[open]').forEach(other => { if (other !== card) { other.dataset.autoClosedByAccordion = 'true'; other.open = false; } }); scrollToCard(); } else if (card.dataset.autoClosedByAccordion === 'true') { delete card.dataset.autoClosedByAccordion; } else { scrollToCard(); } }} className="apx-card">
          <summary style={{ cursor: 'pointer', fontWeight: 800, fontSize: 18, padding: '4px 0' }}>🏢 Registered Companies — Click to Open</summary>
          <div className="apx-tablewrap">
            <table className="apx-table">
              <thead><tr><th>Company</th><th>Contact Person</th><th>Email</th><th>Mobile</th><th>Location</th><th>Action</th></tr></thead>
              <tbody>
                {companies.map(c => (
                  <tr key={c.user_id}><td>{c.company_name}</td><td>{c.contact_person}</td><td>{c.official_email}</td><td>{c.mobile}</td><td>{c.location}</td><td><button className="apx-btn2" type="button" onClick={() => moveToRecycleBin('company_profiles', c.user_id, `Company: ${c.company_name}`, [], 'user_id')}>Delete</button></td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
            <details onToggle={(event) => { const card = event.currentTarget; const dashboard = card.closest('.apx-admin-dashboard'); const scrollToCard = () => requestAnimationFrame(() => requestAnimationFrame(() => { const top = card.getBoundingClientRect().top + window.scrollY - 150; window.scrollTo({ top, behavior: 'smooth' }); })); if (card.open) { dashboard?.querySelectorAll('details[open]').forEach(other => { if (other !== card) { other.dataset.autoClosedByAccordion = 'true'; other.open = false; } }); scrollToCard(); } else if (card.dataset.autoClosedByAccordion === 'true') { delete card.dataset.autoClosedByAccordion; } else { scrollToCard(); } }} className="apx-card">
          <summary style={{ cursor: 'pointer', fontWeight: 800, fontSize: 18, padding: '4px 0' }}>🧑‍💼 APX WORKS Internal Careers ({internalVacancies.length}) — Click to Open</summary>
          <p className="apx-muted">Create and manage vacancies shown only on the APX WORKS internal careers page.</p>
          <form onSubmit={addInternalVacancy}>
            <div className="apx-grid">
              <Field label="Job Title" value={internalVacancyForm.title} onChange={v => setInternalVacancyForm(p => ({ ...p, title: v }))} required />
              <Field label="Department" value={internalVacancyForm.department} onChange={v => setInternalVacancyForm(p => ({ ...p, department: v }))} />
              <label className="apx-label">Employment Type<select className="apx-input" value={internalVacancyForm.employment_type} onChange={e => setInternalVacancyForm(p => ({ ...p, employment_type: e.target.value }))}>{['Full Time','Part Time','Internship','Contract'].map(v => <option key={v}>{v}</option>)}</select></label>
              <Field label="Location" value={internalVacancyForm.location} onChange={v => setInternalVacancyForm(p => ({ ...p, location: v }))} />
              <Field label="Salary / Stipend" value={internalVacancyForm.salary_range} onChange={v => setInternalVacancyForm(p => ({ ...p, salary_range: v }))} />
              <label className="apx-label">Description<textarea className="apx-input" rows="3" value={internalVacancyForm.description} onChange={e => setInternalVacancyForm(p => ({ ...p, description: e.target.value }))} /></label>
              <label className="apx-label">Requirements<textarea className="apx-input" rows="3" value={internalVacancyForm.requirements} onChange={e => setInternalVacancyForm(p => ({ ...p, requirements: e.target.value }))} /></label>
              <label className="apx-label">Initial Status<select className="apx-input" value={internalVacancyForm.status} onChange={e => setInternalVacancyForm(p => ({ ...p, status: e.target.value }))}><option>Open</option><option>Draft</option></select></label>
            </div>
            <button className="apx-btn" type="submit">Add APX WORKS Vacancy</button>
          </form>
          <div className="apx-tablewrap"><table className="apx-table"><thead><tr><th>Position</th><th>Department</th><th>Location</th><th>Status</th><th>Action</th></tr></thead><tbody>
            {internalVacancies.map(item => <tr key={item.id}><td>{item.title}</td><td>{item.department || '—'}</td><td>{item.location || '—'}</td><td><select className="apx-input" style={{ margin: 0 }} value={item.status} onChange={e => updateInternalVacancy(item.id, e.target.value)}>{['Draft','Open','Closed'].map(v => <option key={v}>{v}</option>)}</select></td><td><button className="apx-btn2" type="button" onClick={() => moveToRecycleBin('apx_internal_vacancies', item.id, `APX Vacancy: ${item.title}`)}>Delete</button></td></tr>)}
            {!internalVacancies.length && <tr><td colSpan="5">No APX WORKS vacancies added yet.</td></tr>}
          </tbody></table></div>
        </details>
          </div>
        </div>
        <div className="apx-admin-category apx-finance-protected" id="apx-admin-finance" data-apx-module="finance"
          onContextMenu={event => event.preventDefault()}
          onCopy={event => event.preventDefault()}
          onCut={event => event.preventDefault()}
          onDragStart={event => event.preventDefault()}
          onKeyDown={event => {
            const key = String(event.key || '').toLowerCase()
            if ((event.ctrlKey || event.metaKey) && ['p', 's', 'c', 'x'].includes(key)) event.preventDefault()
          }}>
          <h3>💰 Financial Information</h3>
          <div className="apx-admin-module-grid">
            <details onToggle={(event) => { const card = event.currentTarget; const dashboard = card.closest('.apx-admin-dashboard'); const scrollToCard = () => requestAnimationFrame(() => requestAnimationFrame(() => { const top = card.getBoundingClientRect().top + window.scrollY - 150; window.scrollTo({ top, behavior: 'smooth' }); })); if (card.open) { dashboard?.querySelectorAll('details[open]').forEach(other => { if (other !== card) { other.dataset.autoClosedByAccordion = 'true'; other.open = false; } }); scrollToCard(); } else if (card.dataset.autoClosedByAccordion === 'true') { delete card.dataset.autoClosedByAccordion; } else { scrollToCard(); } }} className="apx-card">
          <summary style={{ cursor: 'pointer', fontWeight: 800, fontSize: 18, padding: '4px 0' }}>💰 APX WORKS — Finance Dashboard · Click to Open</summary>
          <p className="apx-muted">Student fee collection, outstanding balances, monthly revenue and business expenses. Re-enter the finance password after every page refresh.</p>
          {!financeUnlocked ? <>
            <form onSubmit={unlockFinance}>
              <Field label="Finance Password" type="password" value={financePassword} onChange={setFinancePassword} required />
              <button className="apx-btn" type="submit">Unlock Finance Dashboard</button>
            </form>
            <details style={{ marginTop: 16 }}>
              <summary style={{ cursor: 'pointer', fontWeight: 700 }}>Set / Change Finance Password</summary>
              <p className="apx-muted">Use a unique password with at least 10 characters. This is separate from the admin login password.</p>
              <form onSubmit={saveFinancePassword}>
                <Field label="New Finance Password" type="password" value={financeNewPassword} onChange={setFinanceNewPassword} required />
                <Field label="Confirm Finance Password" type="password" value={financeConfirmPassword} onChange={setFinanceConfirmPassword} required />
                <button className="apx-btn2" type="submit">Save Finance Password</button>
              </form>
            </details>
          </> : (() => {
            const totalFees = trainingStudents.reduce((sum, student) => sum + Number(student.course_fee || 0), 0)
            const totalCollected = trainingPayments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0)
            const totalOutstanding = trainingStudents.reduce((sum, student) => {
              const paid = trainingPayments.filter(payment => payment.student_id === student.id).reduce((value, payment) => value + Number(payment.amount || 0), 0)
              return sum + Math.max(0, Number(student.course_fee || 0) - paid)
            }, 0)
            const paidStudents = trainingStudents.filter(student => {
              const paid = trainingPayments.filter(payment => payment.student_id === student.id).reduce((value, payment) => value + Number(payment.amount || 0), 0)
              return paid >= Number(student.course_fee || 0) && Number(student.course_fee || 0) > 0
            }).length
            const pendingStudents = trainingStudents.length - paidStudents
            const totalExpenses = financeExpenses.reduce((sum, expense) => sum + Number(expense.amount || 0), 0)
            const money = value => `₹${Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
            const categoryFinance = ['IT', 'Non-IT', 'HR'].map(category => {
              const students = trainingStudents.filter(student => (student.training_category || (student.course_name === 'Java + AI' ? 'IT' : student.course_name === 'HR Training' ? 'HR' : 'Non-IT')) === category)
              const studentIds = new Set(students.map(student => student.id))
              const payments = trainingPayments.filter(payment => studentIds.has(payment.student_id))
              const batchNames = [...new Set(students.map(student => (student.batch_name || '').trim() || 'Unassigned'))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
              return { category, students, batchNames, fees: students.reduce((sum, student) => sum + Number(student.course_fee || 0), 0), collected: payments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0), batches: batchNames.map(batchName => {
                const batchStudents = students.filter(student => ((student.batch_name || '').trim() || 'Unassigned') === batchName)
                const batchIds = new Set(batchStudents.map(student => student.id))
                const batchPayments = payments.filter(payment => batchIds.has(payment.student_id))
                return { batchName, count: batchStudents.length, fees: batchStudents.reduce((sum, student) => sum + Number(student.course_fee || 0), 0), collected: batchPayments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0) }
              }) }
            })
            const months = Array.from({ length: 6 }, (_, index) => {
              const date = new Date()
              date.setDate(1)
              date.setMonth(date.getMonth() - (5 - index))
              const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
              return {
                key,
                label: date.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }),
                revenue: trainingPayments.filter(payment => String(payment.payment_date || '').slice(0, 7) === key).reduce((sum, payment) => sum + Number(payment.amount || 0), 0),
                expenses: financeExpenses.filter(expense => String(expense.expense_date || '').slice(0, 7) === key).reduce((sum, expense) => sum + Number(expense.amount || 0), 0)
              }
            })
            const maxMonthly = Math.max(1, ...months.flatMap(month => [month.revenue, month.expenses]))
            return <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <span className="apx-pill">Finance unlocked</span>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button className="apx-btn2" onClick={() => setFinanceChangeOpen(value => !value)}>{financeChangeOpen ? 'Cancel Password Change' : 'Change Password'}</button>
                  <button className="apx-btn2" onClick={() => { setFinanceChangeOpen(false); setFinanceUnlocked(false) }}>Lock Finance Dashboard</button>
                </div>
              </div>
              {financeChangeOpen && <div style={{ marginTop: 14, padding: 14, border: '1px solid #ddd', borderRadius: 10 }}>
                <p className="apx-muted">Choose a new finance password (at least 10 characters).</p>
                <form onSubmit={saveFinancePassword}>
                  <Field label="New Finance Password" type="password" value={financeNewPassword} onChange={setFinanceNewPassword} required />
                  <Field label="Confirm Finance Password" type="password" value={financeConfirmPassword} onChange={setFinanceConfirmPassword} required />
                  <button className="apx-btn2" type="submit">Save New Password</button>
                </form>
              </div>}
              <div className="apx-grid" style={{ marginTop: 16 }}>
                {[
                  ['Total Course Fees', money(totalFees)],
                  ['Total Collected', money(totalCollected)],
                  ['Outstanding Balance', money(totalOutstanding)],
                  ['Students Fully Paid', paidStudents],
                  ['Students With Balance', pendingStudents],
                  ['Total Expenses', money(totalExpenses)],
                  ['Net Cash Balance', money(totalCollected - totalExpenses)]
                ].map(([label, value]) => <div className="apx-card" key={label}><b>{label}</b><h2>{value}</h2></div>)}
              </div>
              <h3 style={{ marginTop: 22 }}>Category & Batch-wise Finance</h3>
              <div className="apx-grid">
                {categoryFinance.map(item => <div className="apx-card" key={item.category}>
                  <h3>{item.category === 'HR' ? 'HR Training' : `${item.category} Training`}</h3>
                  <p className="apx-muted">{item.students.length} students · {item.batchNames.length} batches</p>
                  <p><b>Total Fees:</b> {money(item.fees)}</p><p><b>Collected:</b> {money(item.collected)}</p><p><b>Pending:</b> {money(Math.max(0, item.fees - item.collected))}</p>
                  {item.batches.length ? <div className="apx-tablewrap"><table className="apx-table"><thead><tr><th>Batch</th><th>Students</th><th>Fees</th><th>Collected</th><th>Pending</th></tr></thead><tbody>{item.batches.map(batch => <tr key={batch.batchName}><td>{batch.batchName}</td><td>{batch.count}</td><td>{money(batch.fees)}</td><td>{money(batch.collected)}</td><td>{money(Math.max(0, batch.fees - batch.collected))}</td></tr>)}</tbody></table></div> : <p className="apx-muted">No batches yet.</p>}
                </div>)}
              </div>
              <h3 style={{ marginTop: 22 }}>Monthly Revenue & Expenses — Last 6 Months</h3>
              <div className="apx-card">
                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 12 }}>
                  <span><b style={{ color: '#188038' }}>■</b> Revenue</span>
                  <span><b style={{ color: '#c5221f' }}>■</b> Expenses</span>
                </div>
                {months.map(month => <div key={month.key} style={{ marginBottom: 15 }}>
                  <b>{month.label}</b>
                  <div className="apx-muted">Revenue: {money(month.revenue)} · Expenses: {money(month.expenses)}</div>
                  <div style={{ height: 11, background: '#edf0f2', borderRadius: 8, overflow: 'hidden', marginTop: 5 }}>
                    <div style={{ width: `${month.revenue / maxMonthly * 100}%`, height: '100%', background: '#188038', borderRadius: 8 }} />
                  </div>
                  <div style={{ height: 7, background: '#edf0f2', borderRadius: 8, overflow: 'hidden', marginTop: 4 }}>
                    <div style={{ width: `${month.expenses / maxMonthly * 100}%`, height: '100%', background: '#c5221f', borderRadius: 8 }} />
                  </div>
                </div>)}
              </div>
              <h3 style={{ marginTop: 22 }}>Training Staff Allocation &amp; Payouts</h3>
<div className="apx-card" style={{ marginTop: 14 }}>
            <h3>Training Staff Allocation &amp; Per-Student Earnings</h3>
            <p className="apx-muted">Earnings count once per student only after the full course fee is recorded as paid. IT stays unassigned until an IT trainer is added.</p>
            <div className="apx-grid">
              {trainingStaffRates.map(rate => {
                const assigned = trainingStudents.filter(student => student.assigned_staff_name === rate.staff_name && student.training_category === rate.training_category)
                const eligible = assigned.filter(student => trainingPayments.filter(payment => payment.student_id === student.id).reduce((sum, payment) => sum + Number(payment.amount || 0), 0) >= Number(student.course_fee || 0))
                const earned = eligible.length * Number(rate.payout_per_student || 0)
                const staffPayouts = trainingStaffPayouts.filter(payout => payout.staff_name === rate.staff_name)
                const paid = staffPayouts.reduce((sum, payout) => sum + Number(payout.amount_paid || 0), 0)
                const deductions = staffPayouts.reduce((sum, payout) => sum + Number(payout.deductions || 0), 0)
                const pending = Math.max(0, earned - paid - deductions)
                return <div className="apx-card" key={rate.id}>
                  <b>{rate.staff_name} · {rate.training_category}</b>
                  <p className="apx-muted">{assigned.length} allocated · {eligible.length} fee-confirmed</p>
                  <label className="apx-label">Payout per eligible student (₹)
                    <input className="apx-input" type="number" min="0" step="0.01" value={rate.payout_per_student} onChange={e => setTrainingStaffRates(current => current.map(item => item.id === rate.id ? { ...item, payout_per_student: e.target.value } : item))} />
                  </label>
                  <p><b>Earned: ₹{earned.toLocaleString('en-IN')}</b></p>
                  <p className="apx-muted">Paid ₹{paid.toLocaleString('en-IN')} · Deductions ₹{deductions.toLocaleString('en-IN')}</p>
                  <p><b>Pending: ₹{pending.toLocaleString('en-IN')}</b></p>
                  <button className="apx-btn" type="button" onClick={() => saveTrainingStaffRate(rate)}>Save Rate</button>
                </div>
              })}
            </div>
            <div className="apx-card" style={{ marginTop: 14 }}>
              <h4>Record Staff Payout</h4>
              <form onSubmit={addTrainingStaffPayout}>
                <div className="apx-grid">
                  <label className="apx-label">Staff<select className="apx-input" value={trainingStaffPayoutForm.staff_name} onChange={e => setTrainingStaffPayoutForm(p => ({ ...p, staff_name: e.target.value }))}>{trainingStaffRates.map(rate => <option key={rate.id} value={rate.staff_name}>{rate.staff_name} · {rate.training_category}</option>)}</select></label>
                  <Field label="Salary Month" type="month" value={trainingStaffPayoutForm.salary_month.slice(0,7)} onChange={v => setTrainingStaffPayoutForm(p => ({ ...p, salary_month: v+'-01' }))} required />
                  <Field label="Amount Paid (₹)" type="number" value={trainingStaffPayoutForm.amount_paid} onChange={v => setTrainingStaffPayoutForm(p => ({ ...p, amount_paid: v }))} required />
                  <Field label="Deductions (₹)" type="number" value={trainingStaffPayoutForm.deductions} onChange={v => setTrainingStaffPayoutForm(p => ({ ...p, deductions: v }))} />
                  <Field label="Paid Date" type="date" value={trainingStaffPayoutForm.paid_date} onChange={v => setTrainingStaffPayoutForm(p => ({ ...p, paid_date: v }))} required />
                  <Field label="UPI / Transaction Reference" value={trainingStaffPayoutForm.payment_reference} onChange={v => setTrainingStaffPayoutForm(p => ({ ...p, payment_reference: v }))} />
                </div>
                <button className="apx-btn" type="submit">Save Payout</button>
              </form>
            </div>
            <div className="apx-tablewrap">
              <table className="apx-table">
                <thead><tr><th>Staff</th><th>Salary Month</th><th>Paid Date</th><th>Paid</th><th>Deductions</th><th>Reference</th><th>Payslip</th></tr></thead>
                <tbody>{trainingStaffPayouts.map(payout => <tr key={payout.id}><td>{payout.staff_name}</td><td>{String(payout.salary_month).slice(0,7)}</td><td>{payout.paid_date}</td><td>₹{Number(payout.amount_paid).toLocaleString('en-IN')}</td><td>₹{Number(payout.deductions).toLocaleString('en-IN')}</td><td>{payout.payment_reference || '—'}</td><td><button className="apx-btn2" type="button" onClick={() => window.print()}>Print</button></td></tr>)}</tbody>
              </table>
            </div>
            <p className="apx-muted">Rates are Admin-controlled. Payout defaults are ₹0 until you enter the agreed per-student amount. Fee-confirmed students are counted once; partial instalments do not trigger earnings.</p>
          </div>
              <h3 style={{ marginTop: 22 }}>Record Business Expense</h3>
              <form onSubmit={addFinanceExpense}>
                <div className="apx-grid">
                  <Field label="Expense Date" type="date" value={financeExpenseForm.expense_date} onChange={v => setFinanceExpenseForm(p => ({ ...p, expense_date: v }))} required />
                  <label className="apx-label">Expense Category
                    <select className="apx-input" value={financeExpenseForm.category} onChange={e => setFinanceExpenseForm(p => ({ ...p, category: e.target.value }))}>
                      {['Rent','Salaries','Software / Subscriptions','Marketing','Internet / Utilities','Travel','Training Materials','Other'].map(item => <option key={item}>{item}</option>)}
                    </select>
                  </label>
                  <Field label="Amount (₹)" type="number" value={financeExpenseForm.amount} onChange={v => setFinanceExpenseForm(p => ({ ...p, amount: v }))} required />
                  <Field label="Description" value={financeExpenseForm.description} onChange={v => setFinanceExpenseForm(p => ({ ...p, description: v }))} />
                </div>
                <button className="apx-btn" type="submit">Save Expense</button>
              </form>
              <h3 style={{ marginTop: 22 }}>Recent Business Expenses</h3>
              <div className="apx-tablewrap"><table className="apx-table">
                <thead><tr><th>Date</th><th>Category</th><th>Description</th><th>Amount</th><th>Action</th></tr></thead>
                <tbody>{financeExpenses.slice(0, 30).map(expense => <tr key={expense.id}><td>{expense.expense_date}</td><td>{expense.category}</td><td>{expense.description || '—'}</td><td>{money(expense.amount)}</td><td><button className="apx-btn2" type="button" onClick={() => moveToRecycleBin('apx_finance_expenses', expense.id, `Expense: ${expense.category} ${money(expense.amount)}`)}>Delete</button></td></tr>)}</tbody>
              </table></div>
              <p className="apx-muted">Paid students are those whose recorded payments meet or exceed their course fee. Students with any remaining balance are counted as pending. Monthly figures use payment and expense dates.</p>
            </>
          })()}
        </details>
          </div>
        </div>
        <div className="apx-admin-category" id="apx-admin-colleges" data-apx-module="colleges">
          <h3>🏫 Colleges</h3>
          <div className="apx-admin-module-grid">
            <details onToggle={(event) => { const card = event.currentTarget; const dashboard = card.closest('.apx-admin-dashboard'); const scrollToCard = () => requestAnimationFrame(() => requestAnimationFrame(() => { const top = card.getBoundingClientRect().top + window.scrollY - 150; window.scrollTo({ top, behavior: 'smooth' }); })); if (card.open) { dashboard?.querySelectorAll('details[open]').forEach(other => { if (other !== card) { other.dataset.autoClosedByAccordion = 'true'; other.open = false; } }); scrollToCard(); } else if (card.dataset.autoClosedByAccordion === 'true') { delete card.dataset.autoClosedByAccordion; } else { scrollToCard(); } }} className="apx-card">
          <summary style={{ cursor: 'pointer', fontWeight: 800, fontSize: 18, padding: '4px 0' }}>🎓 College Workshops Management ({colleges.length} Colleges · {collegeWorkshops.length} Programs · {workshopRegistrations.length} Students) — Click to Open</summary>
          <p className="apx-muted">College partnerships, workshop schedules, participant registrations, attendance, payments and certificates. Admin-only records.</p>
          <div className="apx-grid">
            {[
              ['Colleges', colleges.length],
              ['Workshops / Events', collegeWorkshops.length],
              ['Registered Students', workshopRegistrations.length],
              ['Present Students', workshopRegistrations.filter(item => item.attendance_status === 'Present').length]
            ].map(([label, value]) => <div className="apx-card" key={label}><b>{label}</b><h2>{value}</h2></div>)}
          </div>
          <h3>Add College / Institution</h3>
          <form onSubmit={addCollege}>
            <div className="apx-grid">
              <Field label="College / Institution Name" value={collegeForm.college_name} onChange={v => setCollegeForm(p => ({ ...p, college_name: v }))} required />
              <label className="apx-label">Institution Type
                <select className="apx-input" value={collegeForm.college_type} onChange={e => setCollegeForm(p => ({ ...p, college_type: e.target.value }))}>
                  {['Engineering','Degree','MBA / Management','Polytechnic','Junior College','University','Other'].map(v => <option key={v}>{v}</option>)}
                </select>
              </label>
              <Field label="City" value={collegeForm.city} onChange={v => setCollegeForm(p => ({ ...p, city: v }))} />
              <Field label="State" value={collegeForm.state} onChange={v => setCollegeForm(p => ({ ...p, state: v }))} />
              <Field label="Contact Person" value={collegeForm.contact_person} onChange={v => setCollegeForm(p => ({ ...p, contact_person: v }))} />
              <Field label="Contact Mobile" value={collegeForm.contact_mobile} onChange={v => setCollegeForm(p => ({ ...p, contact_mobile: v }))} />
              <Field label="Official Email" type="email" value={collegeForm.contact_email} onChange={v => setCollegeForm(p => ({ ...p, contact_email: v }))} />
              <Field label="Notes" value={collegeForm.notes} onChange={v => setCollegeForm(p => ({ ...p, notes: v }))} />
            </div>
            <button className="apx-btn" type="submit">Add College</button>
          </form>
          <h3 style={{ marginTop: 24 }}>College Directory</h3>
          <div className="apx-tablewrap"><table className="apx-table">
            <thead><tr><th>College</th><th>Type</th><th>City</th><th>Contact</th><th>Mobile</th><th>Status</th></tr></thead>
            <tbody>{colleges.map(item => <tr key={item.id}>
              <td>{item.college_name}</td><td>{item.college_type}</td><td>{item.city || '—'}</td><td>{item.contact_person || '—'}</td><td>{item.contact_mobile || '—'}</td>
              <td><select className="apx-input" style={{ minWidth: 130, margin: 0 }} value={item.status} onChange={e => updateCollegeStatus(item.id, e.target.value)}>{['Prospect','Contacted','Partner','Inactive'].map(v => <option key={v}>{v}</option>)}</select></td>
            </tr>)}</tbody>
          </table></div>
          <h3 style={{ marginTop: 28 }}>Schedule a Workshop / College Event</h3>
          <form onSubmit={addCollegeWorkshop}>
            <div className="apx-grid">
              <label className="apx-label">Select College
                <select className="apx-input" value={collegeWorkshopForm.college_id} onChange={e => setCollegeWorkshopForm(p => ({ ...p, college_id: e.target.value }))} required>
                  <option value="">Choose college</option>{colleges.map(item => <option key={item.id} value={item.id}>{item.college_name}</option>)}
                </select>
              </label>
              <Field label="Workshop / Event Title" value={collegeWorkshopForm.workshop_title} onChange={v => setCollegeWorkshopForm(p => ({ ...p, workshop_title: v }))} required />
              <label className="apx-label">Program Type
                <select className="apx-input" value={collegeWorkshopForm.program_type} onChange={e => setCollegeWorkshopForm(p => ({ ...p, program_type: e.target.value }))}>{['Workshop','Seminar','Guest Lecture','Bootcamp','Internship Orientation'].map(v => <option key={v}>{v}</option>)}</select>
              </label>
              <Field label="Topic / Technology" value={collegeWorkshopForm.topic} onChange={v => setCollegeWorkshopForm(p => ({ ...p, topic: v }))} />
              <Field label="Event Date" type="date" value={collegeWorkshopForm.event_date} onChange={v => setCollegeWorkshopForm(p => ({ ...p, event_date: v }))} required />
              <Field label="Start Time" type="time" value={collegeWorkshopForm.start_time} onChange={v => setCollegeWorkshopForm(p => ({ ...p, start_time: v }))} />
              <Field label="End Time" type="time" value={collegeWorkshopForm.end_time} onChange={v => setCollegeWorkshopForm(p => ({ ...p, end_time: v }))} />
              <label className="apx-label">Mode
                <select className="apx-input" value={collegeWorkshopForm.mode} onChange={e => setCollegeWorkshopForm(p => ({ ...p, mode: e.target.value }))}>{['On Campus','Online','Hybrid'].map(v => <option key={v}>{v}</option>)}</select>
              </label>
              <Field label="Venue / Meeting Link" value={collegeWorkshopForm.venue} onChange={v => setCollegeWorkshopForm(p => ({ ...p, venue: v }))} />
              <Field label="Trainer / Speaker" value={collegeWorkshopForm.trainer_name} onChange={v => setCollegeWorkshopForm(p => ({ ...p, trainer_name: v }))} />
              <Field label="Student Capacity" type="number" value={collegeWorkshopForm.capacity} onChange={v => setCollegeWorkshopForm(p => ({ ...p, capacity: v }))} />
              <Field label="Fee per Student (₹)" type="number" value={collegeWorkshopForm.fee_per_student} onChange={v => setCollegeWorkshopForm(p => ({ ...p, fee_per_student: v }))} />
              <Field label="Notes" value={collegeWorkshopForm.notes} onChange={v => setCollegeWorkshopForm(p => ({ ...p, notes: v }))} />
            </div>
            <button className="apx-btn" type="submit" disabled={!colleges.length}>Create Workshop Schedule</button>
            {!colleges.length && <p className="apx-muted">Add a college first to create its workshop schedule.</p>}
          </form>
          <h3 style={{ marginTop: 24 }}>Workshop Calendar / Event List</h3>
          <div className="apx-tablewrap"><table className="apx-table">
            <thead><tr><th>College</th><th>Program</th><th>Date</th><th>Mode</th><th>Trainer</th><th>Participants</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>{collegeWorkshops.map(item => {
              const college = colleges.find(c => c.id === item.college_id) || {}
              const participants = workshopRegistrations.filter(r => r.workshop_id === item.id).length
              return <tr key={item.id}>
                <td>{college.college_name || 'College'}</td><td><b>{item.workshop_title}</b><div className="apx-muted">{item.program_type}{item.topic ? ' · ' + item.topic : ''}</div></td>
                <td>{item.event_date}{item.start_time ? ' · ' + item.start_time.slice(0,5) : ''}</td><td>{item.mode}</td><td>{item.trainer_name || '—'}</td><td>{participants}{item.capacity ? ' / ' + item.capacity : ''}</td>
                <td><select className="apx-input" style={{ minWidth: 125, margin: 0 }} value={item.status} onChange={e => updateCollegeWorkshopStatus(item.id, e.target.value)}>{['Planned','Confirmed','Completed','Cancelled'].map(v => <option key={v}>{v}</option>)}</select></td>
                <td><button className="apx-btn2" type="button" onClick={() => deleteCollegeWorkshop(item.id, item.workshop_title)}>Delete</button></td>
              </tr>
            })}</tbody>
          </table></div>
          <h3 style={{ marginTop: 28 }}>Register Workshop Participants</h3>
          <form onSubmit={addWorkshopRegistration}>
            <div className="apx-grid">
              <label className="apx-label">Workshop
                <select className="apx-input" value={workshopRegistrationForm.workshop_id} onChange={e => setWorkshopRegistrationForm(p => ({ ...p, workshop_id: e.target.value }))} required>
                  <option value="">Choose workshop</option>{collegeWorkshops.filter(item => item.status !== 'Cancelled').map(item => {
                    const college = colleges.find(c => c.id === item.college_id) || {}
                    return <option key={item.id} value={item.id}>{college.college_name || 'College'} — {item.workshop_title} ({item.event_date})</option>
                  })}
                </select>
              </label>
              <Field label="Student Full Name" value={workshopRegistrationForm.student_name} onChange={v => setWorkshopRegistrationForm(p => ({ ...p, student_name: v }))} required />
              <Field label="Mobile Number" value={workshopRegistrationForm.mobile} onChange={v => setWorkshopRegistrationForm(p => ({ ...p, mobile: v }))} required />
              <Field label="Email (optional)" type="email" value={workshopRegistrationForm.email} onChange={v => setWorkshopRegistrationForm(p => ({ ...p, email: v }))} />
              <Field label="Department / Branch" value={workshopRegistrationForm.department} onChange={v => setWorkshopRegistrationForm(p => ({ ...p, department: v }))} />
              <Field label="Year of Study" value={workshopRegistrationForm.year_of_study} onChange={v => setWorkshopRegistrationForm(p => ({ ...p, year_of_study: v }))} placeholder="e.g. 2nd Year" />
              <label className="apx-label">Registration Status
                <select className="apx-input" value={workshopRegistrationForm.registration_status} onChange={e => setWorkshopRegistrationForm(p => ({ ...p, registration_status: e.target.value }))}>{['Registered','Confirmed','Cancelled'].map(v => <option key={v}>{v}</option>)}</select>
              </label>
              <label className="apx-label">Payment Status
                <select className="apx-input" value={workshopRegistrationForm.payment_status} onChange={e => setWorkshopRegistrationForm(p => ({ ...p, payment_status: e.target.value }))}>{['Not Applicable','Pending','Partial','Paid'].map(v => <option key={v}>{v}</option>)}</select>
              </label>
              <Field label="Amount Paid (₹)" type="number" value={workshopRegistrationForm.amount_paid} onChange={v => setWorkshopRegistrationForm(p => ({ ...p, amount_paid: v }))} />
              <Field label="Notes" value={workshopRegistrationForm.notes} onChange={v => setWorkshopRegistrationForm(p => ({ ...p, notes: v }))} />
            </div>
            <button className="apx-btn" type="submit" disabled={!collegeWorkshops.length}>Register Student</button>
          </form>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginTop: 24 }}>
            <h3 style={{ margin: 0 }}>Student Attendance & Registration Records</h3>
            <button className="apx-btn2" type="button" onClick={exportWorkshopReport}>Export Workshop Report (CSV)</button>
          </div>
          <div className="apx-tablewrap"><table className="apx-table">
            <thead><tr><th>Student</th><th>Mobile</th><th>College / Workshop</th><th>Registration</th><th>Attendance</th><th>Payment</th><th>Certificate</th><th>Action</th></tr></thead>
            <tbody>{workshopRegistrations.map(item => {
              const workshop = collegeWorkshops.find(w => w.id === item.workshop_id) || {}
              const college = colleges.find(c => c.id === workshop.college_id) || {}
              return <tr key={item.id}>
                <td>{item.student_name}<div className="apx-muted">{item.department || ''}{item.year_of_study ? ' · ' + item.year_of_study : ''}</div></td><td>{item.mobile}</td>
                <td>{college.college_name || 'College'}<div className="apx-muted">{workshop.workshop_title || 'Workshop'}</div></td>
                <td><select className="apx-input" style={{ minWidth: 120, margin: 0 }} value={item.registration_status} onChange={e => updateWorkshopRegistration(item.id, { registration_status: e.target.value })}>{['Registered','Confirmed','Cancelled'].map(v => <option key={v}>{v}</option>)}</select></td>
                <td><select className="apx-input" style={{ minWidth: 110, margin: 0 }} value={item.attendance_status} onChange={e => updateWorkshopRegistration(item.id, { attendance_status: e.target.value })}>{['Pending','Present','Absent'].map(v => <option key={v}>{v}</option>)}</select></td>
                <td><select className="apx-input" style={{ minWidth: 125, margin: 0 }} value={item.payment_status} onChange={e => updateWorkshopRegistration(item.id, { payment_status: e.target.value })}>{['Not Applicable','Pending','Partial','Paid'].map(v => <option key={v}>{v}</option>)}</select><div className="apx-muted">₹{Number(item.amount_paid || 0).toLocaleString('en-IN')}</div></td>
                <td><input type="checkbox" checked={Boolean(item.certificate_issued)} onChange={e => updateWorkshopRegistration(item.id, { certificate_issued: e.target.checked })} aria-label={`Certificate issued to ${item.student_name}`} /></td>
                <td><button className="apx-btn2" type="button" onClick={() => moveToRecycleBin('apx_workshop_registrations', item.id, `Workshop participant: ${item.student_name}`)}>Delete</button></td>
              </tr>
            })}</tbody>
          </table></div>
        </details>
          </div>
        </div>
        <div className="apx-admin-category" id="apx-admin-empanelment" data-apx-module="empanelment">
          <h3>🤝 Empanelment</h3>
          <div className="apx-admin-module-grid">
            <details className="apx-card">
              <summary style={{ cursor: 'pointer', fontWeight: 800, fontSize: 18, padding: '4px 0' }}>➕ Add Candidate Submission</summary>
              <p className="apx-muted">Track candidates shared with partner companies for their vacancies.</p>
              <form onSubmit={addCandidateSubmission} className="apx-form-grid">
                <Field label="Candidate Name" value={candidateSubmissionForm.candidate_name} onChange={v => setCandidateSubmissionForm(p => ({ ...p, candidate_name: v }))} required />
                <Field label="Candidate Email" type="email" value={candidateSubmissionForm.email} onChange={v => setCandidateSubmissionForm(p => ({ ...p, email: v }))} />
                <Field label="Mobile Number" value={candidateSubmissionForm.mobile} onChange={v => setCandidateSubmissionForm(p => ({ ...p, mobile: v }))} />
                <Field label="Partner Company" value={candidateSubmissionForm.partner_company} onChange={v => setCandidateSubmissionForm(p => ({ ...p, partner_company: v }))} required placeholder="Company receiving the resume" />
                <Field label="Position Applied" value={candidateSubmissionForm.position_title} onChange={v => setCandidateSubmissionForm(p => ({ ...p, position_title: v }))} required />
                <Field label="Resume Link" value={candidateSubmissionForm.resume_url} onChange={v => setCandidateSubmissionForm(p => ({ ...p, resume_url: v }))} placeholder="Paste Drive / document link" />
                <Field label="Resume Shared Date" type="date" value={candidateSubmissionForm.submitted_on} onChange={v => setCandidateSubmissionForm(p => ({ ...p, submitted_on: v }))} />
                <label className="apx-label">Notes<textarea className="apx-input" rows="2" value={candidateSubmissionForm.notes} onChange={e => setCandidateSubmissionForm(p => ({ ...p, notes: e.target.value }))} /></label>
                <div><button className="apx-btn" type="submit">Save Candidate Submission</button></div>
              </form>
            </details>
            <details className="apx-card">
              <summary style={{ cursor: 'pointer', fontWeight: 800, fontSize: 18, padding: '4px 0' }}>📨 Candidate Submissions ({candidateSubmissions.length})</summary>
              <p className="apx-muted">Update the partner company's feedback, interview progress and joining outcome.</p>
              <div className="apx-tablewrap"><table className="apx-table"><thead><tr><th>Candidate</th><th>Partner Company / Position</th><th>Resume</th><th>Shared Date</th><th>Status</th><th>Company Feedback</th><th>Joining</th></tr></thead><tbody>
                {candidateSubmissions.map(item => <tr key={item.id}>
                  <td><b>{item.candidate_name}</b><div className="apx-muted">{item.email || '—'} · {item.mobile || '—'}</div></td>
                  <td><b>{item.partner_company}</b><div className="apx-muted">{item.position_title}</div></td>
                  <td>{item.resume_url ? <a href={item.resume_url} target="_blank" rel="noreferrer">Open Resume</a> : '—'}</td>
                  <td>{item.submitted_on ? new Date(item.submitted_on + 'T00:00:00').toLocaleDateString('en-IN') : '—'}</td>
                  <td><select className="apx-input" style={{ minWidth: 155, margin: 0 }} value={item.status} onChange={e => updateCandidateSubmission(item.id, { status: e.target.value })}>{['New','Resume Shared','Under Review','Shortlisted','Interview Scheduled','Selected','Rejected','Joined'].map(v => <option key={v}>{v}</option>)}</select></td>
                  <td><input className="apx-input" style={{ minWidth: 150, margin: 0 }} defaultValue={item.company_feedback || ''} placeholder="Add feedback" onBlur={e => { if (e.target.value !== (item.company_feedback || '')) updateCandidateSubmission(item.id, { company_feedback: e.target.value || null }) }} /></td>
                  <td><select className="apx-input" style={{ minWidth: 125, margin: 0 }} value={item.joining_status} onChange={e => updateCandidateSubmission(item.id, { joining_status: e.target.value })}>{['Pending','Joined','Not Joined','On Hold'].map(v => <option key={v}>{v}</option>)}</select></td>
                </tr>)}
                {!candidateSubmissions.length && <tr><td colSpan="7">No candidate submissions added yet.</td></tr>}
              </tbody></table></div>
            </details>
            <details onToggle={(event) => { const card = event.currentTarget; const dashboard = card.closest('.apx-admin-dashboard'); const scrollToCard = () => requestAnimationFrame(() => requestAnimationFrame(() => { const top = card.getBoundingClientRect().top + window.scrollY - 150; window.scrollTo({ top, behavior: 'smooth' }); })); if (card.open) { dashboard?.querySelectorAll('details[open]').forEach(other => { if (other !== card) { other.dataset.autoClosedByAccordion = 'true'; other.open = false; } }); scrollToCard(); } else if (card.dataset.autoClosedByAccordion === 'true') { delete card.dataset.autoClosedByAccordion; } else { scrollToCard(); } }} className="apx-card">
          <summary style={{ cursor: 'pointer', fontWeight: 800, fontSize: 18, padding: '4px 0' }}>🤝 Company Empanelment Requests ({companyEmpanelments.length}) — Click to Open</summary>
          <p className="apx-muted">Review company partner requests and update their approval status.</p>
          <div className="apx-tablewrap"><table className="apx-table"><thead><tr><th>Company</th><th>Contact</th><th>Email</th><th>Mobile</th><th>Industry / Hiring</th><th>Status</th></tr></thead><tbody>
            {companyEmpanelments.map(item => <tr key={item.id}><td>{item.company_name}<div className="apx-muted">{item.website || ''}</div></td><td>{item.contact_person}</td><td>{item.official_email}</td><td>{item.mobile}</td><td>{item.industry || '—'}<div className="apx-muted">{item.hiring_needs || ''}</div></td><td><select className="apx-input" style={{ minWidth: 130, margin: 0 }} value={item.status} onChange={e => updateCompanyEmpanelment(item.id, e.target.value)}>{['Submitted','Under Review','Approved','Rejected'].map(v => <option key={v}>{v}</option>)}</select></td></tr>)}
            {!companyEmpanelments.length && <tr><td colSpan="6">No company empanelment requests yet.</td></tr>}
          </tbody></table></div>
        </details>
          </div>
        </div>
        <div className="apx-admin-category" id="apx-admin-recycle" data-apx-module="recycle">
          <h3>🗑️ Recycling Bin</h3>
          <div className="apx-admin-module-grid">
            <details onToggle={(event) => { const card = event.currentTarget; const dashboard = card.closest('.apx-admin-dashboard'); const scrollToCard = () => requestAnimationFrame(() => requestAnimationFrame(() => { const top = card.getBoundingClientRect().top + window.scrollY - 150; window.scrollTo({ top, behavior: 'smooth' }); })); if (card.open) { dashboard?.querySelectorAll('details[open]').forEach(other => { if (other !== card) { other.dataset.autoClosedByAccordion = 'true'; other.open = false; } }); scrollToCard(); } else if (card.dataset.autoClosedByAccordion === 'true') { delete card.dataset.autoClosedByAccordion; } else { scrollToCard(); } }} className="apx-card">
          <summary style={{ cursor: 'pointer', fontWeight: 800, fontSize: 18, padding: '4px 0' }}>🗑️ Recycle Bin ({recycleBin.length}) — Click to Open</summary>
          <p className="apx-muted">Deleted records stay here until restored or permanently deleted.</p>
          <div className="apx-tablewrap"><table className="apx-table">
            <thead><tr><th>Record</th><th>Original Module</th><th>Deleted On</th><th>Actions</th></tr></thead>
            <tbody>{recycleBin.map(item => <tr key={item.id}><td>{item.display_label || item.source_record_id}</td><td>{item.source_table}</td><td>{new Date(item.deleted_at).toLocaleString('en-IN')}</td><td><button className="apx-btn2" type="button" onClick={() => restoreRecycleRecord(item)}>Restore</button><button className="apx-btn2" type="button" onClick={() => permanentlyDeleteRecycleRecord(item)}>Permanently Delete</button></td></tr>)}</tbody>
          </table></div>
        </details>
          </div>

        </div>
          </div>
        </div>
      </section>
    )
  }

  if (loading) return <div style={{ padding: 40 }}>Loading APX JOBS...</div>

  return (
    <>
      <style>{css}</style>
      <div className="apx-app" data-theme={themeMode} data-festival={festivalTheme.key}>
      {festivalTheme.key === "christmas" && <div className="apx-christmas-snow" aria-hidden="true" />}
      {!(page === 'admin' && role === 'admin') && page !== 'coordinator' && Header()}
      {(festivalTheme.key === 'christmas' || festivalTheme.key === 'new-year') && (
        <section className="apx-festive-banner" aria-label="Christmas and New Year celebration">
          <div className="apx-festive-inner">
            <div className="apx-festive-icons" aria-hidden="true">🎄 ✨ 🎁 🎆</div>
            <h2>{festivalTheme.key === 'christmas' ? 'Merry Christmas & Happy New Year!' : 'Happy New Year!'}</h2>
            <p>{festivalTheme.key === 'christmas' ? 'Warm wishes from APX WORKS • New hopes • New goals • New opportunities' : festivalTheme.message}</p>
            {festivalTheme.key === 'christmas' && (
              <div className="apx-festive-countdown" aria-label="New Year countdown">
                {getNewYearCountdown(countdownNow).map(item => <span key={item.label}><b>{String(item.value).padStart(2, '0')}</b>{item.label}</span>)}
              </div>
            )}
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

      <main className={`apx-main ${page === 'admin' && role === 'admin' ? 'apx-admin-main-layout' : ''}`}>
        {page === 'home' && <>
          <section className="apx-home-hero">
            <div className="apx-home-hero-copy">
              <p className="apx-hero-tag">CAREERS · TRAINING · RECRUITMENT · TECHNOLOGY</p>
              <h1>Building Skills.<br />Connecting Careers.</h1>
              <p>APX WORKS helps people grow through practical training, career opportunities and recruitment services — while helping organisations find the right talent.</p>
              <div className="apx-hero-actions">
                <button className="apx-btn" onClick={() => setPage('courses')}>Explore Courses</button>
                <button className="apx-btn2" onClick={() => setPage('jobs')}>Find Opportunities</button>
              </div>
            </div>
            <div className="apx-home-hero-art" aria-hidden="true">
              <div className="apx-home-orbit apx-home-orbit-one"></div>
              <div className="apx-home-orbit apx-home-orbit-two"></div>
              <div className="apx-home-monogram">A</div>
              <span className="apx-home-dot apx-home-dot-one"></span>
              <span className="apx-home-dot apx-home-dot-two"></span>
            </div>
          </section>

          <section className="apx-home-intro">
            <p className="apx-home-eyebrow">WELCOME TO APX WORKS</p>
            <h2>One partner for learning, hiring and growth.</h2>
            <p>From job-ready training and college programs to recruitment and digital solutions, we bring the right people and opportunities together.</p>
          </section>

          <section className="apx-home-services">
            <div className="apx-home-section-heading">
              <p className="apx-home-eyebrow">WHAT WE DO</p>
              <h2>Solutions that move you forward</h2>
            </div>
            <div className="apx-home-service-grid">
              <article className="apx-home-service">
                <span className="apx-home-service-number">01</span>
                <h3>Training & Development</h3>
                <p>Practical IT and Non-IT programs designed to build confidence and workplace-ready skills.</p>
                <button onClick={() => setPage('training')}>Explore Training <span>→</span></button>
              </article>
              <article className="apx-home-service">
                <span className="apx-home-service-number">02</span>
                <h3>Recruitment & Careers</h3>
                <p>Career opportunities for candidates and hiring support for growing organisations.</p>
                <button onClick={() => setPage('jobs')}>Explore Careers <span>→</span></button>
              </article>
              <article className="apx-home-service">
                <span className="apx-home-service-number">03</span>
                <h3>College Programs</h3>
                <p>Internships, workshops, AI sessions and career-readiness programs for colleges.</p>
                <button onClick={() => setPage('college')}>View College Programs <span>→</span></button>
              </article>
              <article className="apx-home-service">
                <span className="apx-home-service-number">04</span>
                <h3>Business & Digital Services</h3>
                <p>Recruitment partnerships and custom website development shaped around business needs.</p>
                <button onClick={() => setPage('services')}>Discover Services <span>→</span></button>
              </article>
            </div>
          </section>

          <section className="apx-home-about">
            <div>
              <p className="apx-home-eyebrow">WHY APX WORKS</p>
              <h2>Focused on people.<br />Driven by possibilities.</h2>
            </div>
            <div>
              <p>We support students, job seekers, colleges and companies with clear pathways to learn, connect and progress.</p>
              <ul>
                <li>Practical, career-focused learning</li>
                <li>IT and Non-IT recruitment support</li>
                <li>College workshops and internship programs</li>
                <li>Business solutions built around your requirements</li>
              </ul>
            </div>
          </section>

          <section className="apx-home-contact">
            <div>
              <p className="apx-home-eyebrow">LET'S WORK TOGETHER</p>
              <h2>Have a goal in mind?</h2>
              <p>Tell us what you are looking for. Our team will help you find the right next step.</p>
            </div>
            <button className="apx-btn" onClick={() => { setEnquiryForm({ ...enquiryForm, program_name: 'General APX WORKS Enquiry' }); setPage('enquiry') }}>Get in Touch <span>→</span></button>
          </section>
        </>}

        {page === 'thank-you' && (
          <section className="apx-section" style={{ maxWidth: 760, margin: '48px auto', textAlign: 'center' }}>
            <div className="apx-card" style={{ padding: '36px 24px' }}>
              <div aria-hidden="true" style={{ fontSize: 54, marginBottom: 12 }}>✓</div>
              <p className="apx-home-eyebrow">APX WORKS</p>
              <h1>Thank You!</h1>
              <p>Your enquiry has been submitted successfully. Our team will review your details and contact you soon.</p>
              <button className="apx-btn" type="button" onClick={() => setPage('home')}>Back to Home</button>
            </div>
          </section>
        )}

        {page === 'training' && <section className="apx-section apx-training-page">
          <div className="apx-page-intro">
            <p className="apx-home-eyebrow">LEARN WITH APX WORKS</p>
            <h1>Training Programs</h1>
            <p>Explore professional IT and Non-IT training, college internships and practical workshops.</p>
          </div>
          <h2>Professional Courses</h2>
          <p className="apx-muted">Structured programs for students, freshers and working professionals.</p>
          {CourseCards()}
          <h2 style={{ marginTop: 42 }}>College Internships & Workshops</h2>
          <p className="apx-muted">Hands-on learning, technology exposure and career-readiness programs for campus groups.</p>
          {CollegeCards()}
        </section>}
        {page === 'courses' && <section className="apx-section apx-courses-page">
          <div className="apx-page-intro">
            <p className="apx-home-eyebrow">FIND YOUR NEXT SKILL</p>
            <h1>Explore All Courses</h1>
            <p>Choose a course to view details and send an enquiry to APX WORKS.</p>
          </div>
          {CourseCards()}
        </section>}
        {page === 'jobs' && JobList()}

        {page === 'apx-careers' && (
          <section className="apx-section">
            <div className="apx-hero">
              <p className="apx-hero-tag">APX WORKS | INTERNAL CAREERS</p>
              <h1>Build Your Career With APX WORKS</h1>
              <p>Explore job opportunities within APX WORKS. This portal displays APX WORKS openings only; vacancies from other companies are listed separately under Find Jobs.</p>
            </div>
            {internalVacancies.length ? internalVacancies.filter(item => item.status === 'Open').map(item => <div className="apx-card" key={item.id} style={{ maxWidth: 900, margin: '20px auto' }}>
              <h2>{item.title}</h2><p className="apx-muted">{item.department || 'APX WORKS'} · {item.employment_type} · {item.location || 'Location not specified'}</p>
              {item.salary_range && <p><b>Salary / Stipend:</b> {item.salary_range}</p>}
              {item.description && <p>{item.description}</p>}{item.requirements && <p><b>Requirements:</b> {item.requirements}</p>}
              <button className="apx-btn" onClick={() => { setEnquiryForm({ full_name: '', mobile: '', email: '', program_name: `APX WORKS Career: ${item.title}`, qualification: '' }); setPage('enquiry') }}>Apply for this Role</button>
            </div>) : <div className="apx-card" style={{ maxWidth: 760, margin: '24px auto', textAlign: 'center' }}><h2>Current Openings</h2><p>There are no active APX WORKS vacancies at the moment.</p><p className="apx-muted">Please check back later for new openings.</p><button className="apx-btn" onClick={() => { setEnquiryForm({ full_name: '', mobile: '', email: '', program_name: 'APX WORKS Career Interest', qualification: '' }); setPage('enquiry') }}>Register Your Interest</button></div>}
          </section>
        )}

        {page === 'company-empanelment' && (
          <section className="apx-section">
            <div className="apx-hero"><p className="apx-hero-tag">APX WORKS | COMPANY PARTNERS</p><h1>Company Empanelment</h1><p>Register your organisation for recruitment and hiring collaboration with APX WORKS.</p></div>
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
            <h2>College Programs</h2><p>Internships and workshops for colleges and students.</p>
            {CollegeCards()}
            <div className="apx-card"><h3>For Colleges</h3><p>Contact APX WORKS to discuss campus programs, student batches and workshop scheduling.</p>
              <button className="apx-btn" onClick={() => { setEnquiryForm({ ...enquiryForm, program_name: 'College Partnership Enquiry' }); setPage('enquiry') }}>College Partnership Enquiry</button>
            </div>
          </section>
        )}

        {page === 'services' && <section className="apx-section"><h2>APX WORKS Business Services</h2>{HiringCards()}</section>}
        {page === 'enquiry' && EnquiryPage()}
        {page === 'auth' && AuthPage()}

        {page === 'profile-setup' && (
          <div className="apx-card">
            <h2>Complete Your Account Setup</h2>
            <p>Your account is created, but its profile record was not found. Please contact APX WORKS support to complete account setup.</p>
            <button className="apx-btn" onClick={logout}>Logout</button>
          </div>
        )}

        {page === 'candidate' && role === 'candidate' && CandidateDashboard()}
        {page === 'company' && role === 'company' && CompanyDashboard()}
        {page === 'recruiter' && role === 'recruiter' && RecruiterDashboard()}
        {page === 'admin' && role === 'admin' && AdminDashboard()}
        {page === 'staff' && role === 'staff' && StaffDashboard()}
        {page === 'coordinator' && role === 'coordinator' && <CoordinatorPortal session={session} onLogout={logout} />}
        {page === 'coordinator' && role !== 'coordinator' && (
          <div className="apx-card"><h2>Coordinator Access Restricted</h2><p>Authorized APX WORKS coordinator account tho login avvali.</p><button className="apx-btn" onClick={() => { setPage('auth'); setAuthMode('coordinator-login'); setEmail('hr@apxworks.onmicrosoft.com'); setPassword('') }}>Coordinator Login</button></div>
        )}

        {page === 'admin' && role !== 'admin' && (
          <div className="apx-card">
            <h2>Admin Access Restricted</h2>
            <p>Authorized APX admin account tho login avvali.</p>
            <button className="apx-btn" onClick={() => { setPage('auth'); setAuthMode('login') }}>Company Portal</button>
          </div>
        )}
      </main>

      {page !== 'coordinator' && <footer className="apx-footer">
        <div className="apx-footer-brands"><strong className="apx-footer-works">APX WORKS</strong><span className="apx-footer-divider">|</span><strong className="apx-footer-jobs">APX JOBS</strong></div>
        <p>Careers • Training • Internships • Workshops • Recruitment • Company Empanelment</p>
        <p>© {new Date().getFullYear()} APX WORKS. All rights reserved.</p>
      </footer>}
      </div>
    </>
  )
}

export default App
