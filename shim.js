
(function(){
  var real; var db=null; window.__saves=[]; window.__canWrite=true;
  var tProxy=new Proxy({}, {get:function(_,k){
    if(k==='render') return function(cb){ setTimeout(cb,0); };
    if(k==='member') return function(){ return Promise.resolve({id:'m1',name:'Calvin Callahan',fullName:'Calvin Callahan',username:'calvin'}); };
    if(k==='memberCanWriteToModel') return function(){ return window.__canWrite; };
    if(k==='get'){ return function(sc,vi,key){ var m=window.__pd=window.__pd||{'board|shared|g':{u:'https://callahan-office.calvin-callahan.workers.dev',s:'sbxkey',on:1}}; if(arguments.length===1){return Promise.resolve(m[sc+'|shared']||{});} var v=m[sc+'|'+vi+'|'+key]; if(vi==='shared'&&key===undefined){return Promise.resolve(undefined);} return Promise.resolve(v===undefined?undefined:JSON.parse(JSON.stringify(v))); }; }
    if(k==='set'){ return function(sc,vi,key,val){ var m=window.__pd=window.__pd||{}; if(arguments.length===2||typeof key==='undefined'&&val===undefined){ var o=key; if(val===undefined&&typeof vi==='object'){o=vi;vi='shared';} } if(typeof key==='object'&&val===undefined){ Object.keys(key).forEach(function(kk){m[sc+'|'+vi+'|'+kk]=JSON.parse(JSON.stringify(key[kk]));}); } else { m[sc+'|'+vi+'|'+key]=JSON.parse(JSON.stringify(val)); } return Promise.resolve(); }; }
    if(k==='remove'){ return function(sc,vi,key){ var m=window.__pd=window.__pd||{}; delete m[sc+'|'+vi+'|'+key]; return Promise.resolve(); }; }
    if(k==='cards'||k==='lists') return function(){ return Promise.resolve([]); };
    if(k==='board') return function(){ return Promise.resolve({id:'sbxboard',name:'Sandbox board',members:[{id:'m1',fullName:'Calvin Callahan',username:'calvin'},{id:'m2',fullName:'Amy Rose Murphy',username:'amyrose'},{id:'m3',fullName:'Kaitlyn Wender',username:'kaitlyn'}]}); };
    if(k==='organization') return function(){ return Promise.resolve({id:'sbxorg'}); };
    if(k==='getContext') return function(){ return {board:'sbxboard',member:'m1',card:null,permissions:{board:'write'}}; };
    if(k==='sizeTo'||k==='closeModal'||k==='closePopup') return function(){ return Promise.resolve(); };
    return function(){ return Promise.resolve(); };
  }});
  window.TrelloPowerUp={iframe:function(){return tProxy;}};
  Object.defineProperty(window,'BudgetSync',{configurable:true,get:function(){return real;},set:function(v){
    real=v;
    v.createStore=function(){
      function seed(){
        var b=v.emptyBudget(25000,5000,'2026-07-01');
        b=v.withMeta(b,{g:['Printing and mail','Travel']});
        var d=[['Print Newsletters',3500,0],['Postage-Bulk Mail',2500,0],['Print Postcards',2000,0],['In-District Travel-Staff',2200,1],['Out-State Travel-Leg',1800,1],['Flags',250,-1],['Subscriptions',600,-1]];
        d.forEach(function(x){b=v.upsertPlannedCategory(b,{name:x[0],planned:x[1],group:x[2]});});
        b.c.forEach(function(c){ if(c.name==='Out-State Travel-Leg') c.planned=1800; });
        function idOf(n){return b.c.filter(function(c){return c.name===n;})[0].id;}
        var ex=[['2026-12-03','Newsletter run',2410,'Print Newsletters'],['2026-12-04','Postage',1900,'Postage-Bulk Mail'],['2026-12-05','Flights',2100,'Out-State Travel-Leg'],['2026-12-06','Mileage',900,'In-District Travel-Staff']];
        ex.forEach(function(e,i){ b=v.upsertExpense(b,{id:'e'+i,date:e[0],desc:e[1],amount:e[2],by:'Maya',catPacked:'#'+idOf(e[3])}); });
        b=v.upsertExpense(b,{id:'e9',date:'2026-12-07',desc:'Misc',amount:75,by:'Jordan',catPacked:'Gift cards'});
        return b;
      }
      return {
        load:function(){ if(!db) db=seed(); return Promise.resolve(JSON.parse(JSON.stringify(db))); },
        save:function(b){ window.__saves.push(JSON.parse(JSON.stringify(b))); db=JSON.parse(JSON.stringify(b)); return Promise.resolve(b); },
        remove:function(){return Promise.resolve();}
      };
    };
  }});
})();
(function(){
  var W='callahan-office.calvin-callahan.workers.dev';
  var rf=window.fetch;
  window.fetch=function(u,o){
    var s=String(u&&u.url||u);
    if(s.indexOf(W)>-1||s.indexOf('trellocdn')>-1){
      window.__mock=(window.__mock||[]);
      var body=o&&o.body; try{window.__mock.push(String(body).slice(0,120));}catch(e){}
      var pl={}; try{pl=JSON.parse(String(body).replace(/^[A-Z0-9]+:/,''));}catch(e){}
      var st=window.__office=window.__office||{}, out={ok:true,sandbox:true,v:1};
      if(pl.a==='get'){ var r=st[pl.app]; out=r?{ok:true,has:true,rev:r.rev,body:r.body,staged:false}:{ok:true,has:false,rev:0}; }
      else if(pl.a==='put'){ var o=st[pl.app]; var rev=(o?o.rev:0)+1; st[pl.app]={rev:rev,body:pl.body}; out={ok:true,rev:rev}; }
      return Promise.resolve(new Response(JSON.stringify(out),{status:200,headers:{'Content-Type':'application/json'}}));
    }
    return rf.apply(this,arguments);
  };
  var rx=XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open=function(m,u){ if(String(u).indexOf(W)>-1){arguments[1]='data:application/json,{"ok":true,"sandbox":true}';arguments[0]='GET';} return rx.apply(this,arguments); };
})();