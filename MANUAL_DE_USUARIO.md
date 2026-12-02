# Manual de Usuario — Jurissim
## Simulador Judicial Interactivo con Sala de Audiencias 3D

---

## Tabla de Contenido

1. [Introducción y Propósito del Sistema](#1-introducción-y-propósito-del-sistema)
2. [Requisitos de Uso y Compatibilidad](#2-requisitos-de-uso-y-compatibilidad)
3. [Estructura General de la Interfaz](#3-estructura-general-de-la-interfaz)
4. [Paso 1: Ingreso de Expediente Judicial y Escáner con Cámara](#4-paso-1-ingreso-de-expediente-judicial-y-escáner-con-cámara)
5. [Paso 2: Cotejo y Calificación de la Causa](#5-paso-2-cotejo-y-calificación-de-la-causa)
6. [Paso 3: Asignación de Rol y Duración de la Audiencia](#6-paso-3-asignación-de-rol-y-duración-de-la-audiencia)
7. [Paso 4: Sala de Audiencias 3D y Simulación del Juicio Oral](#7-paso-4-sala-de-audiencias-3d-y-simulación-del-juicio-oral)
8. [Modo Inmersivo (Pantalla Completa)](#8-modo-inmersivo-pantalla-completa)
9. [Paso 5: Sentencia Judicial y Dictamen Pedagógico](#9-paso-5-sentencia-judicial-y-dictamen-pedagógico)
10. [Historial de Audiencias y Reportes Analíticos](#10-historial-de-audiencias-y-reportes-analíticos)
11. [Configuración de Sala y Parámetros de Voz](#11-configuración-de-sala-y-parámetros-de-voz)
12. [Continuar o Reiniciar una Simulación](#12-continuar-o-reiniciar-una-simulación)
13. [Preguntas Frecuentes y Solución de Problemas](#13-preguntas-frecuentes-y-solución-de-problemas)
14. [Glosario Rápido del Sistema](#14-glosario-rápido-del-sistema)

---

## 1. Introducción y Propósito del Sistema

**Jurissim** es una plataforma educativa de simulación de juicios orales diseñada para estudiantes, pasantes y docentes de Derecho. Permite practicar la litigación oral y la dirección judicial a partir de expedientes reales o académicos en un entorno tridimensional con locución oral, subtítulos, objeciones en tiempo real y evaluación pedagógica automatizada.

### Principios de funcionamiento
- **Fidelidad documental estricta:** Toda la simulación se apoya en los hechos, folios y pruebas del expediente cargado. El sistema evalúa si tus alegatos respetan las constancias de autos o si introducen afirmaciones no probadas.
- **Roles procesales activos:** Puedes desempeñar el rol de **Abogado del Demandante / Acusación**, **Abogado del Demandado / Defensa** o **Juez Presidente del Tribunal**.
- **Uso estrictamente formativo:** Las resoluciones y calificaciones emitidas tienen finalidad exclusivamente académica.

---

## 2. Requisitos de Uso y Compatibilidad

- **Dispositivos compatibles:** Computadoras de escritorio, portátiles, tabletas y teléfonos celulares (Android / iOS) mediante diseño responsivo.
- **Navegadores recomendados:** Google Chrome, Microsoft Edge, Mozilla Firefox o Safari actualizados con soporte WebGL para renderizado 3D.
- **Audio:** Altavoces o auriculares activos para escuchar las intervenciones orales de cada participante y los sonidos de sala (golpe de mazo judicial).
- **Cámara (opcional):** Necesaria únicamente si deseas digitalizar documentos físicos directamente desde el **Escáner Documental**. Por seguridad de los navegadores móviles, la cámara funciona cuando accedes desde `localhost` o a través de un enlace seguro **HTTPS**.

---

## 3. Estructura General de la Interfaz

Al ingresar a **Jurissim**, la pantalla se divide en cuatro áreas principales:

### 3.1 Barra Lateral Izquierda (Menú de Módulos)
En computadoras permanece fija a la izquierda; en celulares se abre y cierra mediante el botón de menú (☰) ubicado en la esquina superior izquierda.
- **Simulación de Audiencia:** Te lleva al flujo activo de la causa (carga, análisis, selección de rol, sala 3D o sentencia). Muestra un indicador verde parpadeante cuando existe una vista oral en curso.
- **Historial y Reportes:** Accede al archivo histórico de audiencias realizadas, visor de documentos originales y reportes estadísticos de desempeño.
- **Nueva Causa Judicial:** Aparece durante una simulación para reiniciar el flujo y comenzar con un nuevo expediente.
- **Configuración de Sala:** Abre el panel de ajustes de voces, volumen y velocidad de locución.
- **Locución Oral (Activa / Mute):** Interruptor rápido para activar o silenciar las voces en sala.
- **Pie institucional:** Muestra la marca **Jurissim — Todos los derechos reservados**.

### 3.2 Barra Superior (Encabezado)
- Muestra el título **Sala de Vistas Orales**, la insignia **Jurissim** y, cuando ya cargaste un expediente, el número o nombre de la causa activa en el centro.

### 3.3 Área Central de Trabajo
Muestra el paso actual del proceso en el que te encuentras.

### 3.4 Barra Inferior de Progreso Procesal
Indica visualmente las 5 grandes fases del sistema:
1. **Expediente Judicial**
2. **Análisis Documental**
3. **Asignación de Rol**
4. **Audiencia en Sala**
5. **Sentencia y Fallo**

---

## 4. Paso 1: Ingreso de Expediente Judicial y Escáner con Cámara

En la pantalla inicial (**Ingreso de Expediente Judicial**) dispones de tres maneras de iniciar:

### Opción A: Subir un archivo desde tu dispositivo
1. Haz clic sobre el recuadro punteado **Seleccione o arrastre el expediente aquí** (o arrastra el archivo dentro del área).
2. Selecciona un documento en formato **PDF**, **DOCX / DOC** o **TXT** (peso máximo recomendado: 25 MB).
3. El sistema leerá automáticamente todas las páginas. Si el PDF proviene de imágenes escaneadas sin capa de texto, el sistema realizará una transcripción óptica automática página por página.

### Opción B: Escanear documento físico con cámara (Múltiples Fotos / PDF)
Ideal si tienes hojas impresas en físico y quieres convertirlas en un PDF liviano sin usar programas externos:
1. Haz clic en el botón **Escanear Documento con Cámara (Múltiples Fotos / PDF)**.
2. Se abrirá el **Escáner Documental** con visor en **formato vertical (3:4)** adaptado a hojas tamaño carta/A4 y guías doradas de alineación.
3. Si el navegador solicita permiso de cámara, presiona **Permitir**.
   - Puedes alternar entre la cámara trasera y la frontal usando el botón de rotación en la esquina superior derecha del visor.
   - Si ya tienes fotos guardadas en tu dispositivo, presiona **Cargar Fotos de Galería** para importar una o varias imágenes directamente.
4. Alinea la primera hoja dentro del marco punteado y presiona el botón circular de captura (**Capturar Folio**).
5. Cada fotografía capturada se comprime automáticamente para reducir su peso manteniendo la nitidez del texto y aparece en la lista lateral/inferior de **Folios Capturados**.
6. Repite la captura para todas las páginas que desees (puedes eliminar cualquier folio erróneo con el ícono de papelera).
7. Al finalizar, presiona **Generar PDF y Subir al Tribunal**. El sistema ensamblará un PDF multipágina comprimido y lo enviará automáticamente al siguiente paso.

### Opción C: Cargar Causa Penal Testigo
Si deseas probar rápidamente la plataforma sin subir archivos propios, haz clic en **Cargar Causa Penal Testigo (142/2024 - Estafa y Falsedad)** para iniciar con un expediente preconfigurado de 4 páginas.

> **Nota sobre audiencias pendientes:** Si anteriormente dejaste una audiencia en curso y recargaste o cerraste el navegador, aparecerá en la parte superior de esta pantalla el aviso **Audiencia en curso detectada** con los botones **Continuar donde quedé** o descartar el aviso.

---

## 5. Paso 2: Cotejo y Calificación de la Causa

Tras subir el documento, el sistema entra en la fase de examen documental:

1. **Indicador de progreso:** Muestra cuatro subetapas automáticas (*Ingesta de Autos*, *Puntos en Disputa*, *Cuadro de Hechos* y *Cuaderno de Prueba*).
2. **Resultados en 3 columnas:** Una vez finalizado el cotejo, visualizarás:
   - **Autos de la Causa:** Carátula identificada, tipo de procedimiento aplicable y resumen de la controversia.
   - **Hechos Acreditados (`H#`):** Lista numerada de los hechos extraídos del documento, cada uno acompañado del número de página original donde aparece.
   - **Pruebas y Personación:** Medios probatorios admitidos (documentales, testimoniales, periciales o materiales) y listado de intervinientes detectados (Juez, Acusación/Fiscal, Defensa y partes) con el género identificado para su representación 3D y vocal.
3. Presiona **Continuar a Asignación de Rol** para avanzar.

---

## 6. Paso 3: Asignación de Rol y Duración de la Audiencia

En **Asignación de Rol en Audiencia** configuras cómo participarás en sala:

### 6.1 Elección del Rol Procesal
Selecciona una de las tres tarjetas disponibles:
- **Abogado / Abogada del Demandante / Acusación:** Sostendrás la pretensión acusatoria o demanda, ubicado en la mesa izquierda de la sala.
- **Abogado / Abogada del Demandado / Defensa:** Ejercerás la contradicción procesal, excepciones y desacreditación probatoria desde la mesa derecha.
- **Juez Presidente del Tribunal:** Dirigirás la vista oral desde el estrado central, moderarás los turnos, resolverás objeciones y dictarás el veredicto. *(Nota: El titular del tribunal cuenta siempre con voz masculina solemne).*

*(Cada tarjeta muestra el nombre de la persona detectada en el expediente y la caracterización visual/vocal asignada).*

### 6.2 Elección de Duración Prevista de la Audiencia
Escoge el ritmo e intensidad del debate entre **4 opciones**:
- **3 minutos (Audiencia Exprés — ~6 turnos):** 1 ronda directa por etapa; ideal para prácticas rápidas y alegatos concisos.
- **5 minutos (Audiencia Estándar — ~8 turnos):** Ritmo procesal equilibrado con réplica y espacio para objeciones.
- **10 minutos (Audiencia Profundizada — ~12 turnos):** Incluye 2 rondas de debate fáctico y valoración detallada de pruebas.
- **20 minutos (Audiencia Integral — ~18 turnos):** Incluye de 3 a 4 rondas completas para interrogatorio exhaustivo y contradicción plena.

### 6.3 Inicio de la Vista Oral
Haz clic en **Constituir Tribunal e Ingresar a Sala**. Escucharás el golpe de mazo judicial y accederás a la sala 3D.

---

## 7. Paso 4: Sala de Audiencias 3D y Simulación del Juicio Oral

La sala de audiencias se organiza en una barra superior de estado procesal, dos paneles principales (Escena 3D y Panel de Debate) y una barra inferior de estados del expediente.

### 7.1 Barra Superior y Progreso de las 6 Etapas
En la parte superior se muestra:
- **Etapa activa** y **tiempo restante estimado** según la duración elegida.
- **Tu Rol en Estrados**.
- Controles rápidos:
  - **Modo Inmersivo:** Cambia la audiencia a pantalla completa sin distracciones.
  - **Voz Activa / Sin Voz:** Activa o silencia el audio de los personajes.
  - **Ajustes:** Abre la configuración de voz.
  - **Ver Autos / Ocultar Autos:** Muestra u oculta los hechos (`H#`) y pruebas del expediente dentro del panel derecho para consultarlos en cualquier momento sin salir de sala.
  - **Reiniciar:** Permite volver a comenzar la misma audiencia desde la Etapa 1 (previa confirmación).
  - **Emitir Fallo:** Concluye la vista oral y genera de inmediato la sentencia y evaluación pedagógica.
- **Indicador de las 6 Etapas Procesales:**
  1. `1. Introducción del Juez`
  2. `2. Argumento`
  3. `3. Contraargumento`
  4. `4. Réplica`
  5. `5. Refutación`
  6. `6. Veredicto Final`

### 7.2 Escena 3D y Controles de Cámara
- **Avatares diferenciados:** Los abogados, demandantes, demandados y el juez cuentan con modelos 3D diferenciados por rol y género. Quien tiene el uso de la palabra se ilumina con foco central y realiza animación al hablar.
- **Navegación libre:**
  - **Arrastrar con mouse o dedo:** Orbitar alrededor de la sala.
  - **Rueda del mouse / pellizco:** Acercar o alejar (zoom).
  - **Teclas `W`, `A`, `S`, `D`:** Desplazamiento libre en teclado.
- **Botones sobre el lienzo 3D (esquina superior derecha):**
  - **Sol / Luna:** Alterna entre iluminación clara y suave en sala.
  - **Íconos de cámara:** Enfoque automático al orador activo, vista general panorámica, estrado del tribunal, mesa de acusación, mesa de defensa y vista subjetiva desde tu puesto procesal.
- **Subtítulo dinámico (parte inferior del marco 3D):** Muestra en tiempo real quién habla y su texto exacto. Mientras se reproduce la voz, puedes pulsar **Saltar** para pasar de inmediato al siguiente turno sin esperar a que termine el audio.

### 7.3 Panel de Debate Procesal Forense (Interacción)
En la mitad derecha (o inferior en celulares) dispones de:
1. **Historial del debate:** Registro desplazable de todas las intervenciones dichas hasta el momento en la audiencia.
2. **Tu Turno de Intervención / Providencia Judicial:**
   - **3 Opciones Tácticas Sugeridas:** Cada opción indica la estrategia jurídica y su **Nivel de Riesgo** (*Bajo*, *Medio* o *Alto*). Haz clic en la tarjeta deseada para seleccionarla.
   - **Redacción Libre:** Si prefieres responder con tus propias palabras, escribe tu alegato o resolución en el cuadro de texto inferior. *(Importante: el sistema verifica que no inventes hechos ni pruebas ausentes en el expediente).*
3. **Acciones del turno:**
   - **Objeción (si eres Abogado):** Abre un modal para interponer en tiempo real una objeción (*Hecho no documentado ni probado*, *Pregunta capciosa o sugestiva*, *Impertinencia o inconducencia* o *Falta de relevancia probatoria*). El Juez resolverá de inmediato declarando *Ha lugar* o *No ha lugar*.
   - **Apercibir (si eres Juez):** Inserta una prevención disciplinaria formal para mantener el orden procesal en sala.
   - **Sostener en Audiencia / Pronunciar en Sala:** Envía tu intervención, reproduce tu turno y activa la respuesta de la contraparte y/o moderación del Juez.

---

## 8. Modo Inmersivo (Pantalla Completa)

Al pulsar **Modo Inmersivo** en la barra superior de la sala:

- La barra lateral y el encabezado desaparecen, ocupando el **100% de la pantalla** con la escena 3D.
- **En teléfonos celulares:** El Modo Inmersivo activa automáticamente la vista en **orientación horizontal (apaisada)**, ajustando la barra de controles, los subtítulos y las 3 tarjetas de respuesta en formato horizontal de 3 columnas para mayor comodidad visual.
- **Parte superior semi-transparente:**
  - Barra superior discreta y traslúcida con indicador de etapa y botones compactos (*Silenciar/Activar voz*, *Autos*, *Reiniciar*, *Fallo* y *Salir*).
  - Cuadro de **subtítulos traslúcido** arriba, dejando despejado el centro de la escena 3D, con botón **Saltar** para avanzar turnos rápidamente.
- **Parte inferior (Tus 3 respuestas):**
  - Las 3 opciones tácticas aparecen centradas en 3 columnas compactas.
  - Puedes elegir con un clic/toque o usando las teclas **`1`**, **`2`** y **`3`** del teclado.
  - Incluye botones compactos para **Objeción / Apercibir**, **Escribir Libre** (despliega cuadro de texto) y **Sostener en Audiencia / Pronunciar en Sala**.
- Presiona **Salir** o la tecla **`Escape`** para regresar a la vista estándar en cualquier momento.

---

## 9. Paso 5: Sentencia Judicial y Dictamen Pedagógico

Al concluir las 6 etapas (o al pulsar **Emitir Fallo**), accederás a la pantalla de evaluación final que contiene:

1. **Veredicto Final y Fundamentación Jurídica:** Resumen motivado de la resolución dictada por el tribunal según lo ocurrido en sala.
2. **Rúbrica de Puntuación Forense (sobre 100 puntos):**
   - **Coherencia Argumentativa:** Estructura lógica y pertinencia de tus intervenciones.
   - **Fidelidad al Expediente:** Apego estricto a los hechos reales del documento.
   - **Manejo de Pruebas:** Uso efectivo de las pruebas documentales, periciales y testimoniales.
3. **Observaciones y Recomendación Docente:** Retroalimentación constructiva personalizada.
4. **Fortalezas Identificadas** y **Áreas de Perfeccionamiento**.
5. **Acciones finales:**
   - **Imprimir / Descargar Sentencia:** Abre la vista de impresión del navegador para guardar el dictamen como PDF o imprimirlo en papel.
   - **Simular Nueva Causa Judicial:** Reinicia el sistema para cargar un nuevo caso.

---

## 10. Historial de Audiencias y Reportes Analíticos

Desde el botón **Historial y Reportes** en la barra lateral accederás a todo el registro persistido de simulaciones:

### 10.1 Pestaña: Causas Registradas
- **Búsqueda y Filtros:** Filtra audiencias por texto (carátula o número de causa), rol asumido (*Magistrado Presidente*, *Letrado Acusador*, *Letrado Defensor*) o estado (*En Debate Oral* / *Sentencia Dictada*).
- **Tarjetas de Causa:** Muestran tipo de proceso, estado, carátula, rol, fecha, cantidad de turnos/alegatos y calificación final (si concluyó).
  - Si la audiencia está **En Debate Oral (`en_curso`)**, muestra el botón **Continuar** para reanudarla exactamente donde la dejaste.
  - Todas las tarjetas incluyen **Reiniciar** para volver a practicar con ese mismo expediente desde cero.
- **Sincronizar BD:** Recarga los registros más recientes.

### 10.2 Pestaña: Detalle de Audiencia (Al abrir cualquier causa)
Al hacer clic en una causa del listado, se abre su expediente completo:
- **Barra de acciones superior:** Permite volver al listado, **Continuar Audiencia** (si sigue en curso), **Reiniciar Simulación**, **Imprimir Informe** o **Eliminar Registro**.
- **Ficha Institucional Superior:** Carátula, jurisdicción, fecha, calificación y un enlace opcional desplegable (**Ver síntesis de la controversia (Opcional)**).
- **Documento Original del Expediente (Visor PDF Literal):**
  - Muestra directamente el **PDF original subido por el usuario** renderizado página por página dentro de la propia pantalla (sin ventanas emergentes ni diálogos de *"Abrir archivo"*).
  - Incluye controles de navegación (**← Ant. / Sig. →**), botones rápidos por página (**Pág. 1, Pág. 2...**), control de zoom (**− / +**) y botón **Descargar**.
  - Adicionalmente, ofrece la pestaña opcional **Texto por Páginas** con buscador interno de palabras clave para localizar rápidamente cualquier pasaje del documento.
- **Historial de Respuestas y Alegatos:** Lista de cada respuesta emitida en tu rol, su estado de fidelidad (*Fiel a las Pruebas* o *Falta de Fidelidad Fáctica*), consecuencia jurídica y observación pericial.
- **Transcripción del Debate en Estrado:** Registro cronológico completo de todas las intervenciones orales de la sala.
- **Dictamen y Sentencia Judicial Definitiva:** Fundamentación, fortalezas y áreas de mejora (si la audiencia ya tiene fallo).

### 10.3 Pestaña: Reportes y Analíticas
Panel estadístico agregado de toda tu práctica en la plataforma:
- **4 Tarjetas KPI:** *Total Audiencias* (y cuántas concluyeron con fallo), *Promedio General* sobre 100, *Tasa de Fidelidad* y *Alegatos Evaluados*.
- **Desglose de Competencias Globales:** Barras de progreso promedio en Coherencia Jurídica, Fidelidad a los Hechos y Uso Estratégico de Pruebas.
- **Distribuciones:** Conteo de causas simuladas por **Materia Procesal** y por **Roles Simulados**.

---

## 11. Configuración de Sala y Parámetros de Voz

Accesible desde **Configuración de Sala** en la barra lateral o mediante el botón **Ajustes** dentro de la sala de audiencias:

1. **Motor de Síntesis Vocal:**
   - **Voz de Estudio (Alta Definición) *(Recomendada)*:** Genera locución natural diferenciada por rol y género.
   - **Sintetizador Local del Sistema *(Respaldo)*:** Utiliza las voces instaladas en tu sistema operativo o navegador sin consumir datos externos.
2. **Timbres Preconfigurados por Rol:**
   - **Presidencia / Juez:** Voz masculina solemne asignada de forma permanente.
   - **Abogado Acusador / Demandante** y **Abogado Defensor / Demandada:** Asignación automática masculina o femenina según el género del letrado en el expediente, con botones de **Probar Voz**.
3. **Controles de Audio:**
   - **Volumen de Locución:** Deslizador de `0%` a `100%` con atajos rápidos (*0% Mudo*, *50% Medio*, *100% Máx.*) y botón *Silenciar/Activar*.
   - **Cadencia de Elocución:** Ajusta la velocidad de habla entre `0.80x` (pausado) y `1.25x` (rápido).
   - **Modulación Dinámica de Turno:** Activa o desactiva la adaptación automática de entonación y género según quién hable.
4. **Control de Expediente:** Botón **Iniciar Nueva Causa** para descartar la simulación actual y volver al inicio.
5. Presiona **Guardar Parámetros y Volver a Sala** (o **Aplicar Cambios**) para guardar tus preferencias en el navegador.

---

## 12. Continuar o Reiniciar una Simulación

**Jurissim** guarda automáticamente cada intervención y decisión en la base de datos a medida que avanza la audiencia:

- **Si cerraste o recargaste el navegador por error:** Al volver a entrar a la pantalla inicial verás el recuadro **Audiencia en curso detectada**; haz clic en **Continuar donde quedé** para retomar la sala en el último turno pendiente con sus opciones activas.
- **Si dejaste una audiencia pendiente días atrás:** Ve a **Historial y Reportes → Causas Registradas**, localiza cualquier causa con estado *En Debate Oral* y presiona **Continuar**.
- **Si quieres repetir un caso desde el principio:**
  - Dentro de la sala 3D, presiona **Reiniciar** en la barra superior para comenzar de nuevo desde la Etapa 1 con el mismo rol y duración.
  - Desde **Historial y Reportes**, presiona **Reiniciar** en cualquier causa (en curso o concluida) para volver a elegir rol o duración con ese mismo expediente ya analizado.

---

## 13. Preguntas Frecuentes y Solución de Problemas

- **Al abrir el Escáner con Cámara en mi celular, aparece un error de permisos o no inicia:**
  - Verifica haber aceptado el permiso de cámara en tu navegador y asegúrate de estar ingresando mediante una dirección segura **HTTPS** (por ejemplo, a través de un túnel seguro) o `http://localhost` en PC. Como alternativa inmediata, puedes usar **Cargar Fotos de Galería** dentro del mismo modal.
- **No escucho las voces en la sala de audiencias:**
  - Revisa que el interruptor de **Locución Oral** en la barra lateral o superior diga **Voz Activa**, y verifica en **Configuración de Sala** que el **Volumen de Locución** no esté en `0%`. Algunos navegadores móviles requieren un primer toque en pantalla antes de habilitar el audio automático.
- **Subí un PDF escaneado (solo imágenes) y tarda unos segundos más en analizar:**
  - Es normal: cuando el PDF no contiene texto seleccionable, el sistema procesa ópticamente las imágenes de cada página antes de estructurar los hechos y pruebas.
- **En Historial, una causa antigua indica que no tiene el archivo PDF original en disco:**
  - Las causas creadas antes de habilitar el almacenamiento literal del archivo original conservan únicamente su texto extraído por páginas (disponible en la pestaña **Texto por Páginas**). Todas las causas subidas o escaneadas a partir de la versión actual muestran su PDF original completo página por página.
- **¿Qué pasa si escribo en texto libre un hecho que no está en el expediente?**
  - El control de fidelidad detectará la inconsistencia respecto a los folios originales, emitirá una observación de peritaje y podrá penalizar la puntuación de *Fidelidad al Expediente* en la evaluación final.

---

## 14. Glosario Rápido del Sistema

- **Autos / Expediente:** Conjunto de piezas documentales, hechos y pruebas que integran la causa judicial cargada.
- **Folio / Página:** Cada hoja numerada perteneciente al documento original del expediente.
- **Táctica Procesal (Riesgo Bajo / Medio / Alto):** Orientación estratégica de cada una de las 3 opciones sugeridas en tu turno; las opciones de riesgo alto pueden generar mayor impacto o provocar objeciones si no están sólidamente respaldadas en autos.
- **Control de Fidelidad Fáctica:** Verificación automática que contrasta las afirmaciones del participante contra los hechos y pruebas documentados en el expediente.
- **Modo Inmersivo:** Vista a pantalla completa centrada en el tribunal 3D, con subtítulos traslúcidos superiores y tarjetas de decisión en primer plano.

---

*Documentación de Usuario — **Jurissim** • Simulador Judicial Interactivo*
