import React, {useState} from 'react';
import {View, Text, Pressable, StyleSheet} from 'react-native';
import Svg, {Path, Circle, Line, Polyline, Defs, LinearGradient, Stop, Polygon} from 'react-native-svg';
import {Feather} from '@expo/vector-icons';

const links = [
  ['training','Training','book-open','#0965dd','#deefff'],
  ['applications','Placements','users','#008653','#dcf9ed'],
  ['jobs','Jobs','briefcase','#5833bf','#eee7ff'],
  ['staff','HRMS','user-check','#cf334a','#ffe6ed'],
  ['finance','Finance','credit-card','#aa5700','#fff1d3'],
  ['apx_colleges','Colleges','award','#1361ba','#e1efff']
];

export function Mark(){
  return <Svg width={34} height={36} viewBox="0 0 36 38">
    <Path d="M4 28 L15 6" stroke="#faba00" strokeWidth={6}/>
    <Path d="M21 6 L32 28" stroke="#377df5" strokeWidth={6}/>
    <Path d="M14 8 Q18 -2 22 8" stroke="#ee4236" strokeLinecap="round" fill="none" strokeWidth={6}/>
    <Path d="M4 27 Q2 38 13 30" stroke="#31aa55" strokeLinecap="round" fill="none" strokeWidth={6}/>
    <Path d="M32 27 Q34 38 23 30" stroke="#00a4a3" strokeLinecap="round" fill="none" strokeWidth={6}/>
  </Svg>
}

// Application cohorts, based on submission date and current outcome.
export function series(rows, previous, now = new Date()){
  const start = new Date(now.getFullYear(), now.getMonth() - Number(previous), 1);
  const end = previous ? new Date(now.getFullYear(), now.getMonth(), 1) : new Date(+now+1);
  const last = new Date(+end-1).getDate();
  const bins = Array.from({length:Math.ceil(last/7)},(_,i)=>({day:i*7+1,total:0,placed:0}));
  for(const r of rows){
    const date = new Date(r.created_at);
    if(!(date >= start && date < end)) continue;
    const bin = bins[Math.floor((date.getDate()-1)/7)];
    bin.total++;
    if(/^(selected|placed|joined|hired)$/i.test(String(r.application_status || r.status || '').trim())) bin.placed++;
  }
  return bins;
}

function Trend({bins}){
  const peak = Math.max(2,...bins.map(b=>b.total));
  const ceiling = Math.ceil(peak/2)*2;
  const x = i=>bins.length===1?168:32+i*270/(bins.length-1);
  const y = v=>106-94*v/ceiling;
  const points = key=>bins.map((b,i)=>x(i)+','+y(b[key])).join(' ');
  return <View style={{marginTop:12}}>
    <Svg width="100%" height={115} viewBox="0 0 320 116" preserveAspectRatio="none">
      <Defs><LinearGradient id="blue" x1="0%" y1="0%" x2="0%" y2="100%"><Stop offset="0%" stopColor="#20adff" stopOpacity={.5}/><Stop offset="100%" stopColor="#20adff" stopOpacity={0}/></LinearGradient></Defs>
      {[0,1,2].map(v=><Line key={v} x1={29} x2={306} y1={y(v*ceiling/2)} y2={y(v*ceiling/2)} stroke="#466384" strokeDasharray="3 4"/>)}
      {bins.length>1 && <Polygon points={'32,106 '+points('total')+' 302,106'} fill="url(#blue)"/>}
      {['total','placed'].map((key,k)=>{
        const color=k?'#61f4bc':'#35baff';
        return <React.Fragment key={key}>
          {bins.length>1 && <Polyline points={points(key)} stroke={color} strokeWidth={3} fill="none" strokeLinejoin="round"/>}
          {bins.map((b,i)=><Circle key={i} cx={x(i)} cy={y(b[key])} r={k?3:4.5} stroke={color} fill="white" strokeWidth={2}/>)}
        </React.Fragment>
      })}
    </Svg>
    {[0,1,2].map(i=><Text key={i} style={{position:'absolute',top:3+i*47,fontSize:10,color:'#cedff4'}}>{ceiling-i*ceiling/2}</Text>)}
    <View style={[s.row,{marginLeft:'6%',justifyContent:bins.length===1?'center':'space-between'}]}>
      {bins.map(b=><Text key={b.day} accessibilityLabel={'Day '+b.day+', '+b.total+' applications, '+b.placed+' selections'} style={{color:'#cedff4',fontSize:11}}>Day {b.day}</Text>)}
    </View>
  </View>
}

