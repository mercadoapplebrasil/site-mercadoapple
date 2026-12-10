/* Mercado Apple: recebe a notificação e mostra. O texto vem do nosso script; se falhar, vale o aviso.json do site. */
self.addEventListener("install", function(){ self.skipWaiting(); });
self.addEventListener("activate", function(e){ e.waitUntil(self.clients.claim()); });
self.addEventListener("push", function(e){
  var local=function(){ return fetch("/aviso.json?t="+Date.now(), {cache:"no-store"}).then(function(r){ return r.json(); }); };
  /* o servidor devolve o aviso mais novo entre os canais deste endereço em que ESTE aparelho está inscrito (site e painel /adm) */
  e.waitUntil(self.registration.pushManager.getSubscription().then(function(s){ return fetch("https://script.google.com/macros/s/AKfycbwTXmlf5700IKkkn9KEol27qTDa4AaQzSnj7fDVmZSCJBTBgXOPOsgkc29HC7PqpWewgQ/exec?site="+["mercado", "mercado-adm"].join(",")+"&ep="+encodeURIComponent(s?s.endpoint:"")+"&t="+Date.now()); }).then(function(r){ return r.json(); }).then(function(a){ if(!a||!a.texto) throw 0; return a; }).catch(local).catch(function(){ return {}; }).then(function(a){
    return self.registration.showNotification(a.titulo || "Mercado Apple", { body: a.texto || "Tem novidade no site.", icon: "/img/w/icon-192.png", badge: "/img/w/icon-192.png", tag: "mercado-"+(a.id||""), data: { url: a.url || "/" } });
  }));
});
self.addEventListener("notificationclick", function(e){ e.notification.close(); var u=(e.notification.data&&e.notification.data.url)||"/";
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(function(L){ for(var i=0;i<L.length;i++){ if("focus" in L[i]){ L[i].navigate&&L[i].navigate(u); return L[i].focus(); } } return self.clients.openWindow(u); }));
});
