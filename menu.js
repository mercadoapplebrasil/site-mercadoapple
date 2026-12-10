/* menu lateral (☰), igual ao da Lotérica da Avenida (gerado pelo menu_lateral.py) */
(function(){var D=document,g=D.getElementById("gaveta"),f=D.getElementById("mnFundo"),x=D.getElementById("gx");if(!g||D.getElementById("mbtn"))return;
var ref=D.querySelector(".topo .igTopo");if(!ref)return;
var b=D.createElement("button");b.type="button";b.id="mbtn";if("mnTopo")b.className="mnTopo";b.title="Menu";
b.setAttribute("aria-label","Abrir menu");b.setAttribute("aria-expanded","false");b.setAttribute("aria-controls","gaveta");b.innerHTML="<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M4 7h16M4 12h16M4 17h16\"/><\/svg>";
ref.parentNode.appendChild(b);
var t=null;
function abre(){clearTimeout(t);g.hidden=false;f.hidden=false;b.setAttribute("aria-expanded","true");D.documentElement.classList.add("mn-trava");x.focus();}
function fecha(v){if(g.hidden)return;f.hidden=true;b.setAttribute("aria-expanded","false");D.documentElement.classList.remove("mn-trava");g.hidden=true;if(v!==false)b.focus();}
b.addEventListener("click",abre);x.addEventListener("click",function(){fecha();});f.addEventListener("click",function(){fecha();});
D.addEventListener("keydown",function(e){if(g.hidden)return;if(e.key==="Escape"){fecha();return;}
 if(e.key==="Tab"){var L=g.querySelectorAll("a,button"),p=L[0],u=L[L.length-1];if(e.shiftKey&&D.activeElement===p){e.preventDefault();u.focus();}else if(!e.shiftKey&&D.activeElement===u){e.preventDefault();p.focus();}}});
g.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a");if(a&&!a.hasAttribute("data-ntf"))fecha(false);});
})();
