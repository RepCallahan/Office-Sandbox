/* SANDBOX ONLY: a pretend office server for the phone app. Nothing here touches real data. */
(function(){
  var W='callahan-office.calvin-callahan.workers.dev', rf=window.fetch;
  var now=new Date(), iso=function(d){return d.toISOString();};
  var anns=[
    {id:'a1',title:'Office closed Friday',message:'The office is closed Friday for the holiday. Please finish time sheets by Thursday.',by:'Calvin Callahan',at:iso(now),pinned:true,read:false,ackReq:true,acked:false},
    {id:'a2',title:'New parking passes',message:'Parking passes for the new session are at the front desk.',by:'Amy Rose',at:iso(new Date(now-86400000*2)),read:true}
  ];
  var me={name:'Calvin Callahan',first:'Calvin',admin:true,emp:'calvin',role:'Representative'};

  try{
    var P='officehub.phone.', L=window.localStorage;
    if(!L.getItem(P+'token')){
      L.setItem(P+'token',JSON.stringify('sbx-token'));
      L.setItem(P+'me',JSON.stringify(me));
      L.setItem(P+'welcomed',JSON.stringify(true));
      L.setItem(P+'sk',JSON.stringify({s:'sbx-session',exp:Date.now()+30*86400000,keep:true}));
    }
  }catch(e){}
  function reply(p){
    switch(p.a){
      case 'pair': case 'unlock': return {ok:true,token:'sbx-token',s:'sbx-session',exp:Date.now()+8*3600000,keep:true,me:me};
      case 'sync': return {ok:true,st:'sbx1',badge:1,hub:{ok:true,announcements:anns,week:[],me:me},to:{ok:true,requests:[],balances:{}},feed:{ok:true,days:[],today:null},v5:{},ddConnected:true};
      case 'hub': return {ok:true,announcements:anns,week:[]};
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
