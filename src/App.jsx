
import { useEffect, useRef, useState } from 'react'
import { supabase } from './supabaseClient'

const ADMIN_EMAIL = 'manjunadh@apxworks.onmicrosoft.com'

const courses = [
  { name: 'Java + AI', fee: 9999, duration: '2 Months Training + 1 Month Mock Interviews', category: 'IT' },
  { name: 'Python & AI', fee: 9999, duration: 'Course duration as per batch', category: 'IT' },
  { name: 'Full Stack Development', fee: 9999, duration: 'Course duration as per batch', category: 'IT' },
  { name: 'Software Testing', fee: 9999, duration: 'Course duration as per batch', category: 'IT' },
  { name: 'HR Training', fee: 9999, duration: '1 Month Online Training', category: 'Non-IT' },
  { name: 'Non-IT Career Training', fee: 9999, duration: '3 Weeks Training', category: 'Non-IT' }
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
  { name: 'College Workshops', fee: 2000, category: 'College Program', duration: 'As per college schedule', description: 'Technology, AI, resume building, interview skills and career guidance workshops.' }
]

const hiringServices = [
  { name: 'Job Placement Assistance', description: 'Candidate sourcing, profile preparation, interview coordination and recruitment support.' },
  { name: 'Company Empanelment', description: 'Onboard companies into the APX WORKS hiring network for recruitment collaboration.' },
  { name: 'Recruitment Services', description: 'Candidate screening, shortlisting, interview coordination and hiring support.' },
  { name: 'Corporate Training', description: 'Customized IT and non-IT training programs for organizations.' }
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
.apx-tablewrap{overflow-x:auto}
.apx-table{width:100%;border-collapse:collapse;font-size:14px}
.apx-table th{background:#f1f3f4;text-align:left;padding:12px;white-space:nowrap}
.apx-table td{padding:12px;border-bottom:1px solid #eceff1}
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

/* APX JOBS — LIGHT SPIDER-MAN THEME */
:root{
  --spider-red:#e62429;
  --spider-blue:#0756a8;
  --spider-text:#172b45;
}
html,body,#root{min-height:100%;background:#fff!important;color:#172b45!important}
body{background:#fff!important;color:#172b45!important}
.apx-nav{
  background:rgba(255,255,255,.97)!important;
  border-bottom:2px solid rgba(230,36,41,.18)!important;
  box-shadow:0 4px 18px rgba(7,40,80,.08)!important
}
.apx-logo,.apx-footer b{
  background:linear-gradient(90deg,#e62429,#0756a8)!important;
  -webkit-background-clip:text!important;background-clip:text!important;color:transparent!important
}
.apx-nav button{background:#fff!important;color:#0756a8!important;border:1px solid #cbd9e8!important}
.apx-nav button:hover{background:#eaf3ff!important}
.apx-main{background:#fff!important;color:#172b45!important}
.apx-hero{
  color:#172b45!important;
  border:1px solid #c8ddf5!important;
  background-color:#f7fbff!important;
  background-image:
    repeating-radial-gradient(circle at 50% 0%,transparent 0 35px,rgba(7,86,168,.10) 36px 37px,transparent 38px 68px),
    repeating-conic-gradient(from 0deg at 50% 0%,transparent 0deg 14deg,rgba(230,36,41,.07) 14.4deg 14.8deg,transparent 15.2deg 30deg),
    linear-gradient(135deg,#fff,#edf5ff 58%,#fff5f5)!important;
  box-shadow:0 10px 30px rgba(7,40,80,.08)!important
}
.apx-hero:before,.apx-hero:after{background:radial-gradient(circle,rgba(230,36,41,.10),rgba(7,86,168,.06) 65%,transparent 70%)!important}
.apx-hero-tag{color:#e62429!important}
.apx-weather{color:#17416c!important;background:rgba(255,255,255,.9)!important;border:1px solid #c8ddf5!important}
.apx-section{
  color:#172b45!important;
  background-image:repeating-radial-gradient(circle at 100% 0%,transparent 0 43px,rgba(7,86,168,.035) 44px 45px,transparent 46px 84px)!important
}
.apx-section h2{color:#102b4c!important}
.apx-card{
  color:#172b45!important;background:#fff!important;
  border:1px solid #dce7f2!important;
  box-shadow:0 5px 18px rgba(7,40,80,.07)!important
}
.apx-card h3,.apx-card b{color:#102b4c!important}
.apx-price{color:#e62429!important}
.apx-muted,.apx-empty{color:#61748a!important}
.apx-pill{color:#0756a8!important;background:#eaf3ff!important;border:1px solid #c8ddf5!important}
.apx-input{color:#172b45!important;background:#fff!important;border:1px solid #cbd9e8!important}
.apx-input::placeholder{color:#8999aa!important}
.apx-label{color:#243d59!important}
.apx-input:focus{border-color:#0756a8!important;box-shadow:0 0 0 3px rgba(7,86,168,.12)!important}
.apx-btn,.apx-btn2{background:#e62429!important;color:#fff!important;border:1px solid #e62429!important}
.apx-btn:hover,.apx-btn2:hover{background:#0756a8!important;border-color:#0756a8!important}
.apx-notice{background:#eaf3ff!important;color:#0756a8!important;border:1px solid #c8ddf5!important}
.apx-error{background:#fff0f0!important;color:#b4232a!important;border:1px solid #f2c4c6!important}
.apx-table th{background:#eaf3ff!important;color:#102b4c!important}
.apx-table td{color:#243d59!important;border-bottom:1px solid #e3ebf3!important}
.apx-table tr:hover td{background:#f5f9ff!important}
.apx-footer{color:#61748a!important;background:#fff!important;border-top:2px solid rgba(230,36,41,.18)!important}


/* Animated Spider-Man web overlay — lightweight CSS only */
.apx-hero{isolation:isolate}
.apx-hero:before{
  content:"";position:absolute;inset:-45%;z-index:0;pointer-events:none;
  width:auto;height:auto;border-radius:0!important;
  background:
    repeating-radial-gradient(circle at 50% 50%,transparent 0 28px,rgba(7,86,168,.17) 29px 30px,transparent 31px 56px),
    repeating-conic-gradient(from 0deg at 50% 50%,transparent 0deg 14deg,rgba(230,36,41,.13) 14.5deg 14.9deg,transparent 15.4deg 30deg);
  animation:apx-web-rotate 42s linear infinite;
  opacity:.8
}
.apx-hero:after{
  content:"";position:absolute;inset:0;z-index:0;pointer-events:none;
  width:auto;height:auto;border-radius:0!important;
  background:linear-gradient(110deg,transparent 35%,rgba(255,255,255,.7) 49%,transparent 63%);
  transform:translateX(-120%);
  animation:apx-web-sweep 7s ease-in-out infinite
}
.apx-hero>*{z-index:1}
.apx-section:not(.apx-card){position:relative}
.apx-section:not(.apx-card)::after{
  content:"";position:absolute;top:0;right:0;width:150px;height:150px;
  pointer-events:none;opacity:.45;
  background:
    repeating-radial-gradient(circle at 100% 0%,transparent 0 17px,rgba(7,86,168,.16) 18px 19px,transparent 20px 34px),
    repeating-conic-gradient(from 0deg at 100% 0%,transparent 0deg 17deg,rgba(230,36,41,.11) 17.5deg 18deg,transparent 18.5deg 36deg);
  animation:apx-web-pulse 5s ease-in-out infinite alternate
}
@keyframes apx-web-rotate{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
@keyframes apx-web-sweep{0%,15%{transform:translateX(-120%);opacity:0}35%{opacity:.8}65%,100%{transform:translateX(120%);opacity:0}}
@keyframes apx-web-pulse{from{opacity:.2;transform:scale(.92)}to{opacity:.55;transform:scale(1.04)}}
@media(prefers-reduced-motion:reduce){
  .apx-hero:before,.apx-hero:after,.apx-section:not(.apx-card)::after{animation:none!important}
}


/* APX JOBS theme switching: system preference by default, manual override available */
.apx-app{min-height:100vh;transition:background .25s ease,color .25s ease}
@media(prefers-color-scheme:dark){
  .apx-app[data-theme="system"]{background:#0b1220;color:#e8eef8}
  .apx-app[data-theme="system"] .apx-nav,
  .apx-app[data-theme="system"] .apx-footer{background:rgba(12,20,34,.97)!important;color:#d7e2f1!important;border-color:#26364d!important}
  .apx-app[data-theme="system"] .apx-main{background:#0b1220!important;color:#e8eef8!important}
  .apx-app[data-theme="system"] .apx-hero{background-color:#111f35!important;background-image:repeating-radial-gradient(circle at 50% 0%,transparent 0 35px,rgba(92,164,255,.16) 36px 37px,transparent 38px 68px),repeating-conic-gradient(from 0deg at 50% 0%,transparent 0deg 14deg,rgba(230,36,41,.14) 14.4deg 14.8deg,transparent 15.2deg 30deg),linear-gradient(135deg,#101b2d,#142b49 58%,#2a1824)!important;color:#f3f7ff!important;border-color:#314966!important}
  .apx-app[data-theme="system"] .apx-card{background:#121e30!important;color:#e8eef8!important;border-color:#2b3c54!important;box-shadow:0 5px 20px rgba(0,0,0,.24)!important}
  .apx-app[data-theme="system"] .apx-card h3,.apx-app[data-theme="system"] .apx-card b,.apx-app[data-theme="system"] .apx-section h2{color:#f3f7ff!important}
  .apx-app[data-theme="system"] .apx-muted,.apx-app[data-theme="system"] .apx-empty{color:#a8b8cc!important}
  .apx-app[data-theme="system"] .apx-weather{background:rgba(16,30,49,.9)!important;color:#dbeafe!important;border-color:#38516f!important}
  .apx-app[data-theme="system"] .apx-input,.apx-app[data-theme="system"] select,.apx-app[data-theme="system"] textarea{background:#0c1728!important;color:#edf4ff!important;border-color:#3a506d!important}
  .apx-app[data-theme="system"] .apx-label{color:#dce8f7!important}
  .apx-app[data-theme="system"] .apx-table th{background:#1b2d45!important;color:#f3f7ff!important}
  .apx-app[data-theme="system"] .apx-table td{color:#dce8f7!important;border-color:#2b3c54!important}
  .apx-app[data-theme="system"] .apx-notice{background:#132c49!important;color:#b9dcff!important;border-color:#31577f!important}
  .apx-app[data-theme="system"] .apx-error{background:#3b1d27!important;color:#ffc7cc!important;border-color:#71313d!important}
  .apx-app[data-theme="system"] .apx-nav button{background:#15243a!important;color:#e5efff!important;border-color:#405775!important}
  .apx-app[data-theme="system"] .apx-pill{background:#173456!important;color:#b9dcff!important;border-color:#31577f!important}
}
.apx-app[data-theme="dark"]{background:#0b1220;color:#e8eef8}
.apx-app[data-theme="dark"] .apx-nav,.apx-app[data-theme="dark"] .apx-footer{background:rgba(12,20,34,.97)!important;color:#d7e2f1!important;border-color:#26364d!important}
.apx-app[data-theme="dark"] .apx-main{background:#0b1220!important;color:#e8eef8!important}
.apx-app[data-theme="dark"] .apx-hero{background-color:#111f35!important;background-image:repeating-radial-gradient(circle at 50% 0%,transparent 0 35px,rgba(92,164,255,.16) 36px 37px,transparent 38px 68px),repeating-conic-gradient(from 0deg at 50% 0%,transparent 0deg 14deg,rgba(230,36,41,.14) 14.4deg 14.8deg,transparent 15.2deg 30deg),linear-gradient(135deg,#101b2d,#142b49 58%,#2a1824)!important;color:#f3f7ff!important;border-color:#314966!important}
.apx-app[data-theme="dark"] .apx-card{background:#121e30!important;color:#e8eef8!important;border-color:#2b3c54!important;box-shadow:0 5px 20px rgba(0,0,0,.24)!important}
.apx-app[data-theme="dark"] .apx-card h3,.apx-app[data-theme="dark"] .apx-card b,.apx-app[data-theme="dark"] .apx-section h2{color:#f3f7ff!important}
.apx-app[data-theme="dark"] .apx-muted,.apx-app[data-theme="dark"] .apx-empty{color:#a8b8cc!important}
.apx-app[data-theme="dark"] .apx-weather{background:rgba(16,30,49,.9)!important;color:#dbeafe!important;border-color:#38516f!important}
.apx-app[data-theme="dark"] .apx-input,.apx-app[data-theme="dark"] select,.apx-app[data-theme="dark"] textarea{background:#0c1728!important;color:#edf4ff!important;border-color:#3a506d!important}
.apx-app[data-theme="dark"] .apx-label{color:#dce8f7!important}
.apx-app[data-theme="dark"] .apx-table th{background:#1b2d45!important;color:#f3f7ff!important}
.apx-app[data-theme="dark"] .apx-table td{color:#dce8f7!important;border-color:#2b3c54!important}
.apx-app[data-theme="dark"] .apx-notice{background:#132c49!important;color:#b9dcff!important;border-color:#31577f!important}
.apx-app[data-theme="dark"] .apx-error{background:#3b1d27!important;color:#ffc7cc!important;border-color:#71313d!important}
.apx-app[data-theme="dark"] .apx-nav button{background:#15243a!important;color:#e5efff!important;border-color:#405775!important}
.apx-app[data-theme="dark"] .apx-pill{background:#173456!important;color:#b9dcff!important;border-color:#31577f!important}
.apx-app[data-theme="light"]{background:#fff;color:#172b45}


/* APX JOBS — Christmas 2026 seasonal theme */
.apx-christmas-banner{
  position:relative;overflow:hidden;text-align:center;
  padding:11px 14px;color:#fff;
  background:linear-gradient(100deg,#0b5b3b,#147447 48%,#9d1725);
  font-weight:800;letter-spacing:.3px;
  border-bottom:3px solid #d8ad4b;
}
.apx-christmas-banner span{display:inline-block;margin:0 7px}
.apx-app .apx-nav{border-bottom:2px solid #d8ad4b!important}
.apx-app .apx-logo,.apx-app .apx-footer b{
  background:linear-gradient(90deg,#b51f2e,#146b43,#b58a2c)!important;
  -webkit-background-clip:text!important;background-clip:text!important;color:transparent!important
}
.apx-app .apx-btn,.apx-app .apx-btn2{
  background:#b51f2e!important;border-color:#b51f2e!important;color:#fff!important
}
.apx-app .apx-btn:hover,.apx-app .apx-btn2:hover{background:#146b43!important;border-color:#146b43!important}
.apx-app .apx-hero{
  border-color:#d8c58b!important;
  background-color:#f5fbf6!important;
  background-image:
    radial-gradient(circle at 12% 18%,rgba(181,31,46,.10) 0 3px,transparent 4px),
    radial-gradient(circle at 88% 22%,rgba(20,107,67,.12) 0 4px,transparent 5px),
    repeating-radial-gradient(circle at 50% 0%,transparent 0 35px,rgba(20,107,67,.08) 36px 37px,transparent 38px 68px),
    linear-gradient(135deg,#fff,#eef8f0 58%,#fff5f1)!important
}
.apx-app .apx-hero-tag{color:#b51f2e!important}
.apx-app .apx-price{color:#146b43!important}
.apx-app .apx-card{border-color:#e5e9df!important}
.apx-app .apx-pill{background:#edf7ef!important;color:#146b43!important;border-color:#c8dfce!important}
.apx-app .apx-section h2{ text-decoration-color:#d8ad4b }
.apx-christmas-snow{
  pointer-events:none;position:fixed;inset:0;z-index:30;overflow:hidden;
}
.apx-christmas-snow::before,.apx-christmas-snow::after{
  content:"❄   ·     ❅       ·   ❄      ·       ❅";
  position:absolute;top:-30px;left:0;width:100%;
  color:rgba(91,145,184,.48);font-size:19px;letter-spacing:18px;
  white-space:nowrap;animation:apx-christmas-fall 18s linear infinite;
}
.apx-christmas-snow::after{left:35%;font-size:13px;animation-duration:25s;animation-delay:-9s;opacity:.65}
@keyframes apx-christmas-fall{from{transform:translateY(-30px)}to{transform:translateY(110vh)}}
@media(prefers-reduced-motion:reduce){.apx-christmas-snow::before,.apx-christmas-snow::after{animation:none!important}}

/* Christmas poster-inspired finishing touches */
.apx-app{
  background:
    radial-gradient(ellipse at 50% 0%,rgba(20,107,67,.055),transparent 48%),
    #f7faf8!important;
}
.apx-app .apx-nav{
  background:linear-gradient(100deg,rgba(9,45,39,.98),rgba(15,64,52,.97) 55%,rgba(117,24,39,.97))!important;
  border-bottom:3px solid #d8ad4b!important;
}
.apx-app .apx-nav button{
  background:rgba(255,255,255,.96)!important;
  color:#14583b!important;
  border-color:#d8ad4b!important;
}
.apx-app .apx-nav button:hover{background:#fff2cf!important}
.apx-app .apx-logo{
  background:linear-gradient(90deg,#fff4cf,#e9c66e,#fff)!important;
  -webkit-background-clip:text!important;background-clip:text!important;color:transparent!important;
}
.apx-app .apx-hero{
  color:#fff!important;
  border:2px solid #d8ad4b!important;
  background:
    radial-gradient(circle at 12% 20%,rgba(255,255,255,.13) 0 2px,transparent 3px),
    radial-gradient(circle at 82% 28%,rgba(255,255,255,.16) 0 2px,transparent 3px),
    radial-gradient(circle at 70% 80%,rgba(216,173,75,.12),transparent 24%),
    linear-gradient(125deg,#092c3d 0%,#123d39 52%,#501b2a 100%)!important;
  box-shadow:0 16px 42px rgba(9,45,39,.2)!important;
}
.apx-app .apx-hero h1{color:#fff8e8!important;text-shadow:0 3px 18px rgba(0,0,0,.25)}
.apx-app .apx-hero p{color:#f4f7f4!important}
.apx-app .apx-hero-tag{color:#f0cb70!important}
.apx-app .apx-weather{
  color:#fff6dc!important;background:rgba(255,255,255,.12)!important;
  border:1px solid rgba(240,203,112,.55)!important;
}
.apx-app .apx-card{
  background:linear-gradient(145deg,#fff 0%,#fbfdfb 100%)!important;
  border:1px solid #d9e6dc!important;
  border-top:3px solid #176b46!important;
  box-shadow:0 7px 22px rgba(18,73,49,.07)!important;
}
.apx-app .apx-card:nth-child(3n){border-top-color:#b51f2e!important}
.apx-app .apx-section h2{color:#15583d!important}
.apx-app .apx-price{color:#176b46!important}
.apx-app .apx-btn,.apx-app .apx-btn2{
  background:linear-gradient(110deg,#a91f31,#c52b38)!important;
  border:1px solid #d8ad4b!important;
  box-shadow:0 3px 10px rgba(117,24,39,.13)!important;
}
.apx-app .apx-btn:hover,.apx-app .apx-btn2:hover{
  background:linear-gradient(110deg,#0b5b3b,#19784e)!important;
}
.apx-app .apx-pill{
  background:#edf7ef!important;color:#145b3b!important;border:1px solid #d8ad4b!important;
}
.apx-app .apx-footer{
  background:linear-gradient(110deg,#092c3d,#123d39 55%,#501b2a)!important;
  color:#fff4dc!important;border-top:3px solid #d8ad4b!important;
}
.apx-app .apx-footer b{
  background:linear-gradient(90deg,#fff4cf,#e9c66e,#fff)!important;
  -webkit-background-clip:text!important;background-clip:text!important;color:transparent!important;
}
.apx-christmas-banner{
  text-shadow:0 1px 3px rgba(0,0,0,.25);
  box-shadow:0 3px 14px rgba(10,55,39,.12);
}
@media(max-width:650px){
  .apx-app .apx-hero{padding:48px 17px}
  .apx-christmas-banner{font-size:13px;padding:10px 8px}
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
  const [page, setPage] = useState('home')
  const pageHistoryReady = useRef(false)
  const skipPageHistoryPush = useRef(false)
  const [themeMode, setThemeMode] = useState('system')
  const [session, setSession] = useState(null)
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
  const [enquiries, setEnquiries] = useState([])
  const [allJobs, setAllJobs] = useState([])
  const [companies, setCompanies] = useState([])
  const [adminStats, setAdminStats] = useState({
    candidates: 0, companies: 0, jobs: 0, applications: 0
  })

  const [enquiryForm, setEnquiryForm] = useState({
    full_name: '', mobile: '', email: '', program_name: '', qualification: ''
  })

  const [interview, setInterview] = useState({
    applicationId: '', scheduledAt: '', mode: 'online', meetingLink: '', location: ''
  })

  function cycleTheme() {
    setThemeMode(current => current === 'system' ? 'dark' : current === 'dark' ? 'light' : 'system')
  }

  function notice(text, error = false) {
    setMessage(text)
    setIsError(error)
    window.scrollTo({ top: 0, behavior: 'smooth' })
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
      window.location.href
    )
  }, [page])

  useEffect(() => {
    let active = true

    supabase.auth.getSession().then(({ data }) => {
      if (active) {
        setSession(data.session)
        setLoading(false)
      }
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [])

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
    const isAdminEmail = user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
    if (!isAdminEmail) {
      await supabase.auth.signOut()
      setSession(null)
      setRole('')
      setPage('home')
      notice('APX JOBS lo Admin account maatrame login avvagaladu. Enquiry form use cheyyandi.', true)
      return
    }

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
    loadAdmin()
  }

  async function register(e) {
    e.preventDefault()

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { role: authRole, full_name: name } }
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

  async function login(e) {
    e.preventDefault()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) notice(error.message, true)
    else notice('Login successful.')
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
      company_name: companyRows.find(c => c.user_id === j.company_user_id)?.company_name || 'APX WORKS Partner'
    })))
  }

  async function loadCandidate(userId) {
    const [a, s, n] = await Promise.all([
      supabase.from('job_applications').select('*')
        .eq('candidate_user_id', userId).order('created_at', { ascending: false }),
      supabase.from('saved_jobs').select('*').eq('candidate_user_id', userId),
      supabase.from('user_notifications').select('*')
        .eq('user_id', userId).order('created_at', { ascending: false })
    ])
    setApplications(a.data || [])
    setSavedJobs(s.data || [])
    setNotifications(n.data || [])
  }

  async function loadCompany(userId) {
    const [j, n] = await Promise.all([
      supabase.from('jobs').select('*')
        .eq('company_user_id', userId).order('created_at', { ascending: false }),
      supabase.from('user_notifications').select('*')
        .eq('user_id', userId).order('created_at', { ascending: false })
    ])
    setMyJobs(j.data || [])
    setNotifications(n.data || [])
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

    const { data: n } = await supabase.from('user_notifications')
      .select('*').eq('user_id', recruiter.user_id)
      .order('created_at', { ascending: false })

    setNotifications(n || [])
  }

  async function loadAdmin() {
    const results = await Promise.all([
      supabase.from('candidate_profiles').select('*', { count: 'exact', head: true }),
      supabase.from('company_profiles').select('*', { count: 'exact', head: true }),
      supabase.from('jobs').select('*', { count: 'exact', head: true }),
      supabase.from('job_applications').select('*', { count: 'exact', head: true }),
      supabase.from('course_enquiries').select('*').order('created_at', { ascending: false }),
      supabase.from('jobs').select('*').order('created_at', { ascending: false }),
      supabase.from('company_profiles').select('*').order('created_at', { ascending: false })
    ])
    const [c, co, j, a, e, jobData, companyData] = results
    const failed = results.find(result => result.error)
    if (failed) {
      notice(`Admin dashboard data load failed: ${failed.error.message}`, true)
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
    if (!session) {
      setPage('auth')
      setAuthMode('login')
      return notice('Job apply cheyyadaniki candidate login avvandi.')
    }
    if (role !== 'candidate') return notice('Candidate account tho login avvali.', true)

    const { error } = await supabase.from('job_applications').insert({
      job_id: jobId,
      candidate_user_id: session.user.id
    })
    if (error) return notice(error.message, true)

    notice('Job application submitted.')
    loadCandidate(session.user.id)
  }

  async function saveJob(jobId) {
    if (!session || role !== 'candidate') return notice('Candidate login avvandi.', true)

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
    const { error } = await supabase.from('jobs').update({ status }).eq('id', id)
    if (error) return notice(error.message, true)
    notice('Job status updated.')
    loadAdmin()
    loadJobs()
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

    notice('Your enquiry has been submitted. APX WORKS team will contact you.')
    setEnquiryForm({
      full_name: '', mobile: '', email: '', program_name: '', qualification: ''
    })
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
    const rows = [
      ['APX WORKS — Student & Service Enquiries'],
      [`Generated: ${new Date().toLocaleString('en-IN')}`],
      [`Total enquiries: ${enquiries.length}`],
      [],
      ['Name', 'Mobile', 'Email', 'Course / Service', 'Qualification / Organization', 'Status', 'Submitted Date'],
      ...enquiries.map(e => [
        e.full_name, e.mobile, e.email, e.program_name,
        e.qualification, e.status,
        e.created_at ? new Date(e.created_at).toLocaleString('en-IN') : ''
      ])
    ]
    const xmlRows = rows.map(row =>
      `<Row>${row.map(value =>
        `<Cell><Data ss:Type="String" xml:space="preserve">${escapeXml(value)}</Data></Cell>`
      ).join('')}</Row>`
    ).join('')
    const workbook = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Worksheet ss:Name="Enquiries"><Table>${xmlRows}</Table>
 <WorksheetOptions xmlns="urn:schemas-microsoft-com:office:excel">
  <FreezePanes/><FrozenNoSplit/><SplitHorizontal>5</SplitHorizontal><TopRowBottomPane>5</TopRowBottomPane>
 </WorksheetOptions></Worksheet>
</Workbook>`
    const blob = new Blob(['\\uFEFF', workbook], { type: 'application/vnd.ms-excel;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'APX-WORKS-Enquiries.xls'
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
      <header className="apx-nav">
        <div className="apx-logo">APX JOBS</div>
        <div className="apx-nav-search">
          <input className="apx-input apx-site-search" type="search" value={siteSearch} onChange={e => setSiteSearch(e.target.value)} placeholder="Search courses, internships, jobs, companies & services..." aria-label="Search all APX WORKS offerings" />
        </div>
        <div>
          <button onClick={cycleTheme} aria-label="Change color theme">Theme: {themeMode === 'system' ? 'System' : themeMode === 'dark' ? 'Dark' : 'Light'}</button>
          <button onClick={() => setPage('home')}>Home</button>
          <button onClick={() => setPage('services')}>Our Services</button>
          <button onClick={() => setPage('courses')}>Courses</button>
          {session ? <>
            <button onClick={() => setPage(role)}>Dashboard</button>
            <button onClick={logout}>Logout</button>
          </> : (
            <button onClick={() => { setPage('auth'); setAuthMode('login') }}>
              Admin Login
            </button>
          )}
        </div>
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
            <div className="apx-price">₹{c.fee.toLocaleString('en-IN')}</div>
            <p>{c.duration}</p>
            <p className="apx-muted">Placement assistance and interview preparation support. Job selection is not guaranteed.</p>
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
    return (
      <section className="apx-section">
        <h2>Find Jobs</h2>
        <p className="apx-muted">Explore IT and Non-IT opportunities from hiring companies.</p>
        <div className="apx-card apx-grid">
          <input className="apx-input" placeholder="Search job title or company" value={search} onChange={e => setSearch(e.target.value)} />
          <input className="apx-input" placeholder="Location" value={location} onChange={e => setLocation(e.target.value)} />
          <select className="apx-input" value={jobType} onChange={e => setJobType(e.target.value)}>
            <option>All</option><option>Full Time</option><option>Part Time</option><option>Contract</option><option>Internship</option>
          </select>
        </div>
        {filteredJobs.length ? filteredJobs.map(j => (
          <div className="apx-card" key={j.id}>
            <h3>{j.title}</h3>
            <b>{j.company_name}</b>
            <p className="apx-muted">{j.location || 'Location not specified'} · {j.job_type} · {j.salary || 'Salary not specified'}</p>
            <p>{j.description}</p>
            <button className="apx-btn" onClick={() => applyJob(j.id)}>Apply Now</button>
            <button className="apx-btn2" onClick={() => saveJob(j.id)}>Save Job</button>
          </div>
        )) : <div className="apx-card apx-empty">Active jobs currently available levu. Please check again later.</div>}
      </section>
    )
  }

  function AuthPage() {
    return (
      <div className="apx-card" style={{ maxWidth: 530, margin: '30px auto' }}>
        <h2>APX JOBS Admin Login</h2>
        <p className="apx-muted">Authorized APX WORKS administrators only.</p>
        {Notice()}
        <form onSubmit={login}>
          <Field label="Admin Email" value={email} onChange={setEmail} type="email" required />
          <Field label="Password" value={password} onChange={setPassword} type="password" required />
          <button className="apx-btn">Admin Login</button>
        </form>
      </div>
    )
  }

  function EnquiryPage() {
    return (
      <div className="apx-card" style={{ maxWidth: 600, margin: '25px auto' }}>
        <h2>APX WORKS Enquiry Form</h2>
        <p className="apx-muted">Course, internship, workshop, recruitment or company empanelment enquiry.</p>
        {Notice()}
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
          {applications.map(a => <p key={a.id}>Job: {a.job_id} — <b>{a.application_status}</b></p>)}
          {!applications.length && <p className="apx-muted">Applications levu.</p>}
        </div>
        <div className="apx-card">
          <h3>Saved Jobs</h3>
          {savedJobs.map(a => <p key={a.id}>Job: {a.job_id}</p>)}
          {!savedJobs.length && <p className="apx-muted">Saved jobs levu.</p>}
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
    return (
      <section className="apx-section">
        <h2>APX JOBS — Super Admin Dashboard</h2>
        <p className="apx-muted">Admin: {session?.user?.email}</p>
        {Notice()}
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
        <div className="apx-card">
          <h3>Course, Internship, Workshop & Business Enquiries</h3>
          <button className="apx-btn" onClick={downloadExcel}>Download Excel (.xls)</button>
          <button className="apx-btn2" onClick={loadAdmin}>Refresh Dashboard</button>
          <div className="apx-tablewrap">
            <table className="apx-table">
              <thead><tr>{['Name', 'Mobile', 'Email', 'Enquiry', 'Qualification', 'Status', 'Update'].map(x => <th key={x}>{x}</th>)}</tr></thead>
              <tbody>
                {enquiries.map(e => (
                  <tr key={e.id}>
                    <td>{e.full_name}</td><td>{e.mobile}</td><td>{e.email}</td><td>{e.program_name}</td><td>{e.qualification}</td><td>{e.status}</td>
                    <td><select value={e.status} onChange={ev => updateEnquiry(e.id, ev.target.value)}><option>New</option><option>Contacted</option><option>Joined</option></select></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="apx-card">
          <h3>Job Approval Management</h3>
          <div className="apx-tablewrap">
            <table className="apx-table">
              <thead><tr><th>Job</th><th>Location</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {allJobs.map(j => (
                  <tr key={j.id}>
                    <td>{j.title}</td><td>{j.location}</td><td>{j.status}</td>
                    <td>
                      <button className="apx-btn2" onClick={() => updateJob(j.id, 'active')}>Approve</button>
                      <button className="apx-btn2" onClick={() => updateJob(j.id, 'closed')}>Close</button>
                      <button className="apx-btn2" onClick={() => updateJob(j.id, 'pending')}>Pending</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="apx-card">
          <h3>Registered Companies</h3>
          <div className="apx-tablewrap">
            <table className="apx-table">
              <thead><tr><th>Company</th><th>Contact Person</th><th>Email</th><th>Mobile</th><th>Location</th></tr></thead>
              <tbody>
                {companies.map(c => (
                  <tr key={c.user_id}><td>{c.company_name}</td><td>{c.contact_person}</td><td>{c.official_email}</td><td>{c.mobile}</td><td>{c.location}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    )
  }

  if (loading) return <div style={{ padding: 40 }}>Loading APX JOBS...</div>

  return (
    <>
      <style>{css}</style>
      <div className="apx-app" data-theme={themeMode}>
      {Header()}
      <div className="apx-christmas-banner" role="status">
        <span>🎄</span><span>Merry Christmas from APX WORKS!</span><span>🦌</span><span>⛄</span><span>🎁</span>
      </div>
      <div className="apx-christmas-snow" aria-hidden="true" />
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

      <main className="apx-main">
        {page === 'home' && <>
          <section className="apx-hero">
            <div className="apx-weather">
              <span className="apx-sun">🎄</span>
              <span className="apx-cloud">❄️</span>
              <span>Christmas Wishes • New Opportunities • Bright Careers</span>
            </div>
            <p className="apx-hero-tag">APX WORKS | CAREERS, TRAINING & HIRING PLATFORM</p>
            <h1>Build Skills. Grow Careers.</h1>
            <p>
              APX WORKS brings together IT and Non-IT training, college internships,
              workshops, recruitment and company empanelment through APX JOBS.
            </p>
            <button className="apx-btn" onClick={() => { setEnquiryForm({ ...enquiryForm, program_name: 'General APX WORKS Enquiry' }); setPage('enquiry') }}>Send Enquiry</button>
            <button className="apx-btn" onClick={() => setPage('courses')}>Explore Courses</button>
          </section>

          <section className="apx-section">
            <h2>Our Business Services</h2>
            <div className="apx-grid">
              <div className="apx-card"><h3>Training Programs</h3><p>IT and Non-IT skill development programs.</p><button className="apx-btn" onClick={() => setPage('courses')}>View Courses</button></div>
              <div className="apx-card"><h3>College Internships</h3><p>Internship opportunities and practical exposure for students.</p><button className="apx-btn" onClick={() => setPage('college')}>Explore Internships</button></div>
              <div className="apx-card"><h3>College Workshops</h3><p>Technology workshops, career guidance and interview preparation.</p><button className="apx-btn" onClick={() => setPage('college')}>Explore Workshops</button></div>
              <div className="apx-card"><h3>Job Placements</h3><p>Candidate preparation, recruitment coordination and placement assistance.</p><button className="apx-btn" onClick={() => setPage('services')}>Learn More</button></div>
              <div className="apx-card"><h3>Company Empanelment</h3><p>Partner with APX WORKS for hiring and recruitment services.</p><button className="apx-btn" onClick={() => { setEnquiryForm({ ...enquiryForm, program_name: 'Company Empanelment' }); setPage('enquiry') }}>Partner With Us</button></div>
            </div>
          </section>

          <section className="apx-section"><h2>Training & Career Programs</h2>{CourseCards()}<button className="apx-btn" onClick={() => setPage('courses')}>View All Courses</button></section>
          <section className="apx-section"><h2>College Internships & Workshops</h2>{CollegeCards()}</section>
          <section className="apx-section"><h2>Recruitment & Corporate Services</h2>{HiringCards()}</section>

          <section className="apx-section apx-card">
            <h2>About APX WORKS</h2>
            <p>APX WORKS supports students, job seekers, colleges and companies through skill development, internships, workshops and recruitment services. APX JOBS is the online careers and hiring platform of APX WORKS.</p>
          </section>
          <section className="apx-section apx-card">
            <h2>Contact APX WORKS</h2>
            <p>For training, college programs, company empanelment and recruitment enquiries, contact our team.</p>
            <button className="apx-btn" onClick={() => { setEnquiryForm({ ...enquiryForm, program_name: 'General APX WORKS Enquiry' }); setPage('enquiry') }}>Send Enquiry</button>
          </section>
        </>}


        {page === 'courses' && <section className="apx-section"><h2>APX WORKS Training Programs</h2><p>IT and Non-IT skill development programs.</p>{CourseCards()}</section>}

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

        {page === 'admin' && role !== 'admin' && (
          <div className="apx-card">
            <h2>Admin Access Restricted</h2>
            <p>Authorized APX admin account tho login avvali.</p>
            <button className="apx-btn" onClick={() => { setPage('auth'); setAuthMode('login') }}>Admin Login</button>
          </div>
        )}
      </main>

      <footer className="apx-footer">
        <b>APX WORKS | APX JOBS</b>
        <p>Careers • Training • Internships • Workshops • Recruitment • Company Empanelment</p>
        <p>© {new Date().getFullYear()} APX WORKS. All rights reserved.</p>
      </footer>
      </div>
    </>
  )
}

export default App
