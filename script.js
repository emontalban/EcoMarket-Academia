"use strict";
/* Estado local y navegación. La página funciona sin backend ni API externa. */
const $ = id => document.getElementById(id);
const sections = ["inicio","fundamentos","seguridad","practica","laboratorio","adaptacion","evaluacion"];
const titles = ["Inicio","Fundamentos","Seguridad y 24 h","Práctica guiada","Laboratorio EcoMarket","Adaptación a WhatsApp","Evaluación y entrega"];
const storageKey = "ecomarket-academia-v1";
function loadProgress(){
  try { return JSON.parse(localStorage.getItem(storageKey)) || {}; }
  catch { return {}; }
}
const memory = { complete:[], guide:[], deliverables:[], score:null, teacher:false, ...loadProgress() };
function save(){try{localStorage.setItem(storageKey,JSON.stringify(memory));}catch{/* Trabaja en memoria si no se permite almacenamiento. */}}
let current = "inicio";
function renderProgress(){
  $("progress-bar").value=memory.complete.length;
  $("progress-value").textContent=Math.round(memory.complete.length/sections.length*100)+"%";
  $("progress-caption").textContent=memory.complete.length+" de "+sections.length+" módulos completados";
  document.querySelectorAll(".nav-link").forEach(a=>a.classList.toggle("completed",memory.complete.includes(a.dataset.section)));
  $("complete-page").textContent=memory.complete.includes(current)?"✓ Módulo completado":"Marcar módulo completado";
  $("complete-page").setAttribute("aria-pressed",memory.complete.includes(current));
}
function navigate(){
  const target=location.hash.slice(1);
  current=sections.includes(target)?target:"inicio";
  sections.forEach(id=>$(id).hidden=id!==current);
  document.querySelectorAll(".nav-link").forEach(a=>{
    const active=a.dataset.section===current;
    a.classList.toggle("active",active);
    if(active) a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");
  });
  const i=sections.indexOf(current);
  $("breadcrumb").textContent=titles[i];
  $("prev-page").disabled=i===0;
  $("next-page").disabled=i===sections.length-1;
  $("sidebar").classList.remove("open");
  $("mobile-menu").setAttribute("aria-expanded","false");
  renderProgress();
  window.scrollTo(0,0);
}
window.addEventListener("hashchange",navigate);
$("prev-page").addEventListener("click",()=>location.hash=sections[sections.indexOf(current)-1]);
$("next-page").addEventListener("click",()=>location.hash=sections[sections.indexOf(current)+1]);
$("complete-page").addEventListener("click",()=>{
  memory.complete=memory.complete.includes(current)?memory.complete.filter(x=>x!==current):[...memory.complete,current];
  save();renderProgress();
});
$("mobile-menu").addEventListener("click",()=>{
  const opened=$("sidebar").classList.toggle("open");
  $("mobile-menu").setAttribute("aria-expanded",opened);
});
function applyTeacher(){
  document.body.classList.toggle("teacher",memory.teacher);
  $("teacher-toggle").setAttribute("aria-pressed",memory.teacher);
  $("teacher-toggle").textContent=memory.teacher?"Cambiar a modo alumno":"Modo profesora";
  $("mode-label").textContent=memory.teacher?"Modo profesora":"Modo alumno";
}
$("teacher-toggle").addEventListener("click",()=>{memory.teacher=!memory.teacher;save();applyTeacher();});
function presentation(on){
  document.body.classList.toggle("presentation",on);
  $("present-toggle").setAttribute("aria-pressed",on);
  $("exit-present").hidden=!on;
  $("sidebar").classList.remove("open");
}
$("present-toggle").addEventListener("click",()=>presentation(!document.body.classList.contains("presentation")));
$("exit-present").addEventListener("click",()=>presentation(false));
document.addEventListener("keydown",event=>{
  if(event.key==="Escape" && !$("image-dialog").open) presentation(false);
  if(!document.body.classList.contains("presentation")||["INPUT","TEXTAREA","SELECT","BUTTON"].includes(document.activeElement.tagName))return;
  if(event.key==="ArrowRight"&&sections.indexOf(current)<sections.length-1)location.hash=sections[sections.indexOf(current)+1];
  if(event.key==="ArrowLeft"&&sections.indexOf(current)>0)location.hash=sections[sections.indexOf(current)-1];
});
let toastTimer;
function notify(message){$("toast").textContent=message;$("toast").style.display="block";clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").style.display="none",2600);}
async function copyText(text){
  try{await navigator.clipboard.writeText(text);notify("Copiado al portapapeles");}
  catch{
    const area=document.createElement("textarea");area.value=text;document.body.append(area);area.select();
    const copied=document.execCommand("copy");area.remove();notify(copied?"Copiado al portapapeles":"Selecciona y copia el texto manualmente");
  }
}
document.addEventListener("click",event=>{
  const button=event.target.closest("[data-copy],[data-copy-target]");
  if(button)copyText(button.dataset.copy??$(button.dataset.copyTarget).textContent);
});

/* Simulador del reloj de atención. El tiempo mide el último mensaje del cliente. */
function updateWindow(){
  const hours=Number($("hours").value),never=$("never").checked,optin=$("optin").checked,approved=$("approved").checked,revoked=$("revoked").checked;
  const open=!never&&hours<24;
  $("hours-output").textContent=never?"—":hours;
  $("hours").disabled=never;
  $("window-badge").textContent=open?"Ventana abierta":"Ventana cerrada";
  $("window-badge").className="tag "+(open?"green":"red");
  let result,reason,example;
  if(revoked){result="No enviar el aviso";reason="El cliente retiró su permiso para recibir avisos. La baja prevalece, aunque exista una ventana abierta o una plantilla.";example="Se registra la baja y no se envía la notificación. Si el cliente vuelve a solicitar ayuda, se atiende su consulta respetando sus preferencias.";}
  else if(open){result="Respuesta libre a la consulta";reason="Han pasado "+hours+" h desde que escribió el cliente. No se requiere plantilla para responder de forma pertinente. Para avisos proactivos, verifica también las preferencias.";example="Hola. Tu pedido EM-1059 ha salido del almacén.";}
  else if(optin&&approved){result="Enviar con plantilla aprobada";reason="No hay ventana abierta. La comunicación de pedido está autorizada y existe una plantilla Utility adecuada.";example="Plantilla pedido_enviado · Hola, Laura. Tu pedido EM-1059 ha salido del almacén.";}
  else{result="No enviar el aviso";reason=!optin&&!approved?"Faltan autorización y plantilla aprobada.":!optin?"No hay autorización para esta notificación iniciada por la empresa.":"Necesitas una plantilla aprobada por Meta.";example="Espera un nuevo mensaje del cliente o utiliza otro canal autorizado.";}
  $("window-result").textContent=result;$("window-reason").textContent=reason;$("window-example").textContent=example;
}
["hours","never","optin","approved","revoked"].forEach(id=>$(id).addEventListener("input",updateWindow));
$("reset-window").addEventListener("click",()=>{$("hours").value=0;$("never").checked=false;updateWindow();});

/* Práctica documentada con capturas reales y textos de ejemplo. */
const guide=[
 {title:"Crear un bot en Telegram",sub:"BotFather · API y token",steps:["Abre Telegram desde el navegador o el móvil. Busca @BotFather, comprueba que es el oficial y pulsa Iniciar.","Escribe /newbot. Elige EcoMarket como nombre, y un identificador distinto que termine en bot. El de nuestra práctica fue @EcoMarketPractica_bot; cada alumno debe elegir uno único.","BotFather confirma la creación y entrega un token para acceder a la Bot API. Guarda el original de forma segura: no lo pegues en este curso, en GitHub ni en las capturas."],note:"El bot ya existe, pero no sabe responder hasta que programamos o conectamos su comportamiento. Si el token se expone, revócalo con BotFather."},
 {title:"Personalizar y comprobar el perfil",sub:"Identidad de la tienda",steps:["Usa /setuserpic en BotFather, selecciona tu bot y adjunta el logo.","Usa /setabouttext para la biografía corta y /setdescription para la explicación larga. Selecciona el bot antes de enviar cada texto.","Desde otra cuenta, abre el bot. Comprueba nombre, foto, biografía y descripción. Pulsa Iniciar: verás /start, pero aún no hay automatización."],text:"🌱 EcoMarket | Asistente virtual de pedidos, envíos y consultas.",note:"Descripción larga: explica que es una tienda ficticia y que permite confirmar pedidos, consultar envíos, resolver dudas y contactar con atención. No es el mensaje de bienvenida automático.",images:[["01-perfil","Perfil real de EcoMarket antes de iniciar la conversación."]]},
 {title:"Conectar Telegram con Manychat",sub:"Integración oficial · Plan gratuito",steps:["Entra en https://manychat.com/ con tu cuenta. Selecciona Telegram y Conectar un bot existente.","Copia el token verdadero de BotFather y pégalo únicamente en el campo seguro de Manychat. No lo compartas.","Completa la configuración: Para mí, negocio, tienda online, actualizaciones de pedidos y automatización de consultas. Omite la suscripción al bot de actualizaciones si no la necesitas.","Verifica la pantalla de conexión y la etiqueta Free. No actives la oferta de prueba de 14 días."],images:[["02-objetivos","Objetivos de uso seleccionados en el asistente de Manychat."],["03-conexion","Confirmación real de conexión de EcoMarket."],["04-plan-free","La etiqueta FREE y la oferta separada de prueba de 14 días."]]},
 {title:"Crear el mensaje de bienvenida",sub:"Disparador y acción",steps:["Abre Configuración → Canales → Telegram → Mensaje de bienvenida. Pulsa Telegram Welcome Message.","En el Flow Builder aparecen Cuando... (trigger) y Welcome Message (acción). Pulsa Añadir texto.","Renombra o conserva el nombre del bloque. El disparador se activa cuando el usuario inicia el bot."],text:"🌱 ¡Hola! Te damos la bienvenida a EcoMarket.\n\nSoy el asistente virtual de nuestra tienda de productos ecológicos y sostenibles.\n\n¿En qué puedo ayudarte hoy?",images:[["05-configuracion","Configuración de Telegram y enlace al mensaje de bienvenida."],["06-flow-builder","Disparador de bienvenida y primer bloque de mensaje."]]},
 {title:"Construir el primer recorrido de pedido",sub:"Botones y ramificaciones",steps:["Añade el botón 🛒 Confirmar pedido al mensaje de bienvenida. En el botón selecciona Telegram → Enviar mensaje → Listo.","Nombra el bloque Resumen del pedido. Introduce el producto ficticio botella de bambú, 1 unidad, 15 €, EM-1058 y pregunta si confirma.","En el resumen añade ✅ Confirmar y ❌ Cancelar. Cada botón crea un mensaje diferente: Pedido confirmado o Pedido cancelado. No conectes Siguiente paso: queremos esperar la elección.","Al final de cada respuesta agrega 🏠 Volver al menú y selecciona el paso existente Welcome Message."],text:"🛒 Resumen de tu pedido\nNúmero: EM-1058\nProducto: Botella reutilizable de bambú\nCantidad: 1 unidad\nImporte: 15,00 €\n¿Deseas confirmar tu pedido?",images:[["07-boton","Configuración de un botón que envía otro mensaje."],["08-ramificacion","El botón conecta con un bloque nuevo."],["09-confirmacion","Flujo inicial corregido: resumen antes de confirmar."]],note:"Esta versión inicial se reemplazará más adelante por la gestión mediante códigos. Es importante para aprender a organizar la decisión del cliente."},
 {title:"Diseñar preguntas frecuentes y el menú",sub:"Navegación y experiencia de usuario",steps:["Añade al menú principal 📦 Envíos y conéctalo a un mensaje de información: 48–72 h, gastos 3,95 €, gratis en pedidos superiores a 50 €.","Añade ❓ Consultas y crea el bloque Preguntas frecuentes. En él añade 🔄 Devoluciones, 🕐 Horario y 🏠 Volver al menú.","Configura la respuesta de devoluciones con 30 días ficticios; el horario es lunes a viernes de 9 a 18 h, sin atención humana fines de semana y festivos.","En todos los bloques informativos agrega Volver al menú, conectado al Welcome Message mediante el círculo del botón, no Siguiente paso."],note:"En nuestra versión los títulos de botones debían quedar por debajo de 20 caracteres. Probamos navegación y acortamos nombres. Los plazos y precios son ficticios."},
 {title:"Gestionar el consentimiento y la baja",sub:"Opt-out real",steps:["Añade 🔕 Cancelar avisos al menú principal y enlaza un mensaje Despedida por baja.","Crea un bloque de acciones unido mediante Siguiente paso. Pulsa + Acción → Datos de contacto → Establecer opción de salida para Telegram.","Renombra el bloque Baja de comunicaciones. No añadas un regreso al menú después de cancelar. El texto se envía antes de la acción.","Después de publicar, desde la cuenta de cliente pulsa Cancelar avisos y verifica en Contactos que pasa a desuscrito. Escribe Subscribe para recuperar la suscripción."],text:"🔕 Has solicitado dejar de recibir comunicaciones automáticas de EcoMarket.\n\nRespetamos tu decisión y procederemos a cancelar tu suscripción.\n\nGracias por confiar en nosotros. 🌱",images:[["10-opt-out","Acción de salida para Telegram (no eliminar contacto)."],["11-accion-baja","Configuración de la acción en el flujo antes de insertar el mensaje."],["12-prueba-baja","Vista previa del mensaje de despedida."]],note:"La baja se verificó en la cuenta real. En WhatsApp hay que respetar las solicitudes de baja; separar avisos y promociones es una buena práctica."},
 {title:"Publicar y comprobar el funcionamiento",sub:"Vista previa · Publicación real",steps:["Pulsa Vista previa para recorrer todos los caminos. Corrige los bloques que se ejecutan sin esperar, botones largos y retornos ausentes.","Pulsa Publicar en vivo, activa el interruptor de disparador y comprueba que queda guardado.","En Telegram, escribe /start o inicia una conversación de prueba. Verifica los mensajes y botones reales. Si no reaparece la bienvenida, utiliza una conversación de prueba nueva o relanza la automatización.","Los mensajes antiguos no se modifican; solicita un menú nuevo después de publicar cambios."],images:[["13-disparador","El disparador inicialmente desactivado; hay que encenderlo."]]},
 {title:"Derivar a una persona",sub:"Bandeja de entrada",steps:["Añade 👤 Atención humana. Crea un mensaje que indique al cliente que escriba su consulta.","Desde Siguiente paso, crea el bloque amarillo Derivar a atención humana y selecciona Bandeja de entrada → Marcar conversación como abierta.","Publica. Desde Telegram escribe una duda que no esté prevista. En Manychat → Bandeja de entrada, filtra Chats abiertos y responde como agente.","Comprueba el mensaje en Telegram. Cuando se resuelva, marca la conversación como cerrada; cerrar no significa desuscribir."],images:[["14-atencion-humana","Acción real de marcar la conversación como abierta."],["15-filtros-inbox","Filtros de conversaciones abiertas, cerradas y todas."]]},
 {title:"Crear el disparador del pedido EM-1058",sub:"Keywords · Coincidencia exacta",steps:["Desde Automatizaciones crea una nueva automatización → Comenzar desde cero.","Pulsa Nuevo disparador → El usuario envía un mensaje → Palabra clave. Configura EM-1058 con coincidencia exacta.","Nombra la automatización Gestión pedido EM-1058 y muestra el estado Pendiente de confirmación, los datos iniciales y los botones Confirmar / Cancelar.","Al final de las dos ramas, añade Volver al menú → Iniciar otra automatización → Telegram Welcome Message.","Activa el disparador, publica y prueba em-1058 desde Telegram. Las palabras clave no distinguen mayúsculas, pero sí caracteres adicionales."],images:[["16-desde-cero","Ventana de plantillas: comenzamos desde cero."],["17-nuevo-disparador","Flow Builder vacío de la nueva automatización."]],note:"Free admite un máximo de tres disparadores de palabras clave personalizados según la guía consultada. Son códigos predefinidos, no una consulta a una base de datos."},
 {title:"Completar los otros dos pedidos",sub:"EM-1059 y EM-1060",steps:["Crea Gestión pedido EM-1059 con coincidencia exacta. Producto: 2 bolsas de algodón, 18 €, estado Enviado y entrega estimada 24–48 h.","Crea Gestión pedido EM-1060 con coincidencia exacta. Producto: 3 cepillos de bambú, 12 €, estado Entregado; ofrece información de devoluciones.","Cada mensaje incluye Volver al menú → Iniciar otra automatización → Telegram Welcome Message. La flecha debe salir del botón, no de Siguiente paso.","Activa, publica y prueba los dos códigos. Repite EM-1058 para comprobar que sigue funcionando."],note:"No permitimos cancelar ni confirmar un pedido que ya está enviado o entregado. Los estados de los tres ejemplos son fijos."},
 {title:"Integrar Mis pedidos en el menú",sub:"Refactorización del flujo",steps:["En Telegram Welcome Message renombra Confirmar pedido como 🛒 Mis pedidos; desconecta su acción antigua mediante la X.","Crea un mensaje Solicitar número de pedido. Indica los tres códigos de ejemplo y pide al usuario que los escriba.","Agrega Volver al menú. Deja Siguiente paso sin conectar, para que las keywords activen la automatización correspondiente.","Publica y prueba los tres códigos desde el menú nuevo. Solo cuando funcionen, elimina los bloques antiguos desconectados de resumen/confirmación/cancelación del flujo principal (no los de EM-1058)."],text:"🛒 Gestión de pedidos\nEscribe tu número de pedido para consultar su estado y las opciones disponibles.\n\nCódigos de ejemplo: EM-1058 · EM-1059 · EM-1060"},
 {title:"Responder a un código desconocido",sub:"Default Reply · Mensajes sin coincidencia",steps:["Prueba EM-9999. Si no responde, entra en Configuración → Telegram → Respuesta predeterminada.","Edita Telegram Default Reply si ya existe; sustituye el texto en inglés por un mensaje de ayuda y añade Volver al menú → Telegram Welcome Message.","Activa y publica si el plan lo permite. Prueba EM-9999 y un mensaje cualquiera. Comprueba que los tres códigos válidos siguen funcionando.","Si al activar la respuesta se alcanza un límite del plan, no contrates un plan: puedes reutilizar el menú como respuesta existente o reducir los pedidos de ejemplo."],text:"🤔 Lo siento, no he reconocido tu mensaje.\n\nComprueba que has escrito correctamente el número de pedido o regresa al menú principal para seleccionar otra opción.",images:[["18-respuesta-default","Respuesta predeterminada de Telegram antes de personalizarla."]],note:"El límite documentado de Free es cuatro automatizaciones en vivo. En la práctica de la autora, la respuesta predeterminada existente funcionó; no asumimos que siempre esté excluida del límite."},
 {title:"Evitar conflictos con la atención humana",sub:"Pausa, reactivación y pruebas finales",steps:["Prueba Atención humana y escribe una consulta. Si aparece además la respuesta predeterminada, existe un conflicto: el bot sigue activo.","En el bloque Derivar a atención humana, conserva Marcar conversación como abierta y añade Pausar todas las automatizaciones (si está disponible en Free). Selecciona 30 minutos.","Publica; prueba de nuevo. El agente debe responder desde Inbox y las respuestas automáticas no deben interferir. Durante la pausa, los disparadores y botones pueden no funcionar.","Cuando resuelvas la consulta, reanuda las automatizaciones o envía Telegram Welcome Message desde Inbox. Cierra la conversación. Respeta las solicitudes de baja incluso durante la pausa.","Realiza la comprobación final: bienvenida, tres códigos, código erróneo, confirmación/cancelación, FAQs, retorno, atención humana, baja y reactivación."],note:"La práctica no almacena compras ni sus estados; emula respuestas a códigos estáticos. Los datos de personas y pedidos reales requieren autenticación, permisos y un almacenamiento adecuado."}
];
function make(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;}
function updateGuideProgress(){
  $("guide-counter").textContent=memory.guide.length+" / "+guide.length;
  $("guide-progress").max=guide.length;$("guide-progress").value=memory.guide.length;
}
guide.forEach((g,i)=>{
  const details=make("details","guide"),summary=make("summary");
  summary.append(make("span","step-number",String(i+1).padStart(2,"0")));
  const heading=make("span","step-heading",g.title);heading.append(make("small","",g.sub));summary.append(heading,make("span","chevron","⌄"));details.append(summary);
  const body=make("div","guide-body"),ol=make("ol");
  g.steps.forEach(step=>ol.append(make("li","",step)));body.append(ol);
  if(g.text){const pre=make("pre","guide-text",g.text),btn=make("button","button secondary","Copiar texto");btn.type="button";btn.addEventListener("click",()=>copyText(g.text));body.append(pre,btn);}
  if(g.note)body.append(make("p","guide-note",g.note));
  if(g.images){
    const wrapper=make("div","guide-images");
    g.images.forEach(([file,caption])=>{
      const figure=make("figure","capture"),btn=make("button"),img=make("img");
      btn.type="button";btn.setAttribute("aria-label","Ampliar captura: "+caption);
      img.src="imagenes/capturas/"+file+".webp";img.alt=caption;img.loading="lazy";
      btn.append(img);figure.append(btn,make("figcaption","",caption));wrapper.append(figure);
      btn.addEventListener("click",()=>{$("image-full").src=img.src;$("image-full").alt=caption;$("image-title").textContent=caption;$("image-dialog").showModal();});
    });body.append(wrapper);
  }
  const lab=make("label","check-line"),check=make("input");check.type="checkbox";check.checked=memory.guide.includes(i);
  check.addEventListener("change",()=>{memory.guide=check.checked?[...new Set([...memory.guide,i])]:memory.guide.filter(n=>n!==i);save();updateGuideProgress();});
  lab.append(check,document.createTextNode(" He realizado esta etapa"));body.append(lab);details.append(body);$("guide-steps").append(details);
});
$("image-close").addEventListener("click",()=>$("image-dialog").close());
$("image-dialog").addEventListener("click",e=>{if(e.target===$("image-dialog"))$("image-dialog").close();});

/* Chatbot educativo: las tres keywords simulan datos fijos, como en la práctica. */
let subscribed=true,human=false,chatState="menu";
const menu="🌱 ¡Hola! Te damos la bienvenida a EcoMarket.\n\nSoy el asistente virtual de nuestra tienda de productos ecológicos y sostenibles.\n\n¿En qué puedo ayudarte hoy?";
const shipping="📦 Información sobre envíos\n\n🚚 Plazo de entrega: entre 48 y 72 horas laborables.\n💶 Gastos: 3,95 €.\n🎁 Envío gratuito en pedidos superiores a 50 €.";
const returns="🔄 Información sobre devoluciones\n\nDispones de 30 días desde la recepción para solicitar una devolución. Contacta con atención al cliente y ten a mano el número de pedido.";
const schedule="🕐 Horario de atención\n\nLunes a viernes: 9:00–18:00.\nSábados, domingos y festivos: cerrado.\nNuestro asistente virtual está disponible las 24 horas.";
function say(text,who="bot"){
  const bubble=make("div","bubble "+who,text);
  if(who!=="system")bubble.append(make("span","bubble-name",who==="user"?"Tú":who==="agent"?"Agente EcoMarket":"EcoMarket"));
  $("chat-log").append(bubble);$("chat-log").scrollTop=$("chat-log").scrollHeight;
}
function state(){
  $("lab-status").textContent=subscribed?human?"En atención humana":"Suscrito":"Desuscrito";
  $("subscription-state").textContent=subscribed?"Activa":"Baja";
  $("inbox-state").textContent=human?"Abierta":"Cerrada";
  $("automation-state").textContent=!subscribed?"Deshabilitadas":human?"Pausadas":"Activas";
  $("agent-reply").disabled=!human;$("agent-close").disabled=!human;
}
function options(){
  $("chat-options").replaceChildren();
  if(!subscribed||human){state();return;}
  const choices=chatState==="menu"?[["🛒 Mis pedidos","orders"],["📦 Envíos","shipping"],["❓ Consultas","faq"],["👤 Atención humana","human"],["🔕 Cancelar avisos","optout"]]:chatState==="faq"?[["🔄 Devoluciones","returns"],["🕐 Horario","schedule"],["🏠 Volver al menú","menu"]]:chatState==="pending"?[["✅ Confirmar","confirm"],["❌ Cancelar","cancel"],["🏠 Volver al menú","menu"]]:[["🏠 Volver al menú","menu"]];
  choices.forEach(([label,action])=>{const btn=make("button","",label);btn.type="button";btn.addEventListener("click",()=>{say(label,"user");choose(action);});$("chat-options").append(btn);});
  state();
}
function choose(action){
  if(action==="menu"){chatState="menu";say(menu);}
  if(action==="orders"){chatState="orders";say("🛒 Gestión de pedidos\n\nEscribe tu número de pedido para consultar su estado.\n\nCódigos de ejemplo: EM-1058 · EM-1059 · EM-1060");}
  if(action==="shipping"){chatState="end";say(shipping);}
  if(action==="faq"){chatState="faq";say("😊 Selecciona el tema sobre el que necesitas información.");}
  if(action==="returns"){chatState="end";say(returns);}
  if(action==="schedule"){chatState="end";say(schedule);}
  if(action==="confirm"){chatState="end";say("✅ ¡Pedido confirmado correctamente!\n\n📋 Número: EM-1058\n💶 Importe: 15,00 €\n🚚 Entrega estimada: 48–72 horas laborables.\n\nGracias por confiar en EcoMarket. 🌱");}
  if(action==="cancel"){chatState="end";say("❌ Tu pedido EM-1058 ha sido cancelado.\n\nNo se realizará ningún cobro.\nGracias por visitar EcoMarket. 🌱");}
  if(action==="human"){say("👤 Atención personalizada\n\nEscribe tu consulta y nuestro equipo te responderá lo antes posible.\nHorario: lunes a viernes, 9:00–18:00.");human=true;chatState="end";say("Bandeja de entrada abierta · Automatizaciones pausadas (simulación)","system");}
  if(action==="optout"){say("🔕 Has solicitado dejar de recibir comunicaciones automáticas de EcoMarket.\n\nRespetamos tu decisión y procederemos a cancelar tu suscripción.\n\nGracias por confiar en nosotros. 🌱");subscribed=false;human=false;say("Suscripción cancelada. Escribe Subscribe para reactivarla.","system");}
  options();
}
function processMessage(raw){
  const msg=raw.toLowerCase();
  say(raw,"user");
  if(["stop","unsubscribe"].includes(msg)){choose("optout");return;}
  if(["subscribe","start","/start"].includes(msg)&&!human){subscribed=true;choose("menu");return;}
  if(!subscribed){say("No se envían respuestas automáticas mientras estás desuscrito.","system");return;}
  if(human){say("Consulta recibida en Inbox. El bot permanece en pausa.","system");return;}
  if(msg==="em-1058"){chatState="pending";say("📋 Pedido EM-1058\nProducto: Botella reutilizable de bambú\nCantidad: 1 unidad\nImporte: 15,00 €\n🟠 Estado: Pendiente de confirmación\n\n¿Deseas confirmar o cancelar tu pedido?");}
  else if(msg==="em-1059"){chatState="end";say("📋 Pedido EM-1059\nProducto: Bolsa reutilizable de algodón\nCantidad: 2 unidades\nImporte: 18,00 €\n🚚 Estado: Enviado\nEntrega estimada: entre 24 y 48 horas laborables.");}
  else if(msg==="em-1060"){chatState="end";say("📋 Pedido EM-1060\nProducto: Cepillo de dientes de bambú\nCantidad: 3 unidades\nImporte: 12,00 €\n✅ Estado: Entregado\nSi necesitas una devolución, consulta nuestras condiciones o contacta con atención al cliente.");}
  else{chatState="end";say("🤔 Lo siento, no he reconocido tu mensaje.\n\nComprueba que has escrito correctamente el número de pedido o regresa al menú principal.");}
  options();
}
$("chat-form").addEventListener("submit",e=>{e.preventDefault();const raw=$("chat-input").value;if(!raw.trim())return;$("chat-input").value="";processMessage(raw);});
$("agent-reply").addEventListener("click",()=>{if(human)say("¡Hola! Soy del equipo de atención al cliente. Podemos ayudarte si el pedido todavía no ha salido del almacén. ¿Hay algo más que necesites?","agent");});
$("agent-close").addEventListener("click",()=>{if(human){human=false;say("Consulta resuelta · Chat cerrado · Automatizaciones reactivadas","system");choose("menu");}});
function resetChat(){subscribed=true;human=false;chatState="menu";$("chat-log").replaceChildren();$("chat-input").value="";say(menu);options();}
$("reset-chat").addEventListener("click",resetChat);

/* Adaptación de WhatsApp: menú, plantilla y clasificación. */
$("wa-list-toggle").addEventListener("click",()=>{const open=$("wa-list").hidden;$("wa-list").hidden=!open;$("wa-list-toggle").setAttribute("aria-expanded",open);$("wa-list-toggle").textContent=open?"Ocultar lista":"Ver opciones de lista";});
function templatePreview(){$("tpl-preview").textContent="Hola, "+($("tpl-name").value||"[nombre]")+".\n\nTu pedido "+($("tpl-order").value||"[número]")+" ha salido de nuestro almacén.\n\nLa entrega está prevista para el "+($("tpl-date").value||"[fecha]")+".\n\nGracias por confiar en EcoMarket.";}
["tpl-name","tpl-order","tpl-date"].forEach(id=>$(id).addEventListener("input",templatePreview));
const classifications=[
 ["Tu pedido EM-1059 ha sido enviado.","Utility","Es una actualización no promocional de una operación concreta."],
 ["Aprovecha un descuento del 20 % este fin de semana.","Marketing","Promociona una oferta."],
 ["Tu código de acceso de un solo uso es 458921.","Authentication","Verifica la identidad del usuario."],
 ["Te recordamos que tu cita confirmada es mañana a las 10:00.","Utility","Recuerda una reserva existente."]
];
let classIndex=0,classScore=0,classAnswered=false;
function renderClassification(){
  const panel=$("classify");panel.replaceChildren();
  if(classIndex>=classifications.length){
    panel.append(make("h3","",classScore+" de "+classifications.length+" respuestas correctas"));
    const restart=make("button","button secondary","Repetir clasificación");restart.type="button";restart.addEventListener("click",()=>{classIndex=0;classScore=0;classAnswered=false;renderClassification();});panel.append(restart);return;
  }
  const [message,answer,reason]=classifications[classIndex];
  panel.append(make("p","small","Mensaje "+(classIndex+1)+" de "+classifications.length),make("div","classify-message",message));
  const buttons=make("div","classification-buttons"),feedback=make("p","feedback"),next=make("button","button primary","Siguiente →");feedback.setAttribute("aria-live","polite");next.type="button";next.hidden=true;
  ["Utility","Marketing","Authentication"].forEach(candidate=>{
    const b=make("button","button secondary",candidate);b.type="button";
    b.addEventListener("click",()=>{if(classAnswered)return;classAnswered=true;if(candidate===answer)classScore++;feedback.textContent=(candidate===answer?"✓ Correcto. ":"✗ La categoría correcta es "+answer+". ")+reason;feedback.className="feedback "+(candidate===answer?"correct":"incorrect");buttons.querySelectorAll("button").forEach(x=>x.disabled=true);next.hidden=false;});buttons.append(b);
  });
  next.addEventListener("click",()=>{classIndex++;classAnswered=false;renderClassification();});panel.append(buttons,feedback,next);
}

/* Cuestionario con feedback, checklist de entrega y registro local exportable. */
const quiz=[
 {q:"¿Qué diferencia a la Cloud API de WhatsApp de una herramienta no oficial que emula una sesión Web?",options:["La API es un mecanismo autorizado por Meta.","Todas las herramientas con QR son ilegales.","No hay diferencia."],a:0,why:"La autorización del mecanismo es lo importante. Una conexión legítima también puede utilizar QR."},
 {q:"¿Desde cuándo se calculan las 24 horas de atención en WhatsApp Cloud API?",options:["Desde el último mensaje de la empresa.","Desde el último mensaje del cliente.","Desde la creación del número."],a:1,why:"Cada nuevo mensaje del cliente reinicia la ventana."},
 {q:"El cliente escribió hace 30 h y EcoMarket quiere avisarle de un envío. Hay permiso y plantilla aprobada. ¿Cómo se envía?",options:["Mensaje libre de texto.","Una plantilla Utility aprobada para ese propósito.","Un mensaje promocional cualquiera."],a:1,why:"Fuera de la ventana se necesita plantilla adecuada y permiso."},
 {q:"El cliente ha solicitado la baja de avisos. ¿Qué debe hacer EcoMarket?",options:["Enviar las actualizaciones igualmente.","Borrar necesariamente todos los datos del cliente.","Registrar y respetar la baja; detener los avisos."],a:2,why:"La retirada de consentimiento debe respetarse; desuscribir no equivale automáticamente a borrar una ficha."},
 {q:"¿Por qué utilizamos Telegram para la práctica?",options:["Telegram aplica todas las políticas de Meta.","Manychat Free permite conectarlo; WhatsApp no está incluido.","No necesita ninguna API."],a:1,why:"Telegram permite practicar automatización No-Code, pero no simula automáticamente las reglas de WhatsApp."},
 {q:"¿Qué es el token de BotFather?",options:["La contraseña personal de Telegram.","Una imagen para identificar al bot.","Una credencial secreta que permite controlar el bot mediante la API."],a:2,why:"Debe protegerse como una contraseña y revocarse si se expone."},
 {q:"Con la keyword exacta EM-1058, ¿qué entrada debería activar la automatización?",options:["em-1058","Mi pedido es EM-1058","EM1058"],a:0,why:"La coincidencia exacta ignora mayúsculas, pero no los caracteres adicionales."},
 {q:"¿Qué sucede al usar Siguiente paso donde deberíamos utilizar un botón?",options:["Espera siempre una elección del cliente.","Puede enviar el mensaje siguiente inmediatamente.","Crea una base de datos."],a:1,why:"Un siguiente paso puede ejecutarse sin interacción. El botón permite esperar una decisión."},
 {q:"¿Cómo evitamos que Default Reply interrumpa una atención humana?",options:["Pausar automatizaciones mientras el agente atiende y reanudar al terminar.","Desuscribir al cliente definitivamente.","Eliminar la bandeja de entrada."],a:0,why:"La pausa temporal evita interferencias; el agente puede reactivar y cerrar el chat."},
 {q:"¿Los pedidos de EcoMarket se consultan realmente en una base de datos?",options:["Sí, cada código obtiene un pedido privado.","No, son respuestas predefinidas con datos ficticios.","Sí, Manychat guarda automáticamente nuestro inventario."],a:1,why:"La práctica usa keywords y no actualiza persistentemente estados ni autentica pedidos."}
];
function renderQuiz(){
  $("quiz").replaceChildren();
  quiz.forEach((q,i)=>{
    const wrapper=make("div","question"),fieldset=make("fieldset");fieldset.append(make("legend","",(i+1)+". "+q.q));
    q.options.forEach((choice,j)=>{const label=make("label","quiz-option"),input=make("input");input.type="radio";input.name="q"+i;input.value=j;input.addEventListener("change",()=>{updateQuizCount();$("quiz-result").replaceChildren();document.querySelectorAll(".quiz-feedback").forEach(x=>x.remove());});label.append(input,document.createTextNode(choice));fieldset.append(label);});
    wrapper.append(fieldset);$("quiz").append(wrapper);
  });updateQuizCount();
}
function updateQuizCount(){const count=$("quiz").querySelectorAll("input:checked").length;$("quiz-count").textContent=count+" / "+quiz.length;}
$("quiz").addEventListener("submit",e=>e.preventDefault());
$("grade-quiz").addEventListener("click",()=>{
  if($("quiz").querySelectorAll("input:checked").length!==quiz.length){notify("Responde todas las preguntas antes de corregir.");return;}
  let score=0;const questionEls=$("quiz").querySelectorAll(".question");
  questionEls.forEach((el,i)=>{el.querySelector(".quiz-feedback")?.remove();const selected=Number(el.querySelector("input:checked").value),correct=selected===quiz[i].a;if(correct)score++;el.append(make("p","quiz-feedback feedback "+(correct?"correct":"incorrect"),(correct?"✓ Correcto. ":"✗ Respuesta correcta: "+quiz[i].options[quiz[i].a]+". ")+quiz[i].why));});
  memory.score=score;save();$("quiz-result").replaceChildren();const box=make("div","grade-box");box.append(make("h3","",score+" / "+quiz.length+" · "+score*10+" %"),make("p","",score>=8?"Excelente. Revisa las explicaciones antes de la entrega.":"Revisa las respuestas y vuelve a practicar las secciones necesarias."));$("quiz-result").append(box);$("quiz-result").scrollIntoView({block:"nearest"});
});
$("reset-quiz").addEventListener("click",()=>{memory.score=null;save();renderQuiz();$("quiz-result").replaceChildren();});
quiz.forEach((q,i)=>$("teacher-key").append(make("p","",(i+1)+". "+q.options[q.a]+" — "+q.why)));
const deliverables=["Respuestas a las tres preguntas guía con fuentes oficiales.","Definición de la tienda ficticia y objetivos de la automatización.","Capturas de la conexión, flujo, publicación y pruebas (sin tokens ni datos privados).","Mapa de confirmación de pedido y respuesta a dudas adaptado a WhatsApp.","Identificación de mensajes libres, plantillas y consentimiento.","Casos de prueba: código válido, desconocido, baja y atención humana.","Conclusiones y limitaciones de Telegram frente a WhatsApp."];
deliverables.forEach((d,i)=>{const label=make("label","check-line"),input=make("input");input.type="checkbox";input.checked=memory.deliverables.includes(i);input.addEventListener("change",()=>{memory.deliverables=input.checked?[...new Set([...memory.deliverables,i])]:memory.deliverables.filter(x=>x!==i);save();});label.append(input,document.createTextNode(d));$("deliverables").append(label);});
$("download-results").addEventListener("click",()=>{
  const output=["REGISTRO DE APRENDIZAJE · EcoMarket","Datos locales del navegador","Fecha: "+new Date().toLocaleDateString("es-ES"),"","Módulos completados: "+memory.complete.length+"/"+sections.length,...sections.map((s,i)=>(memory.complete.includes(s)?"✓ ":"○ ")+titles[i]),"","Etapas prácticas: "+memory.guide.length+"/"+guide.length,...guide.map((g,i)=>(memory.guide.includes(i)?"✓ ":"○ ")+g.title),"","Test: "+(memory.score===null?"Sin corregir":memory.score+"/"+quiz.length),"","Entregables:",...deliverables.map((d,i)=>(memory.deliverables.includes(i)?"✓ ":"○ ")+d)].join("\n");
  const url=URL.createObjectURL(new Blob([output],{type:"text/plain;charset=utf-8"}));const a=make("a");a.href=url;a.download="registro-ecomarket.txt";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
/* Inicialización */
applyTeacher();navigate();updateWindow();updateGuideProgress();resetChat();templatePreview();renderClassification();renderQuiz();
