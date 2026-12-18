# EcoMarket Academy · Reto 5

Página educativa en español: **Automatización en WhatsApp Business sin que te bloqueen la cuenta**.

## Abrir el proyecto

1. Descomprime el ZIP en una carpeta de tu ordenador.
2. En Visual Studio Code, selecciona **Archivo → Abrir carpeta** y elige `automatizacion-mensajeria`.
3. Abre `index.html` con Chrome, Edge o Firefox. Puedes hacer doble clic en el archivo desde el Explorador de Windows. No necesitas instalar nada, ejecutar npm ni iniciar un servidor.
4. Si tienes instalada la extensión Live Server de VS Code, puedes usarla opcionalmente.

## Archivos

- `index.html`: estructura y contenido teórico, flujos y simuladores.
- `styles.css`: diseño, navegación lateral, diseño adaptable a pantallas y modo presentación.
- `script.js`: navegación, progreso, 14 etapas de práctica, chatbot simulado, ventana de 24 horas, plantillas, clasificación, cuestionario y exportación del registro.
- `imagenes/ecomarket.png`: logotipo original generado para el caso ficticio.
- `imagenes/capturas/`: 18 capturas reales aportadas durante la práctica. Las imágenes se pueden ampliar haciendo clic.
- `README.md`: estas instrucciones.

## Uso en clase

El itinerario contiene 7 módulos: inicio, fundamentos, seguridad, práctica guiada, laboratorio, adaptación y evaluación. Empieza por **Fundamentos** y avanza con los botones Anterior y Siguiente. Marca manualmente los módulos y las etapas completadas.

El **modo profesora** muestra sugerencias didácticas, solucionario y rúbrica. No es una zona autenticada ni oculta los contenidos de forma segura: es un control de presentación. El modo presentación oculta la navegación y permite avanzar o retroceder con los botones de la página y, cuando no se está editando un campo, las flechas del teclado. Escape o Salir de presentación vuelve a la vista normal.

### Caso de prueba del laboratorio

- EM-1058: pedido estático pendiente de confirmación, 15 €.
- EM-1059: pedido estático enviado, 18 €.
- EM-1060: pedido estático entregado, 12 €.
- EM-9999: respuesta predeterminada.
- Atención humana: simula abrir Inbox y una pausa de automatizaciones. Usa los controles para responder y resolver.
- Cancelar avisos: simula retirar el consentimiento. Escribe Subscribe para retomarlo.

El laboratorio no envía mensajes ni conecta el bot real; reproduce con fines educativos la lógica de la práctica. Los estados de los pedidos no se almacenan ni se alteran persistentemente, como ocurría en el ejemplo real sin base de datos. No hay identificación de clientes ni procesamiento de pagos.

La prueba real original se realizó con Telegram + Manychat Free; la adaptación a WhatsApp Cloud API es teórica y simulada. Ninguna plantilla se ha presentado o aprobado en Meta. Se usan ejemplos ficticios. El control de opt-in, opt-out y 24 horas en el simulador modela el comportamiento deseado, no una garantía de cumplimiento ni de ausencia de bloqueos.

## Progreso

Los módulos, etapas y resultados del test se guardan mediante LocalStorage cuando el navegador lo permite. Cada navegador conserva sus propios datos. No hay backend, autenticación, seguimiento centralizado ni transmisión de calificaciones. El registro de aprendizaje se descarga localmente como TXT.

Si el navegador no permite LocalStorage en archivos locales, el contenido y las actividades siguen funcionando, pero el progreso puede perderse entre sesiones. Para conservarlo, abre la web con Live Server o desde su futura URL de publicación.

## Publicación gratuita en GitHub Pages (opcional)

Después de revisar la página:

1. Crea un repositorio público, por ejemplo `automatizacion-mensajeria`.
2. Sube el contenido de la carpeta (incluidos `index.html`, `styles.css`, `script.js` y la carpeta de imágenes) a la raíz del repositorio. Revisa antes las capturas: no deben contener información privada ni tokens.
3. En **Settings → Pages**, configura la publicación desde la rama principal (por ejemplo `main`) y la carpeta raíz.
4. Cuando GitHub termine la publicación, abre la URL que aparece.
5. Comprueba los enlaces, las imágenes y los simuladores desde el ordenador y desde un móvil.

No se ha publicado ningún repositorio ni web en nombre de la usuaria.

## Validación de esta entrega

Se validó la sintaxis de JavaScript, el árbol HTML, las referencias de archivos, los IDs y la existencia de las 18 capturas. Se ejecutaron comprobaciones de lógica en un entorno DOM de pruebas: navegación, progreso, ventana de atención, códigos, respuesta predeterminada, pausa/continuación, baja, reactivación, personalización de plantilla, clasificación, modo docente y test.
La comprobación visual en navegador real no pudo realizarse porque el entorno bloqueaba abrir archivos locales y no tenía un ejecutable Chromium local completo. Se recomienda revisar las pantallas en el propio navegador antes de publicar, especialmente el diseño móvil.

## Fuentes

- Política de WhatsApp Business: https://whatsappbusiness.com/policy/
- Documentación de Cloud API: https://developers.facebook.com/documentation/business-messaging/whatsapp/overview/
- Telegram Bot API y tutorial: https://core.telegram.org/bots/api y https://core.telegram.org/bots/tutorial
- Manychat Free: https://help.manychat.com/es/articles/17742189-plan-free
- Conexión Telegram: https://help.manychat.com/es/articles/17742232-como-vincular-tu-cuenta-de-telegram-con-manychat
- Keywords: https://help.manychat.com/en/articles/17742064-how-to-use-keywords-trigger-in-manychat
- Respuesta predeterminada: https://help.manychat.com/en/articles/17742069-default-reply-in-manychat
- Pausa de automatizaciones: https://help.manychat.com/es/articles/17742075-como-pausar-todas-las-automatizaciones

Consultadas en diciembre de 2026. Los menús, límites, precios y políticas pueden cambiar.