export default function Dashboard({dark,analytics,finance,unlocked,open,loading}){
  const [previous,setPrevious]=useState(false);
  const ink={color:dark?'#eff6ff':'#101e39'};
  const muted={color:dark?'#b1c4db':'#526582'};
  const card=[s.card,{backgroundColor:dark?'#172841':'white'}];
  const bins=series(analytics.applications,previous);
  const count=key=>bins.reduce((n,b)=>n+b[key],0);
  const total=finance.enrolledFees, due=finance.outstanding;
  const paid=Math.max(0,total-due);
  const ratio=total?Math.min(1,paid/total):0;
  const feesReady=unlocked && finance.ready;
  return <>
    <View style={[s.row,{marginBottom:14}]}>
      <Text style={[s.title,ink,{fontSize:26}]}>Dashboard</Text>
      <Pressable accessibilityRole="button" onPress={()=>setPrevious(!previous)} style={[s.row,{padding:10,borderRadius:10,borderWidth:1,borderColor:'#8599b5'}]}>
        <Text style={[ink,{fontWeight:'600',marginRight:6}]}>{previous?'Last month':'This month'}</Text>
        <Feather name="repeat" size={14} color={ink.color}/>
      </Pressable>
    </View>
    <View style={[s.card,{backgroundColor:'#0c2248'}]}>
      <Text style={[s.title,{color:'white'}]}>Recruitment activity</Text>
      {analytics.failed ? <Text style={s.note}>Applications unavailable. Pull down to retry.</Text> :
        !count('total') ? <Text style={s.note}>{loading?'Loading applications…':previous?'No applications last month.':'No applications this month.'}</Text> :
        <>
          <View style={[s.row,{marginTop:10,flexWrap:'wrap'}]}>
            <Text style={{color:'#58caff',fontWeight:'700'}}>● Applications  {count('total')}</Text>
            <Text style={{color:'#68f8c3',fontWeight:'700'}}>● Selections  {count('placed')}</Text>
          </View>
          <Trend bins={bins}/>
          <Text style={s.note}>Weekly applications and their current selections.</Text>
        </>}
      {analytics.limited && <Text style={s.note}>Latest 500 applications only.</Text>}
    </View>
    <Pressable accessibilityRole="button" onPress={()=>open('finance')} style={card}>
      <View style={s.row}><Text style={[s.title,ink]}>Training & fees</Text>
        <Text style={{fontWeight:'700',color:dark?'#80bbff':'#125ed6'}}>{unlocked?'View all ↗':'Unlock ↗'}</Text></View>
      {!feesReady ? <Text style={[muted,{marginTop:12}]}>{!unlocked?'Unlock Finance to view collections and pending fees.':loading?'Loading fees…':'Fees unavailable. Pull down to retry.'}</Text> :
        <View style={[s.row,{marginTop:16,flexWrap:'wrap',gap:12}]}>
          <View style={{alignItems:'center',justifyContent:'center'}}>
            <Svg width={98} height={98} viewBox="0 0 100 100">
              <Circle cx={50} cy={50} r={43} fill="none" stroke={total?'#ff912a':'#a8b7cb'} strokeWidth={12}/>
              {ratio>0 && <Circle cx={50} cy={50} r={43} fill="none" stroke="#146df6" strokeWidth={12} strokeDasharray={[270.177*ratio,270.177]} rotation={-90} origin="50,50"/>}
            </Svg>
            <View style={{position:'absolute',alignItems:'center'}}><Text style={[s.title,ink]}>{total?Math.round(100*ratio)+'%':'—'}</Text><Text style={muted}>Paid</Text></View>
          </View>
          <View style={{flex:1,minWidth:150}}>
            {[['Total fees',total],['Collected',paid,'#146df6'],['Pending',due,'#ff912a']].map(([label,value,color])=>
              <View key={label} style={[s.row,{paddingVertical:6,flexWrap:'wrap'}]}>
                <Text style={ink}>{color && <Text style={{color}}>● </Text>}{label}</Text>
                <Text style={[ink,{fontWeight:'800'}]}>₹{value.toLocaleString('en-IN')}</Text>
              </View>)}
          </View>
        </View>}
    </Pressable>
    <Text style={[s.title,ink,{marginBottom:10}]}>Quick access</Text>
    <View style={[card,s.row,{flexWrap:'wrap',paddingHorizontal:1,paddingVertical:5}]}>
      {links.map(([key,label,icon,color,bg])=><Pressable key={key} accessibilityRole="button" onPress={()=>open(key)} style={{width:'33.33%',alignItems:'center',paddingVertical:9}}>
        <View style={{paddingHorizontal:17,paddingVertical:10,borderRadius:13,backgroundColor:bg}}><Feather name={icon} size={24} color={color}/></View>
        <Text style={[ink,{fontSize:13,fontWeight:'700',marginTop:6}]}>{label}</Text>
      </Pressable>)}
    </View>
  </>;
}
const s=StyleSheet.create({
  card:{borderRadius:18,padding:15,marginBottom:14},
  title:{fontSize:19,fontWeight:'800',letterSpacing:-.4},
  row:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},
  note:{fontSize:12,lineHeight:17,color:'#c3d5ee',marginTop:11}
});
