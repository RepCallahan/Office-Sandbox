/* SANDBOX ONLY: a pretend office server for the phone app. Nothing here touches real data. */
(function(){
  var W='callahan-office.calvin-callahan.workers.dev', rf=window.fetch;
  var now=new Date(), iso=function(d){return d.toISOString();};
  var anns=[
    {id:'a1',title:'Office closed Friday',message:'The office is closed Friday for the holiday. Please finish time sheets by Thursday.',by:'Calvin Callahan',at:iso(now),pinned:true,read:false,ackReq:true,acked:false},
    {id:'a2',title:'New parking passes',message:'Parking passes for the new session are at the front desk.',by:'Amy Rose',at:iso(new Date(now-86400000*2)),read:true}
  ];
  var STAFF=window.__SBX_STAFF||[];
  var me={name:'Calvin Callahan',first:'Calvin',admin:true,emp:'calvin',role:'Admin',avatar:STAFF[0]?STAFF[0].avatarUrl:'',initials:'CC'};
  var roles={m1:'Admin'};
  function whoToday(){ return STAFF.map(function(m){
    var out=(m.id==='m3');
    return {id:m.id,name:m.name,avatar:m.avatarUrl,initials:m.initials,me:m.id==='m1',kind:out?'out':'in',label:out?'Out all day':'In the office',sub:out?'Sick Day':(roles[m.id]||'')};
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
  function nameOf(id){ var m=STAFF.filter(function(x){return x.id===id;})[0]; return m?m.name:(window.__SBX_NAMES||{})[id]||'Staff'; }
  function toView(){
    var R=window.__SBX_REQS||[], mine=[], pending=[], off=[];
    R.forEach(function(r){
      var days=dayCount(r.start,r.end), p=POL[r.pol]||{n:'Time off',k:'other'};
      if(r.emp==='m1') mine.push({id:r.id,polName:p.n,mode:'full',start:r.start,end:r.end,days:days,mh:days*8000,status:r.status,reason:r.reason,files:r.files,auto:r.auto,decidedBy:r.status==='approved'&&!r.auto?'Calvin Callahan':'',canCancel:r.status!=='cancelled'&&r.end>=new Date().toISOString().slice(0,10),adj:{canMadeUp:r.status==='approved',capLeftMh:days*8000,muPend:[],canBack:false,canChange:false}});
      if(r.status==='pending') pending.push({id:r.id,emp:r.emp,name:nameOf(r.emp),polName:p.n,mode:'full',start:r.start,end:r.end,days:days,mh:days*8000,reason:r.reason,files:r.files,canDecide:true,mine:false,leftMh:(80-days*8)*1000});
      if(r.status==='approved') off.push({id:r.id,emp:r.emp,name:nameOf(r.emp),polName:p.n,key:p.k,start:r.start,end:r.end,mode:'full'});
    });
    var hol=[{name:'Christmas Day',date:'2026-12-25',closed:true},{name:"New Year's Day",date:'2027-01-01',closed:true},{name:'Martin Luther King Jr. Day',date:'2027-01-18',closed:false}];
    function bal(allow,used,none){ return none?{mh:{none:true,used:used,mode:'limit'}}:{mh:{mode:'limit',hasLimit:true,allow:allow,used:used,remaining:allow-used,accr:'year'}}; }
    return {ok:true,ready:true,approvers:['Calvin Callahan'],canDecide:true,canOverride:true,isApprover:true,
      policies:[{id:'p1',name:'Vacation',balance:bal(120000,24000)},{id:'p2',name:'Sick Day',balance:bal(0,8000,true)},{id:'p3',name:'Work From Home Request',balance:bal(40000,8000)},{id:'p4',name:'Comp Time',balance:bal(0,0,true)}],
      pending:pending,requests:mine,holidays:hol,comp:{canSend:true,mine:[],pending:[],polName:'Comp Time'},
      calendar:{holidays:hol,districtDays:[],off:off,staff:[]}};
  }
  /* practice documents: pretend Dropbox links, answered below */
  var DBX='https://www.dropbox.com/scl/fi/practice/', PRACTICE='https://dl.dropboxusercontent.com/scl/fi/practice/';
  var docs=[
    {id:'d1',title:'Practice Handbook (Dropbox)',category:'Policies',desc:'Six pages, opens in the app',url:DBX+'Practice-Handbook.pdf?rlkey=practice&dl=0',version:1,needsSign:true},
    {id:'d2',title:'Limited document (Dropbox)',category:'Policies',desc:'Shared with certain people only',url:DBX+'Limited.pdf?rlkey=practice&dl=0',version:1},
    {id:'d3',title:'Dropbox folder',category:'Forms',desc:'Not a single PDF, so it opens in Dropbox',url:'https://www.dropbox.com/scl/fo/practice/folder?rlkey=practice&dl=0',version:1}
  ];
  /* practice signed copies: a whole document with its signature page, and an older record page */
  var signed=[
    {docId:'d1',title:'Practice Handbook (Dropbox)',v:1,at:'2026-12-22T02:47:51.108Z',current:true},
    {docId:'d9',title:'Older record page',v:1,at:'2026-12-15T04:17:17.839Z',current:false}
  ];
  var RECORD='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Signed record</title></head><body style="font-family:Arial,Helvetica,sans-serif;color:#1d1d1f;margin:48px;max-width:640px"><div style="font-size:12px;color:#6e6e73;letter-spacing:.04em;text-transform:uppercase">Office Hub \u00B7 Signed record</div><h1 style="font-size:22px;margin:8px 0 4px">Older record page</h1><div style="font-size:13px;color:#6e6e73;word-break:break-all">Document version 1 \u00B7 https://example.com/practice-document</div><p style="font-size:14px;margin:28px 0 8px">I have received, read, and understand this document.</p><div style="margin-top:24px;border-bottom:1px solid #1d1d1f;width:320px;height:96px"></div><div style="font-size:12px;color:#6e6e73;margin-top:4px">Signature</div></body></html>';
  function signedFile(p){
    if(p.docId==='d9') return Promise.resolve({ok:true,name:'Signed record.html',type:'text/html',b64:btoa(unescape(encodeURIComponent(RECORD)))});
    return rf('../../practice-signed.pdf').then(function(r){return r.arrayBuffer();}).then(function(b){ var a=new Uint8Array(b),t=''; for(var i=0;i<a.length;i++)t+=String.fromCharCode(a[i]); return {ok:true,name:'Practice Handbook - signed.pdf',type:'application/pdf',b64:btoa(t)}; });
  }
  function reply(p){
    switch(p.a){
      case 'pair': case 'unlock': return {ok:true,token:'sbx-token',s:'sbx-session',exp:Date.now()+8*3600000,keep:true,me:me};
      case 'sync': return {ok:true,st:'sbx1',badge:1,hub:{ok:true,announcements:anns,documents:docs,mySigned:signed,week:[],me:me,whoToday:whoToday()},to:toView(),feed:{ok:true,days:[],today:null},v5:{},ddConnected:true};
      case 'to.view': return toView();
      case 'to.request': var q=p.req||{}; (window.__SBX_REQS=window.__SBX_REQS||[]).push({id:'ph'+Date.now(),emp:'m1',pol:q.pol,start:q.start,end:q.end,status:'pending',reason:q.reason||'',files:q.files}); return {ok:true,status:'pending'};
      case 'to.attach': var F=window.__SBX_FILES=window.__SBX_FILES||{}; var fid='r2:to-'+Math.random().toString(16).slice(2).padEnd(32,'0').slice(0,32); var sz=Math.floor(String(p.b64||'').length*3/4); F[fid]={n:p.name,t:p.type,b64:p.b64,s:sz}; return {ok:true,file:{id:fid,name:p.name,type:p.type,size:sz}};
      case 'to.file': var G=(window.__SBX_FILES||{})[p.id]; return G?{ok:true,name:G.n,type:G.t,b64:G.b64}:{ok:false,code:'NOT_FOUND'};
      case 'photo.up': /* pretend: nothing leaves this page, no Dropbox */ return {ok:true};
      case 'doc.sign': docs.forEach(function(d){if(d.id===p.docId)d.needsSign=false;}); return {ok:true};
      case 'hub': return {ok:true,announcements:anns,documents:docs,mySigned:signed,week:[],whoToday:whoToday(),me:me};
      case 'ann.ack': anns.forEach(function(a){if(a.id===p.id){a.acked=true;a.read=true;}}); return {ok:true};
      case 'ann.read': anns.forEach(function(a){if(p.ids.indexOf(a.id)>-1)a.read=true;}); return {ok:true};
      case 'ann.delete': anns=anns.filter(function(a){return a.id!==p.id;}); return {ok:true};
      default: return {ok:true,sandbox:true};
    }
  }
  window.fetch=function(u,o){
    var s=String(u&&u.url||u);
    if(s.indexOf(W)>-1||s.indexOf('office.repcalvincallahan.com')>-1){
      if(o&&o.body instanceof Blob) return o.body.slice(0,4096).text().then(function(t){ var q={}; try{q=JSON.parse(t.split('\n')[0].replace(/^[A-Z0-9]+:/,''));}catch(e){} (window.__mock=window.__mock||[]).push(q.a); return new Response(JSON.stringify(reply(q)),{status:200}); });
      var p={}; try{p=JSON.parse(String(o.body).replace(/^[A-Z0-9]+:/,''));}catch(e){}
      (window.__mock=window.__mock||[]).push(p.a);
      if(p.a==='doc.file') return signedFile(p).then(function(j){ return new Response(JSON.stringify(j),{status:200}); });
      return Promise.resolve(new Response(JSON.stringify(reply(p)),{status:200}));
    }
    if(s.indexOf(PRACTICE)===0) return s.indexOf('Practice-Handbook')>-1 ? rf('../../practice-handbook.pdf') : Promise.resolve(new Response('Not allowed',{status:403}));
    return rf.apply(this,arguments);
  };
  try{ navigator.serviceWorker && (navigator.serviceWorker.register=function(){return Promise.reject(new Error('sandbox'));}); }catch(e){}
})();
