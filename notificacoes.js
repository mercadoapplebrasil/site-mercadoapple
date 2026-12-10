/* Notificações: entrada no menu ou sino no topo, e painel para ligar, escolher os tipos e desligar, neste aparelho */(function(){
var SITE="mercado",APP="Mercado Apple",OPC=[["novidade", "Novidades da loja", "lançamentos e produtos que chegaram"]],URL_AV="https://script.google.com/macros/s/AKfycbwTXmlf5700IKkkn9KEol27qTDa4AaQzSnj7fDVmZSCJBTBgXOPOsgkc29HC7PqpWewgQ/exec",CHAVE="BP3mwAw_Cx5-83M1JYOlnMAJ0fv8g3hyv7MVThqGEl4BeL98MdwdPLU9Um1q1laZitIfcnqsvvOGoZaqeN5eSPw",ENTRADA={"antes": ".topo .igTopo", "classe": "ntfTopo", "id": "ntfBt", "html": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8\"/><path d=\"M10 20a2 2 0 0 0 4 0\"/><\/svg>"},SYNC=true,CH="ntf-off-"+SITE,SAI="ntf-sai-"+SITE;
var D=document,H=D.documentElement,T=null;
var SINO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>';
var XIS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
var COMP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(e){}return null;}
function off(){try{var l=JSON.parse(ls(CH)||"[]");return Array.isArray(l)?l:[];}catch(e){return [];}}
var ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
var app=navigator.standalone===true||!!(window.matchMedia&&matchMedia("(display-mode: standalone)").matches);
var pode=("serviceWorker" in navigator)&&("PushManager" in window)&&("Notification" in window);
function chave(){var b=atob(CHAVE.replace(/-/g,"+").replace(/_/g,"/")),o=new Uint8Array(b.length);for(var i=0;i<b.length;i++)o[i]=b.charCodeAt(i);return o;}
function post(o){return fetch(URL_AV,{method:"POST",mode:"no-cors",body:JSON.stringify(o)});}
function insc(){return navigator.serviceWorker.getRegistration().then(function(r){return r?r.pushManager.getSubscription():null;}).catch(function(){return null;});}
function inscreve(){return navigator.serviceWorker.register("/sw.js").then(function(){return navigator.serviceWorker.ready;}).then(function(r){return r.pushManager.getSubscription().then(function(x){return x||r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:chave()});});});}
function el(t,c,x){var e=D.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function bt(c,x){var b=el("button",c,x);b.type="button";return b;}
function esc(x){return String(x).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}

/* painel */
var dlg=el("dialog");dlg.id="ntfDlg";dlg.setAttribute("aria-labelledby","ntfDlgT");
dlg.innerHTML='<div class="nd-in"><div class="nd-top"><span class="nd-ic">'+SINO+'</span><h2 id="ntfDlgT" tabindex="-1" autofocus>Notificações</h2><button type="button" class="nd-x" aria-label="Fechar">'+XIS+'</button></div><div class="nd-c"></div></div>';
D.body.appendChild(dlg);
var C=dlg.querySelector(".nd-c");
function fecha(){if(dlg.close&&dlg.open)dlg.close();else{dlg.removeAttribute("open");H.classList.remove("nd-trava");}}
dlg.querySelector(".nd-x").addEventListener("click",fecha);
dlg.addEventListener("click",function(e){if(e.target===dlg)fecha();});
dlg.addEventListener("close",function(){H.classList.remove("nd-trava");if(location.hash==="#notificacoes"&&history.replaceState)history.replaceState(null,"",location.pathname+location.search);});
function st(x,on){var p=el("p","nd-st"+(on?" on":""));p.appendChild(el("i"));p.appendChild(D.createTextNode(x));return p;}

function pinta(e,sub,msg){clearTimeout(T);C.textContent="";var p,b;
 if(e==="ios"){
  C.appendChild(el("p",null,"No iPhone, as notificações chegam pelo app do site na Tela de Início. Leva 1 minuto:"));
  p=el("ol","nd-p");p.innerHTML='<li><span>No Safari, toque em <b>Compartilhar</b> '+COMP+'</span></li><li><span>Escolha <b>Adicionar à Tela de Início</b> e deixe <b>Abrir como app web</b> ligado</span></li><li><span>Abra o <b>'+esc(APP)+'</b> pelo ícone e volte em <b>'+(ENTRADA==="menu"?"Menu › Notificações":"Notificações (o sino no topo)")+'</b></span></li>';
  C.appendChild(p);return;}
 if(e==="nao"){C.appendChild(el("p",null,"Este navegador não recebe notificações. No iPhone, use o Safari e adicione o site à Tela de Início. No Android, use o Chrome."));return;}
 if(e==="bloq"){
  C.appendChild(st("Bloqueadas neste aparelho"));
  p=el("p","nd-mu");p.innerHTML=ios?'Para liberar, abra os <b>Ajustes</b> do iPhone, toque em <b>Notificações</b>, depois em <b>'+esc(APP)+'</b>, e ligue <b>Permitir Notificações</b>.':'Para liberar, toque no cadeado ao lado do endereço do site e permita as notificações.';
  C.appendChild(p);b=bt("nd-sec","Já liberei, conferir de novo");b.addEventListener("click",confere);C.appendChild(b);return;}
 if(e==="carr"){C.appendChild(el("p","nd-mu","Conferindo…"));return;}
 if(e==="off"){
  C.appendChild(st(msg||"Desligadas neste aparelho"));
  C.appendChild(el("p","nd-mu","Ligando, você recebe:"));
  var u=el("ul","nd-l");OPC.forEach(function(o){var li=el("li");li.appendChild(el("b","nd-t",o[1]));li.appendChild(el("small",null,o[2]));u.appendChild(li);});C.appendChild(u);
  b=bt("nd-cta","Ativar notificações");var er=el("p","nd-er");er.setAttribute("role","alert");er.hidden=true;
  b.addEventListener("click",function(){ativa(b,er);});C.appendChild(b);C.appendChild(er);return;}
 /* ligadas */
 C.appendChild(st(msg||"Ligadas neste aparelho",true));
 C.appendChild(el("p","nd-mu",OPC.length>1?"Escolha o que quer receber:":"Você recebe:"));
 var box=el("div","nd-op"),s=el("p","nd-s"),at=off();s.setAttribute("role","status");
 OPC.forEach(function(o){var lb=el("label"),tx=el("span"),i=el("input");tx.appendChild(el("b","nd-t",o[1]));tx.appendChild(el("small",null,o[2]));
  i.type="checkbox";i.setAttribute("role","switch");i.value=o[0];i.checked=at.indexOf(o[0])<0;i.addEventListener("change",function(){salva(sub,box,s);});
  lb.appendChild(tx);lb.appendChild(i);box.appendChild(lb);});
 C.appendChild(box);C.appendChild(s);
 b=bt("nd-sec","Desligar neste aparelho");b.addEventListener("click",function(){desliga(sub,b,s);});C.appendChild(b);}

function salva(sub,box,s){var l=[];Array.prototype.forEach.call(box.querySelectorAll("input"),function(i){if(!i.checked)l.push(i.value);});
 ls(CH,JSON.stringify(l));s.textContent="Salvando…";clearTimeout(T);
 T=setTimeout(function(){post({acao:"entra",site:SITE,endpoint:sub.endpoint,off:l}).then(function(){s.textContent=l.length===OPC.length?"Salvo. Com tudo desligado, você não recebe nada.":"Salvo neste aparelho.";},function(){s.textContent="Não deu para salvar agora. Confira a internet e tente de novo.";});},450);}
function ativa(b,er){b.disabled=true;b.textContent="Ativando…";er.hidden=true;
 Promise.resolve(Notification.requestPermission()).then(function(p){if(p!=="granted")throw p==="denied"?"neg":"pul";return inscreve();})
 .then(function(x){ls(SAI,null);return post({acao:"entra",site:SITE,endpoint:x.endpoint,off:off()}).then(function(){return x;});})
 .then(function(x){var c=D.getElementById("ntf");if(c)c.hidden=true;marca(true);pinta("on",x,"Pronto! Ligadas neste aparelho");})
 .catch(function(x){if(x==="neg"){pinta("bloq");return;}b.disabled=false;b.textContent="Ativar notificações";er.hidden=false;
  er.textContent=x==="pul"?"Toque em Ativar e escolha Permitir quando o aparelho perguntar.":"Não deu para ativar agora. Confira a internet e tente de novo.";});}
function desliga(sub,b,s){b.disabled=true;s.textContent="Desligando…";
 post({acao:"sai",site:SITE,endpoint:sub.endpoint}).catch(function(){}).then(function(){return sub.unsubscribe();})
 .then(function(){ls(SAI,"1");marca(false);pinta("off",null,"Pronto, desligadas neste aparelho");},function(){b.disabled=false;s.textContent="Não deu para desligar agora. Tente de novo.";});}
function confere(){if(ios&&!app)return pinta("ios");if(!pode)return pinta("nao");if(Notification.permission==="denied")return pinta("bloq");
 pinta("carr");insc().then(function(x){if(x){ls(SAI,null);marca(true);pinta("on",x);}else{marca(false);pinta("off");}});}
function abre(){confere();H.classList.add("nd-trava");if(dlg.showModal){if(!dlg.open)dlg.showModal();}else dlg.setAttribute("open","");}
window.abreNotificacoes=abre;

/* entrada: item do menu ou sino no topo */
var IT=null;
function marca(on){if(IT&&IT.tagName==="BUTTON")IT.setAttribute("aria-label",on?"Notificações (ligadas)":"Notificações");}
function item(){
 if(ENTRADA!=="menu"){var ref=D.querySelector(ENTRADA.antes);if(!ref)return null;
  var b=bt(ENTRADA.classe||"");b.id=ENTRADA.id;b.title="Notificações";b.setAttribute("aria-label","Notificações");b.setAttribute("data-ntf","");b.innerHTML=ENTRADA.html;
  ref.parentNode.insertBefore(b,ref);return b;}
 var a=el("a");a.setAttribute("href","#notificacoes");a.setAttribute("data-ntf","");
 var gv=D.querySelector("#gaveta .gv-nav");
 if(gv){a.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/></svg><span><b>Notificações</b><small>Ligar, desligar e escolher o que receber</small></span>';
  gv.appendChild(el("p","gv-cat","Preferências"));gv.appendChild(a);return a;}
 var m=D.querySelector("nav#gaveta")||D.getElementById("menu");if(!m)return null;
 a.textContent="Notificações";var r=m.querySelector('a[target="_blank"]')||m.querySelector(".ginfo");m.insertBefore(a,r||null);
 if(m.id==="gaveta")a.addEventListener("click",function(){var x=D.getElementById("gx");if(x)x.click();});
 return a;}
IT=item();if(IT)IT.addEventListener("click",function(e){e.preventDefault();setTimeout(abre,60);});
var h0=location.hash;try{var nv=performance.getEntriesByType("navigation")[0];if(nv&&/#notificacoes$/.test(nv.name))h0="#notificacoes";}catch(e){}
if(h0==="#notificacoes")setTimeout(abre,300);

/* quem já ligou: mantém a inscrição em dia (o endereço do aparelho pode mudar) */
if(SYNC&&pode&&!(ios&&!app)&&Notification.permission==="granted"&&!ls(SAI))
 inscreve().then(function(x){marca(true);return post({acao:"entra",site:SITE,endpoint:x.endpoint});}).catch(function(){});
})();
