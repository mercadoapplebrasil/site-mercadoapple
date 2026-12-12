/* tema: claro por padrão; quem escolher o escuro no rodapé fica com ele salvo neste aparelho */
(function(){
  var d=document.documentElement, t;
  try{ t=localStorage.getItem("tema"); }catch(e){}
  if(t!=="claro"&&t!=="escuro") t="claro";
  d.setAttribute("data-tema",t);
  function meta(){ var m=document.querySelector('meta[name="theme-color"]'); if(m) m.setAttribute("content", d.getAttribute("data-tema")==="escuro"?"#000000":"#ffffff"); }
  meta();
  document.addEventListener("DOMContentLoaded",function(){
    meta();
    var b=document.getElementById("temaBt"); if(!b) return;
    function pinta(){ var e=d.getAttribute("data-tema")==="escuro", s=b.querySelector("span"); if(s) s.textContent=e?"Modo claro":"Modo escuro"; b.setAttribute("aria-label", e?"Mudar para o modo claro":"Mudar para o modo escuro"); b.setAttribute("aria-pressed", e?"true":"false"); }
    pinta();
    b.addEventListener("click",function(){ var n=d.getAttribute("data-tema")==="escuro"?"claro":"escuro"; d.setAttribute("data-tema",n); try{ localStorage.setItem("tema",n); }catch(e){} meta(); pinta(); });
  });
})();
