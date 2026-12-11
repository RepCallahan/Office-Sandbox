/* SANDBOX ONLY: a pretend office server for the phone app. Nothing here touches real data. */
(function(){
  var W='callahan-office.calvin-callahan.workers.dev', rf=window.fetch;
  var now=new Date(), iso=function(d){return d.toISOString();};
  var anns=[
    {id:'a1',title:'Office closed Friday',message:'The office is closed Friday for the holiday. Please finish time sheets by Thursday.',by:'Calvin Callahan',at:iso(now),pinned:true,read:false,ackReq:true,acked:false},
    {id:'a2',title:'New parking passes',message:'Parking passes for the new session are at the front desk.',by:'Amy Rose',at:iso(new Date(now-86400000*2)),read:true}
  ];
  var STAFF=window.__SBX_STAFF||[];
  var me={name:'Calvin Callahan',first:'Calvin',admin:true,emp:'calvin',role:'Representative',avatar:STAFF[0]?STAFF[0].avatarUrl:'',initials:'CC'};
  var roles={m1:'Representative',m2:'Chief of Staff',m3:'Legislative Aide',m4:'Communications Director',m5:'Scheduler',m6:'Constituent Services',m7:'Policy Analyst',m8:'Intern'};
  function whoToday(){ return STAFF.map(function(m){
    var out=(m.id==='m3');
    return {id:m.id,name:m.name,avatar:m.avatarUrl,initials:m.initials,me:m.id==='m1',kind:out?'out':'in',label:out?'Out all day':'In the office',sub:out?'Sick Day':roles[m.id]};
  }); }

  try{
    var P='officehub.phone.', L=window.localStorage;
    if(!L.getItem(P+'token')){
      L.setItem(P+'token',JSON.stringify('sbx-token'));
      L.setItem(P+'me',JSON.stringify(me));
      L.setItem(P+'welcomed',JSON.stringify(true));
      L.setItem(P+'sk',JSON.stringify({s:'sbx-session',exp:Date.now()+30*86400000,keep:true}));
    }
  }catch(e){}

  function dayCount(a,b){ var n=0,x=new Date(a+'T12:00:00'),y=new Date(b+'T12:00:00'); while(x<=y){var w=x.getDay(); if(w&&w<6)n++; x.setDate(x.getDate()+1);} return n||1; }
  var POL={p1:{n:'Vacation',k:'vac'},p2:{n:'Sick Day',k:'sick'},p3:{n:'Work From Home Request',k:'wfh'},p4:{n:'Comp Time',k:'comp'}};
  function nameOf(id){ var m=STAFF.filter(function(x){return x.id===id;})[0]; return m?m.name:'Staff'; }
  function toView(){
    var R=window.__SBX_REQS||[], mine=[], pending=[], off=[];
    R.forEach(function(r){
      var days=dayCount(r.start,r.end), p=POL[r.pol]||{n:'Time off',k:'other'};
      if(r.emp==='m1') mine.push({id:r.id,polName:p.n,mode:'full',start:r.start,end:r.end,days:days,mh:days*8000,status:r.status,reason:r.reason,auto:r.auto,decidedBy:r.status==='approved'&&!r.auto?'Calvin Callahan':'',canCancel:r.status!=='cancelled'&&r.end>=new Date().toISOString().slice(0,10)});
      if(r.status==='pending') pending.push({id:r.id,emp:r.emp,name:nameOf(r.emp),polName:p.n,mode:'full',start:r.start,end:r.end,days:days,mh:days*8000,reason:r.reason,canDecide:true,mine:false,leftMh:(80-days*8)*1000});
      if(r.status==='approved') off.push({id:r.id,emp:r.emp,name:nameOf(r.emp),polName:p.n,key:p.k,start:r.start,end:r.end,mode:'full'});
    });
    var hol=[{name:'Christmas Day',date:'2026-12-25',closed:true},{name:"New Year's Day",date:'2027-01-01',closed:true},{name:'Martin Luther King Jr. Day',date:'2027-01-18',closed:false}];
    function bal(allow,used,none){ return none?{mh:{none:true,used:used,mode:'limit'}}:{mh:{mode:'limit',hasLimit:true,allow:allow,used:used,remaining:allow-used,accr:'year'}}; }
    return {ok:true,ready:true,approvers:['Calvin Callahan'],canDecide:true,canOverride:true,isApprover:true,
      policies:[{id:'p1',name:'Vacation',balance:bal(120000,24000)},{id:'p2',name:'Sick Day',balance:bal(0,8000,true)},{id:'p3',name:'Work From Home Request',balance:bal(40000,8000)},{id:'p4',name:'Comp Time',balance:bal(0,0,true)}],
      pending:pending,requests:mine,holidays:hol,comp:{canSend:true,mine:[],pending:[],polName:'Comp Time'},
      calendar:{holidays:hol,districtDays:[],off:off,staff:[]}};
  }
  function reply(p){
    switch(p.a){
      case 'pair': case 'unlock': return {ok:true,token:'sbx-token',s:'sbx-session',exp:Date.now()+8*3600000,keep:true,me:me};
      case 'sync': return {ok:true,st:'sbx1',badge:1,hub:{ok:true,announcements:anns,week:[],me:me,whoToday:whoToday()},to:toView(),feed:{ok:true,days:[],today:null},v5:{},ddConnected:true};
      case 'to.view': return toView();
      case 'hub': return {ok:true,announcements:anns,week:[],whoToday:whoToday(),me:me};
      case 'ann.ack': anns.forEach(function(a){if(a.id===p.id){a.acked=true;a.read=true;}}); return {ok:true};
      case 'ann.read': anns.forEach(function(a){if(p.ids.indexOf(a.id)>-1)a.read=true;}); return {ok:true};
      case 'ann.delete': anns=anns.filter(function(a){return a.id!==p.id;}); return {ok:true};
      default: return {ok:true,sandbox:true};
    }
  }
  window.fetch=function(u,o){
    var s=String(u&&u.url||u);
    if(s.indexOf(W)>-1){
      var p={}; try{p=JSON.parse(String(o.body).replace(/^[A-Z0-9]+:/,''));}catch(e){}
      (window.__mock=window.__mock||[]).push(p.a);
      return Promise.resolve(new Response(JSON.stringify(reply(p)),{status:200}));
    }
    return rf.apply(this,arguments);
  };
  try{ navigator.serviceWorker && (navigator.serviceWorker.register=function(){return Promise.reject(new Error('sandbox'));}); }catch(e){}
})();
