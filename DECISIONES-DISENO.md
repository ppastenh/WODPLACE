Este archivo manda sobre la memoria de cualquier chat.

## PRINCIPIO DE WODPLACE (regla general de toda la app)

- **Fecha:** 2026-12-13
- **Estado:** VIGENTE
- **Regla:** no se muestran cantidades de apoyos/reacciones ni de comentarios en ninguna parte de la app (tarjetas, detalles, listas, avisos).
- **Motivo:** evitar que WODPLACE sea una competencia de popularidad, evitar comparaciones entre alumnos, reducir la presión por interacciones y mantener el foco en compartir y apoyar; la interacción se siente como apoyo, no como métrica.
- **Prueba:** `test:home-logic` falla si una tarjeta o detalle de publicaciones muestra un conteo. Los avisos del box (`app/community.tsx`) siguen con números hasta el pedido 9.

# Decisiones de diseño — WODPLACEtes

Cada decisión lleva su fecha y su estado. Lo que no está aquí no está decidido.

## (a) Rediseño desde cero

- **Fecha:** 2026-10-29
- **Estado:** VIGENTE
- **Antecedente:** el modo oscuro "Noche y cobre" (pasos a, b y c, hasta Comunidad, WOD, Plan y Contratos) quedó hecho y DETENIDO; no es la dirección actual. Etiqueta local `punto-antes-del-rediseno` sobre `eaca288`.

## (b) El modo claro actual debe quedar idéntico

- **Fecha:** 2026-10-29
- **Estado:** VIGENTE

## (c) Dirección

- **Fecha:** 2026-10-28 y 2026-10-29
- **Dirección:** sensación "premium y minimalista, elegante, con mucho aire". En Inicio protagonizan "ilustraciones o íconos propios".
- **Estado:** VIGENTE como intención. El concepto visual mostrado en el chat de seguridad está SIN CONFIRMAR.
- **REEMPLAZADA por (k)** (2026-10-30) en cuanto a la dirección de Inicio.

## (d) Descartado: carácter de marca CrossFit

- **Fecha:** 2026-10-28
- **Descartado:** el concepto de "carácter de marca CrossFit" con tipografía condensada y números grandes.

## (e) Fotos de Pexels

- **Tratamiento:** en blanco y negro o teñidas en cobre, siempre con velo oscuro.
- **`clase-piernas.jpg`:** https://www.pexels.com/es-es/foto/barra-negra-685530/ (recortada sin el logo de la zapatilla).
- **`frase-atardecer-cobre.jpg`:** https://www.pexels.com/es-es/foto/amanecer-paisaje-montanas-naturaleza-5669667/
- **Licencia Pexels:** uso comercial y modificación permitidos, sin atribución obligatoria.
- **Estado:** ELEGIDAS, EN PAUSA. No se integran en la dirección actual hasta nueva orden; siguen sin seguimiento en git.
- **ACTIVA** (2026-10-30; ver (o)): `home-banner-anillo.jpg` (Leon Mart, Pexels; sin tratamiento: la foto ya es oscura y cálida). Reemplazó a `clase-piernas.jpg` (era provisional, ver (n); eliminada del proyecto, queda en el historial de git). `frase-atardecer-cobre.jpg` sigue EN PAUSA.

## (f) Lema "Train · Connect · Evolve"

- **Estado:** descartado.

## (g) "Mi Box"

- "Mi Box" es un box ficticio de prueba.

## (h) Contraste mínimo

- 4,5:1 para texto normal.
- 3:1 para íconos y texto grande (24 px o más, o 18,66 px o más en negrita).

## (i) Estado presionado

- Sólido, nunca opacidad.

## (j) Método

- Un cambio a la vez, primero en la pantalla de desarrollo, y se revisa en el teléfono de Pía antes del siguiente.

## (k) Nueva dirección de Inicio

- **Fecha:** 2026-10-30
- **Decisión:** "Nueva dirección de Inicio: barra superior de carbón con logo centrado en Anton, banner fotográfico a todo el ancho con velo oscuro y tarjeta de vidrio (negro 55 a 65 % de opacidad, borde blanco muy sutil) con avatar, nombre del box y saludo, y una superficie crema (#F2E9DB) con esquinas superiores redondeadas para el contenido; menú inferior oscuro con Agenda elevado. Reemplaza el estado de (c); activa la foto clase-piernas.jpg de (e); (b) sigue vigente para Inicio real hasta mi aprobación."
- **Estado:** VIGENTE. Se trabaja SOLO en la pantalla de desarrollo "Estados de Inicio (dev)"; Inicio real no cambia hasta que Pía lo apruebe.

## (l) Ajuste del banner de Inicio

- **Fecha:** 2026-10-30
- **Decisión:** "Ajuste del banner de Inicio: la barra superior (menú, logo y campana) es un bloque sólido de carbón separado de la foto, y el banner empieza debajo de ella; reemplaza lo de la barra 'integrada sin separación' de (k); el banner es un 10 % más alto (foto con velo, medido bajo la barra); el saludo 'Hola, nombre' de la tarjeta de vidrio es más pequeño."
- **Estado:** VIGENTE. Se trabaja SOLO en la pantalla de desarrollo "Estados de Inicio (dev)"; Inicio real no cambia hasta que Pía lo apruebe.

## (m) Detalles del banner de Inicio

- **Fecha:** 2026-10-30
- **Decisión:** "Detalles del banner de Inicio: el alto baja un 5 % (de 202 a unos 192 dp); el borde de la tarjeta de vidrio es de cobre difuminado; el recuadro de cobre de la tarjeta (marcador del logo del box) es un poco transparente hasta que se agregue el logo definitivo, que será sólido; la foto se muestra con menos zoom."
- **Estado:** VIGENTE. Se trabaja SOLO en la pantalla de desarrollo "Estados de Inicio (dev)"; Inicio real no cambia hasta que Pía lo apruebe.

## (n) Foto del banner

- **Fecha:** 2026-10-30
- **Decisión:** "Foto del banner: se usa el recorte a todo el ancho (cover); la foto actual (clase-piernas.jpg) es PROVISIONAL y se cambiará; la nueva se mide en contraste antes de activarla."
- **Estado:** CUMPLIDA Y REEMPLAZADA por (o) (2026-10-30): la foto provisional se cambió por `home-banner-anillo.jpg`; la regla de medir el contraste antes de activar sigue vigente.

## (o) Foto del banner elegida

- **Fecha:** 2026-10-30
- **Decisión:** "Foto del banner: elegida la foto de Leon Mart (Pexels, anillo de gimnasia de madera con correa negra, poca luz) como home-banner-anillo.jpg, recorte a todo el ancho, 192 dp de alto; reemplaza a clase-piernas.jpg; las ilustraciones de línea (discos y barra) y las otras candidatas quedan descartadas por ahora; la foto se puede cambiar midiendo el contraste antes."
- **Estado:** VIGENTE. Se trabaja SOLO en la pantalla de desarrollo "Estados de Inicio (dev)"; Inicio real no cambia hasta que Pía lo apruebe.

## (p) Menú inferior

- **Fecha:** 2026-10-30
- **Decisión:** "Menú inferior: fondo carbón #0D0F10, igual a la barra superior, fijo abajo y extendido bajo la zona del sistema (insets.bottom); cinco opciones (Inicio, Comunidad, Agenda, Progreso y Perfil) con íconos lineales de trazo uniforme (Feather a 22 dp y la pesa de Progreso dibujada en SVG con el mismo trazo); íconos y rótulos inactivos en gris claro (#A29E94); opción seleccionada en cobre #B98250, con barra de acento de 3 px (siempre) y rótulo en negrita; Agenda es un botón circular central, elevado 14 dp (franja reservada dentro de la barra, que no capta toques), con fondo carbón y borde cobre (1,5 px; 2,5 px cuando está seleccionada). Rótulos de 11 sp en una sola línea. Presionado con color sólido (#25292D), sin opacidad; la opción ya seleccionada no se rellena al presionarla. Sin el indicador blanco del sistema (exigiría expo-navigation-bar, módulo nativo no instalado). Se aplica primero solo en la pantalla de desarrollo; la barra real no cambia hasta mi aprobación."
- **Pendiente (decisión sin tomar):** unificar la barra de Progreso (`RmBottomNav`, de 3 pestañas y colores del tema) con este menú. NO se unifica ahora.
- **Enmienda (2026-10-30, tras probar el prototipo en el teléfono de Pía):** "Sin barra de acento; la opción seleccionada y el borde de Agenda en cobre claro #C79A6B (el cobre #B98250 se veía naranjo); rótulos con crecimiento limitado a 1,1 veces (1,0 bajo 340 dp). Se aplica primero solo en la pantalla de desarrollo; la barra real no cambia hasta mi aprobación." Esto reemplaza lo de la barra de acento de 3 px y el cobre #B98250 de la decisión original.
- **Estado:** APROBADA como diseño definitivo (2026-10-30), con la enmienda de arriba: sin barra de acento, selección y borde de Agenda en #C79A6B, gris inactivo #A29E94 (se descartó #938F86), rótulos con crecimiento máximo 1,1 (1,0 bajo 340 dp) y botón de Agenda elevado con la opción B. Se aplica a la barra real según (q).

## (q) Diseño nuevo aplicado a la app real

- **Fecha:** 2026-10-30
- **Decisión:** "Diseño nuevo aplicado a la app real: menú inferior oscuro, Inicio con barra de carbón, banner con la foto home-banner-anillo.jpg, tarjeta de vidrio y superficie crema; HomeViewV2 reemplaza a HomeView; las demás pantallas conservan su cabecera hasta su rediseño; el cobre de los elementos oscuros se unifica en un cambio aparte; la barra de Progreso (RmBottomNav) queda pendiente."
- **Estado:** VIGENTE. Reemplaza lo de "solo en la pantalla de desarrollo" de (k) a (p) para Inicio y el menú inferior.

## (r) Tarjeta "Tu próxima clase" rediseñada

- **Fecha:** 2026-11-07
- **Decisión:** "Tarjeta 'Tu próxima clase' rediseñada: fondo grafito con la foto de pizarra de Noita Digital (Unsplash, licencia Unsplash) como textura a la derecha con velo negro de izquierda a derecha; cápsula de fecha C (vidrio oscuro con borde cobre y texto crema) con círculo cobre e ícono de calendario; cobre #B98250 en esta tarjeta; nombre de la clase en Anton; duración y nivel con íconos; flecha decorativa en círculo translúcido; formato rectangular de 126 a 140 dp. En el estado sin reserva ('Reserva tu próxima clase') el título es un poco más pequeño; sin franja ni barras: solo título y flecha. Los patrones de rombos, líneas y puntos y la foto del aro quedan como alternativas solo de la pantalla de desarrollo."
- **Estado:** VIGENTE. Se aplica a Inicio real (decisión (q)). Enmendada el 2026-11-07 con la aprobación explícita de Pía: la textura ya no es provisional (pizarra elegida).

## (s) Tarjeta de frases del día: elegida la opción C

- **Fecha:** 2026-11-08
- **Decisión:** "Tarjeta de frases del día: elegida la opción C editorialCream (serif cursiva, resaltado final por regla con marcado manual opcional); comillas dobles; alto base de 113 dp con la frase centrada y límite de 214 dp; sin flecha; la fuente definitiva se evalúa aparte. Fondo de paisaje en grises con velo oscuro uniforme del 62 % (sin degradado) y texto crema; resaltado en texto cobre claro (excepción consciente al contraste de 4,5:1, solo en las palabras resaltadas; medido: 2,13:1 en el peor caso, a 320, 360 y 412 dp); comillas del mismo color; ícono de compartir sin círculo visible, con área táctil de 48 dp y círculo sólido solo al presionar."
- **Estado:** VIGENTE. Excepción al contraste aceptada por Pía el 2026-11-08 (texto cobre claro #C79A6B sobre la foto con velo, 2,13:1; solo las palabras resaltadas; el resto de la tarjeta cumple 4,5:1).
- **Ajuste (2026-11-14, aprobado por Pía, incluida su aprobación explícita para editar este archivo):** la frase y sus comillas en cobre #B98250 (charcoalAccent, el de las otras tarjetas), con las palabras resaltadas en crema, sin subrayado ni marcador; el ícono de compartir sigue en crema. EXCEPCIÓN CONSCIENTE al contraste mínimo de 4,5:1, aceptada por Pía y medida con el velo de 62 % (que no cambia): 1,64:1 en el peor punto (los puntos más claros de la foto, gris 255), 3,46:1 en el punto medio y 6,05:1 en el más oscuro. Reemplaza a la excepción anterior del resaltado en cobre claro (2,13:1). El fondo, la foto, el velo y el alto no cambian. Fecha corregida: la excepción se aceptó el 2026-11-14 (antes figuraba 2026-11-15). Después se retiró el chip de comparación de cobres y la línea de depuración: queda solo #B98250 con las palabras resaltadas en crema.
- **Ajuste (2026-12-02, aprobado por Pía, incluida su aprobación explícita para editar este archivo):** frase y comillas en cobre claro #E8B781 con velo oscuro uniforme de 74 %, palabras resaltadas en crema; tamaño de la frase como el original (letra 19, alto base 113 dp); la excepción de contraste de la frase queda retirada. Reemplaza al ajuste del 2026-11-14 (cobre #B98250 con velo de 62 %).

## (t) Tarjeta "Reserva tu próxima clase": barras //

- **Fecha:** 2026-11-08
- **Decisión:** "Tarjeta sin reserva: dos barras diagonales // de cobre como detalle decorativo a la izquierda del título."
- **Estado:** DESCARTADA el 2026-11-08 (pedido 18): la tarjeta sin reserva queda sin franja ni barras, ver (r).

## (v) Tarjeta "Progreso mensual": barra refinada en versión oscura

- **Fecha:** 2026-11-08
- **Decisión:** "Tarjeta 'Progreso mensual': diseño de barra refinada en versión oscura (grafito) con barra de cobre claro sobre pista oscura, número crema; plan ilimitado muestra solo el número con una cápsula de vidrio y sin barra; versión clara disponible solo para comparar en desarrollo."
- **Estado:** VIGENTE. Aprobada por Pía el 2026-11-08 (incluida su aprobación explícita para editar este archivo). Solo presentación: la lógica de planProgress y los datos no cambian. La versión anterior queda disponible con una constante (variante 'actual').
- **Estado sin plan (2026-11-09, aprobado por Pía, incluida su aprobación explícita para editar este archivo):** "Estado sin plan: el título arriba y el mensaje 'Sin plan activo' centrado, sin barra ni guion." Solo presentación; la lógica de planProgress no cambia.
- **Enmienda (2026-11-09, aprobada por Pía, incluida su aprobación explícita para editar este archivo):** "Tarjeta 'Progreso mensual': barra refinada sobre fondo de cobre claro (#C79A6B) con letra oscura; plan ilimitado muestra solo el número con una cápsula de carbón y sin barra; estado sin plan con el título arriba y el mensaje 'Sin plan activo' centrado, sin barra ni guion; la tarjeta es el único bloque de color pleno de Inicio; las versiones oscura, clara y las otras combinaciones de cobre quedan descartadas." Esto REEMPLAZA la versión oscura (grafito) de esta decisión; la oscura, la clara, la actual (blanca) y las otras cinco combinaciones de cobre se guardan solo como parche local fuera del repositorio.
- **Ajuste (2026-11-15, aprobado por Pía, incluida su aprobación explícita para editar este archivo):** Progreso mensual usa el mismo fondo de cobre oscuro que Medallas (degradado de #754522 a #8B5E34, brillo satinado y sombra), con todo el texto en crema; reemplaza al cobre claro con letra oscura.
- **Ajuste (2026-11-14, aprobado por Pía, incluida su aprobación explícita para editar este archivo):** Progreso mensual usa como fondo una textura de pavimento de piedra (foto de ab_h_i s_h_ek_09, Pexels, licencia gratuita) en duotono de cobre (archivo `home-fondo-progreso.jpg`, intensidad media, 1116 × 375 px). Las dos tarjetas comparten la misma rampa de cobre (#5E3A1A a #8B5E34); el fondo liso anterior queda como respaldo (se recupera revirtiendo el commit de código; el degradado queda debajo de la foto mientras carga). El texto sigue en crema (peor punto 5,11:1). Créditos en `CREDITOS-IMAGENES.md`.

## (w) Recuadros "Tu nivel" y "Racha de constancia"

- **Fecha:** 2026-11-09
- **Decisión:** "Recuadros 'Tu nivel' y 'Racha de constancia': elegida la opción E (dos tarjetas independientes con insignias de escudo en cobre), tratamiento grafito, rango en Anton; las opciones C, el diseño anterior y el tratamiento cobre quedan descartados; los indicadores de racha son un progreso visual hasta siete, porque el cliente solo recibe el número de días seguidos, sin fechas."
- **Estado:** VIGENTE. Elegida por Pía el 2026-11-09 (incluida su aprobación explícita para editar este archivo); antes estuvo en evaluación entre C y E. El diseño anterior (tarjetas blancas), la opción C, el tratamiento cobre y el chip de tipografía se guardan solo como parche local fuera del repositorio. Solo presentación: los datos, la navegación y la lógica no cambian. "Tu nivel" conserva su toque (lleva a Datos personales); "Racha de constancia" no es un botón.

- **Ajuste (2026-11-15, aprobado por Pía, incluida su aprobación explícita para editar este archivo):** la flecha de 'Tu nivel' es la de 'Tu próxima clase' en versión pequeña; 'Racha' no lleva flecha.
- **Ajuste (2026-11-15, aprobado por Pía, incluida su aprobación explícita para editar este archivo):** la flecha de Tu nivel va en la esquina superior derecha, con el mismo margen que las de PR destacado y Medallas.

## (x) Tarjeta "PR destacado"

- **Fecha:** 2026-11-11
- **Decisión:** "Tarjeta 'PR destacado': concepto PR Champion en grafito con insignia hexagonal de cobre y barra olímpica, nombre del movimiento en Anton y marca en una cápsula con borde de cobre; el diseño anterior queda disponible en desarrollo; laureles descartados por defecto."
- **Estado:** VIGENTE (por implementar en el commit de código siguiente). Aprobada por Pía el 2026-11-11 (incluida su aprobación explícita para editar este archivo). Solo presentación: la rotación diaria del PR destacado, los datos y la navegación (toca → RM) no cambian. Variantes 'actual' y 'clara', laureles y la insignia de escudo quedan solo en la pantalla de desarrollo.
- **Enmienda (2026-11-11, aprobada por Pía, incluida su aprobación explícita para editar este archivo):** "Tarjeta 'PR destacado': concepto PR Champion en grafito con insignia hexagonal de cobre (el mismo cobre medio y el mismo tratamiento que las insignias de 'Tu nivel' y 'Racha') y barra olímpica, nombre del movimiento en Anton y marca en una cápsula con borde de cobre; sin laureles; alto estable en todos los estados; las variantes anterior, clara, de escudo y con laureles quedan descartadas." Esto REEMPLAZA lo de la decisión original sobre el cobre claro y sobre las variantes disponibles en desarrollo: las variantes se guardan solo como parche local fuera del repositorio.

- **Ajuste (2026-11-14, aprobado por Pía, incluida su aprobación explícita para editar este archivo):** la flecha de la tarjeta es la de 'Tu próxima clase' en versión pequeña (círculo translúcido con borde de cobre y la flecha dentro).
- **Ajuste (2026-11-15, aprobado por Pía, incluida su aprobación explícita para editar este archivo):** la flecha de PR destacado va en la esquina superior derecha, con el mismo margen que las de Tu nivel y Medallas.

## (y) Tarjeta "Medallas"

- **Fecha:** 2026-11-12
- **Decisión:** "Tarjeta 'Medallas': diseño Copper Achievement, tarjeta de cobre con contador en Anton, barra de progreso con las medallas reales y la última medalla rodeada por una corona de laurel simétrica de dos ramas; degradado entre cobre profundo y cobre oscuro para mantener el contraste del texto; el diseño anterior queda disponible en desarrollo."
- **Estado:** VIGENTE (por implementar en los commits siguientes). Aprobada por Pía el 2026-11-12 (incluida su aprobación explícita para editar este archivo). Solo presentación: la lógica de medallas y de progreso y la navegación (toca → Medallas) no cambian. Cuatro tokens nuevos (medalCopper, medalCopperDeep, medalCopperLight, medalProgress) sin cambiar ningún valor existente.
- **Ajuste (2026-11-12, aprobado por Pía, incluida su aprobación explícita para editar este archivo):** "Medallas: sin la etiqueta 'ÚLTIMO LOGRO'; cinta del ícono en café oscuro y un poco más grande; barra de progreso de 7 dp." La frase para lectores de pantalla sigue diciendo "Último logro: {nombre}". No se toca la corona de laurel.
- **Ajuste (2026-11-13, aprobado por Pía, incluida su aprobación explícita para editar este archivo):** "Medallas: la medalla del último logro rodeada por el laurel 'relieve' (diseño propio, dos ramas simétricas); el nombre en 14 sp bajo el laurel, en una o dos líneas, con el bloque al 100 % y un alto fijo en todos los estados; la variante 'fino' y la corona generada por geometría quedan descartadas." La cinta queda en café #5E3A1A sin filo (aceptado: su silueta contra el fondo no llega a 3:1) y la barra de 7 dp se mantiene. La escala final es 100 % (las otras escalas se probaron en desarrollo y se retiraron). Los íconos de podio (oro, plata y bronce) se muestran en crema dentro de la medalla; la silueta de la cinta contra el fondo (1,51:1) y el aro de la medalla (2,06:1) quedan aceptados.
- **Ajuste (2026-11-14, aprobado por Pía, incluida su aprobación explícita para editar este archivo):** nombre completo con 6 dp libres bajo la última línea; alto de la tarjeta fijo de 138 dp en todos los estados; los íconos de podio se muestran en crema dentro de la medalla; la silueta de la cinta contra el fondo (1,51:1) y el aro de la medalla (2,06:1) quedan aceptados. La flecha de la tarjeta es la de 'Tu próxima clase' en versión pequeña.
- **Ajuste (2026-11-15, aprobado por Pía, incluida su aprobación explícita para editar este archivo):** escala final 100 % (laurel de 88 x 72 dp y medalla de 38 dp); separación de 2 dp entre el laurel y el nombre; alto final de la tarjeta 138 dp (igual en todos los estados), con el espacio libre bajo el nombre absorbiendo el crecimiento del bloque.
- **Ajuste (2026-11-15, aprobado por Pía, incluida su aprobación explícita para editar este archivo):** interlineado 14/18 del nombre (13/17 para nombres de 20 o más letras); la flecha de Medallas va en la esquina superior derecha, con el mismo margen que las de Tu nivel y PR destacado.
- **Ajuste (2026-11-14, aprobado por Pía, incluida su aprobación explícita para editar este archivo):** Medallas usa como fondo una foto de podio (Szcze hoo, Pexels, licencia gratuita) en duotono de cobre, recortada sin los logos del evento (archivo `home-fondo-medallas.jpg`, intensidad media, ventana de 1116 × 414 px que termina sobre el logo del podio). Las dos tarjetas comparten la misma rampa de cobre (#5E3A1A a #8B5E34); el fondo liso anterior queda como respaldo (se recupera revirtiendo el commit de código; el degradado queda debajo de la foto mientras carga). Créditos en `CREDITOS-IMAGENES.md`.

## (z) Regla de trabajo: preguntar antes de tocar archivos de producción

- **Fecha:** 2026-11-22
- **Decisión:** "En una tarea de diseño, antes de tocar cualquier archivo que use la Home real o la app en producción, se detiene el trabajo y se le pregunta a Pía, aunque el cambio sea una extracción o un refactor sin efecto visible hecho para habilitar algo solo de desarrollo."
- **Estado:** VIGENTE. Pedida por Pía el 2026-11-22 (incluida su aprobación explícita para editar este archivo), después de que la extracción de `planNoticeModel.ts` (pedido 43, commit `5f38053`) cambiara `PlanNoticeCard` sin consultarla; ella aceptó ese cambio. Si se aprueba tocar un archivo de producción, va en un commit propio y revertible por separado, y el informe lo dice de entrada. EXCEPCIÓN aprobada por Pía el 2026-11-22: las piezas nuevas que solo se muestran en "Estados de Inicio (dev)" → "Ver avisos" no necesitan esta consulta mientras no se conecten a Inicio; conectarlas a la Home real sí la necesita.
- **Variable `DESIGN_SENSITIVE_OK`:** (aprobada por Pía el 2026-11-22) se usa SOLO cuando el pedido nombra explícitamente el archivo sensible que se va a tocar, con la ruta exacta de ese archivo y nada más; nunca por costumbre ni para que un chequeo pase. Cada commit que la usa lo dice en su mensaje o en el informe.

## (aa) Cumpleaños

- **Fecha:** 2026-11-22
- **Decisión:** "Cumpleaños: tarjeta propia en cobre oscuro con texto crema (título 15, subtítulo 13); próximos cumpleaños en lista grafito con avatar de cobre y etiqueta 'Hoy'; solo nombre y día/mes, nunca edad ni año."
- **Estado:** VIGENTE. Aprobada por Pía el 2026-11-22 (incluida su aprobación explícita para editar este archivo) después de revisar ambos diseños en su teléfono ("Próximos cumpleaños" aprobado tal cual; "Cumpleaños propio" con la letra reducida de 17/14 a 15/13, el círculo del ícono de 44 a 40 dp con el regalo de 22 a 20 dp y el relleno de 20 a 16 dp). Reemplaza a las tarjetas de cumpleaños anteriores de Inicio (fondo claro). Mismos textos, mismas condiciones y mismos datos. El texto del propio es crema sobre #8B5E34 (4,98:1).
- **Ajuste (2026-12-02, aprobado por Pía, incluida su aprobación explícita para editar este archivo):** cumpleaños V3: propio en grafito con globos semitransparentes de fondo y nombre completo; próximos cumpleaños en tarjeta #F2E0D0 con banderín de cobre, destellos y subtítulo 'En los próximos días celebramos a:'; reemplaza al diseño anterior (cobre oscuro, letra −2 y borde arena); lista de próximos cumpleaños compacta (reducida alrededor de un 15 %).

## (ab) Tarjeta del WOD

- **Fecha:** 2026-11-22
- **Decisión:** "Tarjeta del WOD en dos variantes: estándar para el WOD del coach (grafito sobria, 'WOD DEL DÍA') y especial para los WOD del catálogo (Dark Athletic Premium con borde de cobre, rayo, 'WOD ESPECIAL' y 'SOLO HOY'); ambas con el texto del coach resumido, sin inventar datos; bloques por ejercicio cuando existan los datos separados."
- **Estado:** VIGENTE. Aprobada por Pía el 2026-11-22 (incluida su aprobación explícita para editar este archivo; Pía la llamó "(z)", pero esa letra ya la usa la regla de trabajo, así que queda como (ab)). El tipo se decide por el `wodId` (el id de la entrada del catálogo, que `GET /wod/today` ya entrega), nunca por el nombre; "SOLO HOY" se muestra solo si `sessionDate` es hoy en hora de Chile. Reemplaza a la tarjeta "WOD de hoy" actual y a la versión nueva que se vio en "Ver avisos" (esa quedó en un parche local fuera del repositorio).

## (ac) Sin box: tarjeta y ventana para unirse

- **Fecha:** 2026-11-24
- **Decisión:** "Sin box: tarjeta grafito con botón ancho de cobre y texto carbón; la ventana para unirse sigue el mismo estilo (grafito, campos #232428 con foco de cobre); solo cambia la apariencia."
- **Estado:** VIGENTE. Aprobada por Pía el 2026-11-24 (incluida su aprobación explícita para editar este archivo). Solo cambia la apariencia: mismos textos, mismas validaciones, mismos envíos y mismos mensajes de error (la ventana sigue siendo el ingreso por código de invitación). Para la ventana, Pía aprobó editar `components/JoinBoxModal.tsx` (`DESIGN_SENSITIVE_OK=artifacts/wodplace/components/JoinBoxModal.tsx`, solo para la presentación y solo para ese archivo). El botón de cobre #B98250 lleva texto carbón #0D0F10 (5,83:1) y, al presionar, pasa al cobre claro #C79A6B sólido. Reemplaza a la tarjeta "Todavía no tienes un box" anterior (fondo claro) y a la ventana anterior (blanca con botón violeta).
- **Ajuste (2026-12-02, aprobado por Pía, incluida su aprobación explícita para editar este archivo):** fondo con textura de concreto (foto de František G., Unsplash) en tono grafito, con tope de claridad para mantener el contraste.

## (ad) Ventana de aviso importante

- **Fecha:** 2026-11-24
- **Decisión:** "Ventana de aviso importante: hoja grafito con título en Anton, botón ancho de cobre con texto carbón y presionado en cobre claro, mismos textos y pasos; aplicada en Inicio real."
- **Estado:** APLICADA EN INICIO REAL (2026-11-24; antes estuvo en evaluación en "Ver avisos"). Aprobada por Pía el 2026-11-24, tras revisarla en su teléfono (incluida su aprobación explícita para editar este archivo). El contenido de `components/AnnouncementModal.tsx` (no sensible) fue reemplazado por la versión nueva, así que `app/home.tsx` no cambia; se retiró el componente aparte de evaluación. Mismos textos, mismos dos pasos (el aviso y "¿Ya leíste este aviso?") y misma lógica (cerrar lleva a la confirmación; el fondo y "atrás" no la cierran; solo "Sí, ya lo leí" lo marca como leído y lo cierra). **Los banners de contrato pendiente, aviso fijo del box y aviso del plan usan su diseño nuevo** (`NoticeBanner`, grafito con cobre; el contrato lleva franja de cobre y rótulo "IMPORTANTE"), también aplicados en Inicio real; mismos textos, reglas y destinos. "Ver avisos" conserva solo los ejemplos de la versión nueva, para revisar estados.

## (ae) Avisos de Inicio: letra reducida y borde por tipo

- **Fecha:** 2026-11-26
- **Decisión:** "Avisos de Inicio: letra reducida (−2) y borde de 1,5 dp por tipo (contrato cobre, aviso fijo crema, plan cobre claro, sin box gris cálido, cumpleaños arena); ventana de aviso con el mensaje completo y desplazamiento interno."
- **Estado:** VIGENTE. Aprobada por Pía el 2026-11-26, tras revisar las capturas de "Todos los avisos" (opción "por tipo con arena") y el teléfono (incluida su aprobación explícita para editar este archivo). Solo presentación: mismos textos, reglas y destinos. Letra −2 fija (banners 13/12, sin box 20/11, cumpleaños propio 13/11, título de próximos cumpleaños 16, nombres 13, fecha y "Hoy" 11, iniciales 11, ventana paso 1 18/12 y paso 2 18/11; el rótulo IMPORTANTE y los textos de los botones no cambian; nunca menos de 11 sp). Borde de 1,5 dp: contrato cobre #B98250, aviso fijo crema #F6F1E8, plan cobre claro #C79A6B, sin box gris cálido #A29E94 y cumpleaños arena #F0D9A8 (tanto el propio como la lista de próximos; el cobre oscuro del cumpleaños no se veía contra su tarjeta: 1,00:1). La ventana de aviso muestra el mensaje completo y, si es largo, se desplaza dentro de la ventana sin pasar del 80 % del alto de la pantalla.

## (af) Aviso fijo de Inicio: se puede tocar

- **Fecha:** 2026-11-26
- **Decisión:** "El aviso fijo de Inicio se puede tocar y abre la hoja de aviso en modo solo lectura (sin confirmación ni marcado de leído)."
- **Estado:** VIGENTE. Aprobada por Pía el 2026-11-26 (opción 1 del PASO 0 del pedido 53; incluida su aprobación explícita para editar este archivo). Antes el banner del aviso fijo no era un botón y no había forma directa de leer el texto completo desde Inicio (Comunidad solo muestra los avisos con "mostrar en Comunidad"). Ahora el banner es un botón (flecha pequeña de Inicio, presionado sólido, frase de accesibilidad "Aviso del box: {texto}. Ver aviso completo") que abre la misma hoja de la ventana de aviso importante en solo lectura: título, texto completo (con desplazamiento interno si es largo) e imagen, y un solo botón "Cerrar" (texto nuevo aprobado, estilo del botón secundario); sin el paso "¿Ya leíste este aviso?", sin marcar el aviso como leído y sin el háptico de confirmación; se cierra también tocando el fondo o con atrás. La ventana de aviso importante (confirmación y marcado de leído) no cambia. Pía aprobó editar `app/home.tsx` solo para abrir y cerrar la hoja (`DESIGN_SENSITIVE_OK=artifacts/wodplace/app/home.tsx`, solo para ese archivo).
- **Aclaración (2026-12-05):** "Mientras un aviso importante no está confirmado, la ventana automática con '¿Ya leíste este aviso?' se abre sola al entrar y no deja usar Inicio hasta responder (el dato vive en el servidor, por usuario); por eso el banner del aviso fijo, que solo se puede tocar con el aviso ya confirmado, abre la hoja de solo lectura." Aprobada por Pía el 2026-12-05 (incluida su aprobación explícita para editar este archivo), tras el PASO 0 del pedido 70: el aviso se marca como leído en el servidor (tabla `announcement_athlete_reads`, por usuario) solo con "Sí, ya lo leí"; si se cierra la app en el paso 1, la ventana vuelve a salir al entrar. Se descartó un modo mixto del banner (ventana completa si no está confirmado): hoy ese caso no ocurre, porque la ventana automática ya está abierta y tapa Inicio.

## (ag) Contrato pendiente: tarjeta destacada

- **Fecha:** 2026-12-04
- **Decisión:** "Contrato pendiente: tarjeta destacada de máxima jerarquía (borde metálico de cobre, ícono con halo, cápsula IMPORTANTE, franjas diagonales), título 'Contrato pendiente' en una línea, flecha en círculo centrada en el costado derecho (excepción a la esquina superior de las demás tarjetas)."
- **Estado:** VIGENTE. Aprobada por Pía el 2026-12-04 (incluida su aprobación explícita para editar este archivo) después de revisarla en su teléfono (componente `ContractPendingCardV2`). Mismos textos aprobados ("IMPORTANTE", "Contrato pendiente", "Lee y acepta tu contrato para poder reservar."), misma condición, mismo toque y mismo destino (Contratos Activos). Reemplaza al banner anterior "Tienes un contrato pendiente de leer y aceptar" (PendingContractBanner). La flecha en círculo es la pequeña de Inicio, pero centrada en vertical: es una excepción consciente a la esquina superior derecha de las otras tarjetas (Nivel y racha, PR destacado, Medallas y aviso fijo).

## (ah) Avisos del plan: una tarjeta por regla

- **Fecha:** 2026-12-05
- **Decisión:** "Avisos del plan: una tarjeta por regla (plan y clases), marcador de dígitos tipo reloj de paletas, casilleros en cobre y borde encendido cuando es urgente (vence hoy o mañana, o queda 0 o 1 clase); el del plan abre Mi plan y el de clases la Agenda; flecha en la esquina superior derecha."
- **Estado:** VIGENTE. Aprobada por Pía el 2026-12-05 (incluida su aprobación explícita para editar este archivo) después de revisarla en su teléfono (componente `PlanNoticeV2`, en "Ver avisos"). Mismas reglas y condiciones de siempre (clases con 2 o menos en un plan por cantidad; plan con 7 días o menos); los textos son los de `planNoticeModel.ts` ("No te quedan clases este período.", "Te queda 1 clase este período.", "Te quedan N clases este período.", "Tu plan vence mañana.", "Tu plan vence hoy.", "Tu plan vence en N días."). Si se cumplen las dos reglas van dos tarjetas separadas por 8 dp, la urgente arriba y, si empatan, la del plan primero. Casilleros de dos dígitos (H, O, Y si vence hoy); presionado #2E2F35 sólido. Con menos de 340 dp: casilleros de 26 × 38 y título de 14 sp. "No te quedan clases" en 3 líneas con letra 1,3 a 360 dp: aceptado. Reemplaza al banner anterior del plan (`PlanNoticeBanner`).

## (ai) Aviso fijo de Inicio: mismo diseño de la tarjeta del contrato pendiente

- **Fecha:** 2026-12-06
- **Decisión:** "El aviso fijo del box de Inicio usa el MISMO diseño de la tarjeta del contrato pendiente: círculo con la campana a la izquierda, línea divisoria, cápsula 'AVISO DEL BOX' con campana, título y cuerpo (hasta 2 líneas cada uno) y flecha al centro del costado derecho; la imagen NO va en la tarjeta, solo en la hoja, y la hoja de solo lectura lleva el rótulo 'AVISO DEL BOX' sobre el título."
- **Estado:** VIGENTE. Aprobada por Pía el 2026-12-06 tal como en las capturas v2 (incluida su aprobación explícita para editar este archivo, DESIGN_SENSITIVE_OK=DECISIONES-DISENO.md). REEMPLAZA el diseño de la franja de la decisión (ae) para el aviso fijo (borde crema de 1,5 dp, título 13, cuerpo 12); descarta las opciones A y B propuestas antes. MANTIENE todo lo de la decisión (af): tocar abre la hoja de solo lectura sin confirmar ni marcar leído, presionado sólido (nunca opacidad) y la frase de accesibilidad "Aviso del box: {texto}. Ver aviso completo". El dibujo es el de la decisión (ag), extraído sin cambios a un componente común (`NoticeCardV2`; `ContractPendingCardV2` solo le pasa sus textos: captura del contrato idéntica byte a byte antes y después). Solo tokens de la paleta: el gris del cuerpo #BDB6A8, que era el único escrito a mano, pasó a ser el token `noticeBodyGray` (claro y oscuro, mismo valor; ningún color visible cambió). El título conserva la letra del contrato (Inter Bold 18), no Anton.

## (aj) Agenda: Semana primero, mes compacto, vencimiento en rojo, "Se abre el…" como texto

- **Fecha:** 2026-12-07
- **Decisión:** "En Agenda el selector parte en Semana (a la izquierda, activa al abrir) y Mes a la derecha. El mes es compacto (círculo de 32, número de 13, sin filas ni días de otros meses). El día en que vence el plan va con aro y número rojos; bajo el calendario, un punto rojo y 'Tu plan vence el {dd mes}' sin forma de botón. Los días POSTERIORES al vencimiento quedan apagados y no se pueden tocar ni elegir. Con el plan ya vencido: 'Tu plan venció el {dd mes}. Renuévalo con tu box para agendar.' y todos los días posteriores apagados. Los días dentro del plan pero fuera de los 7 días se pueden tocar para ver las clases, y la tarjeta dice 'Se abre el {día dd mes}' como texto con ícono, sin borde ni forma de botón."
- **Estado:** VIGENTE. Aprobada por Pía el 2026-12-07 tras revisar las capturas agenda-v2 y agenda-v3 (incluida su aprobación explícita para editar este archivo). REEMPLAZA la rayita y el botón "Tu plan vence el…" de la v2. Solo presentación: quién puede agendar lo decide el servidor (BOOKING_WINDOW_CLOSED / PLAN_EXPIRED).
- **Resuelto (2026-12-07):** Agenda pide el vencimiento con el MISMO hook que Inicio, `useMyPlans` (`lib/useMyPlans.ts`, creado en `chore/expo-sdk-57`: misma clave `['my-plans', userId]` y misma función `getMyPlans`). Inicio y Agenda comparten una sola consulta; la marca y el bloqueo del vencimiento aparecen aunque se abra Agenda directo, sin pasar por Inicio (probado). Pía aprobó `home.tsx` y `calendar.tsx` solo para cambiar su consulta por el hook.

## (ak) Perfil: parte de arriba en tarjeta de grafito, sin "Agenda Ahora"

- **Fecha:** 2026-12-08
- **Decisión:** "La parte de arriba de Perfil (foto, nombre, frase, estado de la cuenta y nivel) va en una tarjeta de grafito tipo Inicio (opción B; la opción A, sobria sobre la crema, se descartó y se borró). La etiqueta de nivel usa el estilo de la tarjeta 'Tu nivel' de Inicio (escudo de cobre, 'Tu nivel' en gris y el rango en Anton). 'Cuenta Activa' no usa verde: punto de cobre claro si está activa y rojo si no. La cámara de la foto es de cobre. El botón 'Agenda Ahora' se ELIMINÓ del todo (Agenda ya está en el menú inferior). Las pestañas Agendado / Mis publicaciones usan el selector de grafito de Agenda. Los cupos van en singular cuando queda uno ('Queda 1 cupo'), en Perfil y en Agenda."
- **Estado:** VIGENTE. Aprobada por Pía el 2026-12-08 (opción B, borrar la A y el botón). No cambian: la subida de la foto, la edición de la frase, el listado de reservas y publicaciones, la tarjeta de clase cancelada ni las tarjetas de clase de Agenda. La grilla antigua de PostsGrid no se arregla: la reemplazará 'Mis publicaciones'.

## (al) Mis publicaciones: estilo diario, sin contadores (pedido 1 v2)

- **Fecha:** 2026-12-08
- **Decisión:** "Mis publicaciones de Perfil se dibuja como un diario: separadores de mes ('DICIEMBRE 2026', hora de Chile) con una línea fina, tarjetas de texto blancas con borde #E3D9C2, tarjetas con foto de grafito (par cuadrado 1:1 o completa 16:9, con la imagen de la que no tiene texto creciendo para igualar el alto), SIN contadores de reacciones ni comentarios, sin 'me gusta' y sin menú de tres puntos. Cuando ya no hay más páginas, cierra con 'Aquí comienza mi historia…' y la fecha de la primera publicación. Con la lista sin terminar, una foto final que quedaría sola se retiene hasta que llegue la página siguiente. Token nuevo aprobado por Pía: postMediaFallback (#232428, igual en las dos paletas). Pedido 4: la publicación se abre con el PostDetailModal que ya existe (sin ruta nueva, no pasa por Comunidad)."
- **Estado:** VIGENTE. Aprobada por Pía el 2026-12-08 tras revisarla en su teléfono (incluidas las acciones y la burbuja de 5 reacciones). Solo está en 'Mis publicaciones (dev)' de la Galería; el perfil real y Comunidad no la usan todavía. REEMPLAZA la versión v1 (con contadores), que nunca se commiteó.

- **Acciones de la tarjeta de texto (agregado a (al), 2026-12-08):** sin números. Perfil de otra persona: "Apoyar" (💪) y "Comentar"; mi perfil: solo "Comentar". Un toque apoya con 💪 (si ya hay reacción, la quita); mantener presionado abre una burbuja grafito con las 5 reacciones (💪🔥👏❤️🎉; Fuerza, Fuego, Aplausos, Corazón, Celebración); con reacción el botón muestra mi emoji + "Apoyado" en cápsula #F6F1E8. Accesibles: "Apoyar publicación", "Quitar reacción", "Comentar publicación" y la acción "Elegir reacción". Presionados sólidos, sin opacidad. Las tarjetas de foto no cambian (se abrirán en el pedido 4). Aprobadas por Pía el 2026-12-08.

## (am) Pedido 5 (pendiente): estilo diario en el perfil de OTRA persona

- **Fecha:** 2026-12-08
- **Decisión:** "Llevar el estilo diario (meses, tarjetas, cierre y acciones) a `app/member/[id].tsx` con `isOwnProfile=false`, y a `profile.tsx` con `isOwnProfile=true`." Hoy member/[id] usa `useMyPosts(memberId, user?.id)` y la grilla antigua `PostsGrid`/`PostDetailModal`.
- **Hallazgos del relevamiento (solo lectura):** (a) existe `useSocialMutations(userId, authorName).toggleReaction(postId, emoji)` en `lib/api-client-react/src/social.ts` (POST `/api/social/posts/:id/reactions`): funciona como interruptor (mismo emoji = quita, otro = cambia) y el servidor ya acepta los 5 emojis. (b) Cada `SocialPost` trae `myReaction` (emoji o null) y `reactions` con conteos; `useMyPosts(userId, viewerId)` lo calcula para quien mira. (c) Comunidad NO tiene selector con pulsación larga: solo un corazón ❤️ que alterna; la burbuja de 5 reacciones es nueva. (d) `PostDetailModal` (components/PostsGrid.tsx) NO muestra ni abre comentarios (solo el contador); para comentar desde el perfil habría que ampliarlo o reutilizar la hoja de comentarios de `community.tsx`. (e) El perfil de otra persona es `app/member/[id].tsx`.
- **Estado:** PENDIENTE. Conectar de verdad no necesita servidor nuevo; sí hace falta decidir cómo se comenta (d) y agregar un hook de mutación de reacción en la pantalla (eso es código de pantalla, no del servidor).

## (an) Set de 4 reacciones para Mis publicaciones (REEMPLAZA las 5 de (al))

- **Fecha:** 2026-12-08
- **Decisión:** "El set de reacciones son 4, en este orden: ❤️ Apoyar (reconocer, acompañar y demostrar apoyo), 🔥 ¡Vamos! (motivar, transmitir energía y alentar), 🤘 Grande (reconocer el esfuerzo, progreso o logro), 🏆 Celebrar (celebrar resultados, hitos y momentos especiales)." Un toque reacciona con ❤️ (si ya había, la quita); mantener presionado abre la burbuja con los 4 emojis y su nombre debajo (Inter Medium 11, #F6F1E8, 15,65:1 sobre #18191A). Reaccionado: el botón muestra el emoji + su nombre en la cápsula #F6F1E8. Accesibilidad: cada emoji es un botón con su nombre y su descripción como pista; el botón dice "Apoyar publicación" o "Quitar reacción [nombre]". El set vive en UN solo archivo, `components/profile/postReactions.ts`, para reutilizarlo en Comunidad.
- **Estado:** VIGENTE. Aprobado por Pía el 2026-12-08 tras revisarlo en su teléfono (solo galería dev; pendiente conectar con el servidor, ver alerta).
- **Servidor (2026-12-08):** YA acepta exactamente este set, en una lista compartida para publicaciones y avisos (`api-server/src/lib/reactionSet.ts`), desplegado en producción; sin migración. Lo comprueba `test:home-logic` y `check:booking-notifications`.

## (ao) Mis publicaciones: estado vacío (pedido 2)

- **Fecha:** 2026-12-08
- **Decisión:** "Sin publicaciones, en mi perfil: ilustración propia (160×120, decorativa), título 'Cada historia comienza aquí.' (Inter Bold 20), descripción 'Comparte tus entrenamientos, logros y momentos con tu comunidad. Este será tu espacio para recordarlos.' (Inter Regular 14, #4C3D33), botón de ancho completo 'Crear mi primera publicación' (grafito #18191A, radio 12, alto mínimo 48, ícono plus #C79A6B y texto #F6F1E8; presionado #2E2F35 sólido) y la frase 'Tu historia dentro del box, en un solo lugar.' en serif cursiva. En el perfil de OTRA persona: solo la ilustración y 'Aún no hay publicaciones.', sin botón ni frase (pedido 5). Sin recuadros, fondos decorativos ni sombras."
- **Regla para el pedido 4 (ya en la lógica, con prueba, sin conectar):** el estado vacío se muestra SOLO cuando la carga terminó sin error y hay 0 publicaciones; nunca mientras carga ni con error (`shouldShowEmptyState`).
- **Estado:** VIGENTE. Aprobada por Pía el 2026-12-08 tras revisarla en su teléfono. Solo en 'Mis publicaciones (dev)' de la Galería, con el botón en "toque simulado"; abrir el creador de Comunidad se conecta después, por coordinación.

## (ap) Mis publicaciones: estados de carga y de error (pedido 3)

- **Fecha:** 2026-12-08
- **Decisión:** "Una sola regla de estados, `getPostsViewState` (REEMPLAZA a `shouldShowEmptyState` del pedido 2): primera carga sin datos → esqueletos; error sin datos → pantalla de error (nunca el vacío); carga terminada sin error y 0 publicaciones → vacío; con publicaciones → la grilla del diario SIEMPRE (un error nunca la reemplaza), con un pie: indicador al cargar la página siguiente, aviso con 'Reintentar' si falla (la última foto retenida por hasMore SE MUESTRA en ese caso) o el cierre 'Aquí comienza mi historia…' solo con hasMore falso, sin error y sin carga pendiente. Esqueletos con el mismo margen (20) y separaciones (10) que la grilla, pulso de ~1200 ms que se queda quieto con 'reducir movimiento', anunciados una sola vez como 'Cargando tus publicaciones'. Pantalla de error: wifi-off, 'No pudimos cargar tus publicaciones.', 'Revisa tu conexión e inténtalo de nuevo.' y botón 'Reintentar' con contorno. Pie: 'Cargando más publicaciones' (indicador) o 'No pudimos cargar más publicaciones.' + enlace 'Reintentar'."
- **Skeleton (aprobado por Pía el 2026-12-08):** se AMPLIÓ el componente existente `components/ui/Skeleton.tsx` con props opcionales (`color`, `cycleMs`, `respectReducedMotion`); sin ellas se comporta exactamente como antes (Inicio no cambia).
- **Medido:** #8B5E34 sobre #E3D9C2 da 3,99:1 (no llega a 4,5). Por eso, al presionar el enlace 'Reintentar' del pie, el fondo es #E3D9C2 sólido y el texto pasa a #18191A (12,55:1), un color que ya existe. Ningún token nuevo (#E3D9C2 = border, #EFE8D8 = input).
- **Estado:** VIGENTE. Aprobada por Pía el 2026-12-08 tras revisarla en su teléfono, incluido el texto #18191A al presionar el enlace 'Reintentar'. Solo en 'Mis publicaciones (dev)' de la Galería (5 escenarios; 'Reintentar' es un toque simulado); el pedido 4 conecta todo al perfil real.
## (aq) Perfil: tarjeta compacta, sin "Apariencia (dev)", separación de 12 dp y cierre del diario más corto

- **Fecha:** 2026-12-11 (pedido de Pía antes del commit del pedido 4; sin commitear hasta que lo revise en su teléfono).
- **Tarjeta del alumno (`ProfileTop`):** foto de 88 a 52 dp, relleno de 16 a 10 (vertical) y 12 (horizontal), separaciones de 16 a 8 y 12, nombre de 20 a 18 y frase de 14 a 13. Nombre y frase siguen al lado de la foto; "Cuenta Activa" y el cuadro "Tu nivel" siguen en una fila; el cuadro "Tu nivel" no cambia. Nombre y frase admiten hasta 2 líneas para que nada se corte con letra grande. **Alto medido (web, 360 × 780 dp): 130 dp = 20,5 % de lo visible (634 dp = pantalla menos cabecera de 48 y barra inferior de 98), con letra 1,0 en 360 y 412 dp; con letra 1,3 (simulada): 143 dp = 22,6 %, sin recortes.** Un nombre largo de dos líneas sube la tarjeta unos 36 dp.
- **Se quitó la fila "Apariencia (dev)" (Claro / Oscuro) del Perfil.** Solo la fila (`app/profile.tsx`); el componente y el sistema de temas no se tocaron.
- **Separación entre la tarjeta y el selector: 12 dp** (antes 16 con la fila de Apariencia entre medio).
- **Cierre "Aquí comienza mi historia…":** espacio inferior de 34 a 12 dp; la pestaña ya no suma relleno propio (antes 110 dp, medido: dejaba 136 dp hasta la barra; ahora el texto termina a 12 dp del borde del contenido y ese borde queda 14 dp sobre la barra). Brote de 18 a 28 dp, líneas laterales de 46 a 56 dp, mismo color; el trazo del brote crece en proporción (va en unidades del dibujo) y la línea sigue en 1 dp.
- **Observación (no se tocó):** con letra 1,3 el selector "Agendado / Mis publicaciones" parte "Mis publicaciones" en dos líneas dentro de su pastilla; el selector estaba fuera de este pedido.
- **Estado:** pendiente de revisión de Pía en el teléfono.
## (ar) Perfil: selector que se achica, botón "Volver arriba", "Cuenta inactiva" y comentarios sin edición

- **Fecha:** 2026-12-13 (pendiente de revisión de Pía en el teléfono; sin commitear).
- **Selector que se achica (`CollapsingTabs`, solo Perfil; `SegmentedControl` de Agenda no se tocó):** al bajar más de 40 dp en Agendado o Mis publicaciones pasa, con animación de 220 ms, a una cápsula de solo íconos (Feather `calendar` y `edit-3`, 20 dp, mismos colores, activa en cobre, 96 × 52 dp, cada ícono con área táctil de 44 × 44 y su label "Agendado" / "Mis publicaciones"); vuelve al texto al subir de 10 dp (dos umbrales para que no parpadee). Con "reducir movimiento" el cambio es inmediato. Presionado sólido (los mismos `buttonPressed` / `cardPressed`), sin opacidad (la opacidad solo anima el paso de texto a ícono). Al cambiar de pestaña vuelve a la versión con texto. La tarjeta del alumno sigue fija arriba.
- **Volver arriba (`BackToTopButton`):** aparece al bajar más de una pantalla (alto visible de la lista) y desaparece al llegar arriba; redondo de 44 dp, fondo #18191A, flecha `arrow-up` de 20 dp en #C79A6B (6,93:1), presionado sólido #2E2F35 (5,25:1), abajo a la derecha (16 dp del borde, 12 dp sobre el borde inferior del contenido); lleva al inicio con scroll suave (inmediato con "reducir movimiento"); label "Volver arriba".
- **Cuenta:** activa = punto cobre #C79A6B (6,93:1 sobre #18191A) + "Cuenta Activa"; no activa = punto rojo #E0524A (4,59:1) + "Cuenta inactiva" (antes "Cuenta no activa"). Texto 15,65:1.
- **Comentarios:** NO se pueden editar (ni en Comunidad ni en el Perfil), por moderación y contexto: se borra y se vuelve a escribir. Se borra con las mismas reglas en los dos lugares (autor o administrador), porque es la misma ventana (`PostCommentsSheet`).
- **Estado:** pendiente de revisión de Pía.

## (as) Perfil: punto verde de "Cuenta Activa" y selector compacto más chico

- **Token nuevo `statusActive` = #6BAA7F** (verde sobrio, en `colors.ts` y `darkColors.ts`, igual en las dos paletas; no cambia ningún valor existente). Contraste del punto sobre el grafito #18191A: **6,44:1** (mínimo 3:1). "Cuenta Activa" sigue en crema #F6F1E8 (15,65:1); "Cuenta inactiva" sigue con el punto rojo #E0524A. Reemplaza al cobre claro en el punto activo (anula esa parte de (ar)).
- **Selector compacto:** ícono de 20 a 16 dp; píldora visible de 36 × 32 dp (antes 44 × 44); cápsula de 96 × 40 dp (antes 96 × 52). El área táctil de cada ícono sigue en 44 × 44 dp: 44 de ancho por el espacio de la cápsula y 44 de alto con `hitSlop` vertical de 6 (6 + 32 + 6); se quitó el `overflow: hidden` de la cápsula para que ese margen táctil no se recorte. Labels, colores, presionado sólido y animación sin cambios.
- **Estado:** pendiente de revisión de Pía en el teléfono (el área táctil de 44 dp no se puede medir en la web).

## (at) Perfil: márgenes del selector compacto

- Los márgenes del selector ahora viven dentro de `CollapsingTabs` y se animan con la misma animación (220 ms; inmediatos con "reducir movimiento"): con texto **12 dp** arriba (contra la tarjeta del alumno) y **12 dp** abajo (contra el contenido), como siempre; en la versión de íconos **6 dp** y **6 dp**. `profileTopSection` ya no tiene `gap` ni `paddingBottom`.
- Alto total del selector compacto con márgenes: **antes 64 dp** (12 + 40 + 12), **ahora 52 dp** (6 + 40 + 6). Íconos (16 dp), píldora (36 × 32) y cápsula (96 × 40) sin cambios.
- Área táctil de 44 dp intacta: el `hitSlop` vertical de 6 dp llega justo al borde de la tarjeta y del contenido, sin pasarse ni superponerse.
- **Estado:** pendiente de revisión de Pía en el teléfono.

## (au) Pedido 5: Mis publicaciones en el perfil de otra persona (member/[id])

- **Lista:** `member/[id]` reemplaza `PostsGrid` por `ProfileMyPostsTab` con `isOwnProfile={false}` (meses, tarjetas de texto y de foto, cierre). Misma consulta y paginación de siempre (`useMyPosts(memberId, user?.id)`), sin consultas nuevas; estados de `getPostsViewState`, con el vacío "Aún no hay publicaciones.". `PostsGrid.tsx` ya no lo usaba nadie y se retiró; `PostDetailModal` pasó a su propio archivo (`components/PostDetailModal.tsx`).
- **Cierre:** "Aquí comienza su historia…" en el perfil de otra persona; en el mío sigue "Aquí comienza mi historia…". La fecha no cambia.
- **Apoyar:** set de 4 (❤️ Apoyar, 🔥 ¡Vamos!, 🤘 Grande, 🏆 Celebrar; el servidor ya los acepta). Un toque = ❤️ (o quita la que ya había); mantener presionado = burbuja. `toggleReaction` NO actualizaba al instante (solo manda y devuelve el resultado): se agregó, en la pantalla, `applyReactionLocally` (lógica pura) + `updatePost`; si el servidor falla vuelve al estado anterior y sale un aviso breve (`BriefNotice`, 3 s, grafito con texto crema 15,65:1). Dos toques seguidos sobre la misma publicación no se pisan. Cuenta no activa: el mismo aviso de Comunidad.
- **Comentar:** abre `PostCommentsSheet` de esa publicación; la lista queda montada debajo, así que al cerrar conserva su posición. El contador se actualiza con `updatePost`.
- **Detalle (`PostDetailModal`):** bajo el contenido lleva las mismas acciones, dentro de una franja blanca con borde (la superficie de las tarjetas): en el perfil de otra persona "Apoyar" (con burbuja) y "Comentar"; en el mío solo "Comentar". Así conservan sus contrastes medidos: acción #8B5E34 sobre blanco 5,60:1; apoyada/presionada sobre #F6F1E8 4,98:1 y sobre #F2E9DB 4,66:1; ícono 5,60:1; texto del detalle 15,65:1; fecha y contadores #706B63 sobre #F6F1E8 4,70:1. El detalle lee la publicación de la lista viva (por id): lo que cambie en la tarjeta se ve en el detalle y al revés. "Comentar" desde el detalle lo cierra y abre la ventana de comentarios (no se abren dos ventanas a la vez).
- **Resuelto en el chat de seguridad (rama chore/expo-sdk-57, commits 7c7925a y 5d9d614):** (1) `artifacts/wodplace/lib/usePostReactions.ts` envuelve `toggleReaction` sin cambiarlo; `member/[id]` usa ese hook y ya no importa `useSocialMutations` (el chequeo de frontera pasa sin ampliar su lista). (2) Comunidad refresca el feed en silencio al volver a la pantalla (no en el primer montaje): solo actualiza en su lugar las publicaciones ya cargadas, sin agregar, quitar ni reordenar, sin esqueletos ni saltos y sin duplicados; no hay caché que invalidar (cada pantalla guarda sus publicaciones por separado).
- **Estado:** pendiente de revisión de Pía; sin commit.

## (av) Pedido 5, ajustes: corazón de Apoyar, acciones a los lados y varias fotos

- **Apoyar:** sin reacción, corazón VACÍO (solo contorno, en el color de la acción #8B5E34) + "Apoyar"; con ❤️, corazón LLENO rojo (token `destructive` #E0524A) + "Apoyar"; con otra reacción de la burbuja, su emoji + su nombre. Contraste del corazón lleno: 3,84:1 sobre blanco, 3,41:1 sobre #F6F1E8 (fondo del detalle y de la cápsula apoyada) y 3,19:1 sobre #F2E9DB (presionado). El corazón es decorativo; el botón conserva su label.
- **Acciones a los lados:** "Apoyar" a la izquierda y "Comentar" a la derecha, en tarjetas y en el detalle (la franja del detalle ocupa todo el ancho). En mi perfil, "Comentar" también a la derecha.
- **Varias fotos (hasta 4):** el detalle con 2 a 4 fotos muestra un mosaico (`PostPhotoMosaic`, medidas en `photoMosaicLayout.ts`): 2 lado a lado (cuadradas); 3 = dos cuadradas arriba y una ancha 2:1 abajo; 4 = 2 × 2. Separación 4 dp, radio 12 solo en las esquinas exteriores (las interiores, 4), `cover`, proporción reservada con el fondo del fallback (#232428) y, si una foto no carga, ese fondo con el ícono de imagen. Con 1 foto sigue la foto grande de siempre. **No existe un visor de fotos en el proyecto: tocar una foto no hace nada y no se creó uno.**
- **Tarjeta de la lista:** solo la primera foto, con una marca "+N" arriba a la derecha (cápsula #18191A, texto #F6F1E8 Inter SemiBold 12, 15,65:1), decorativa para el lector; el label de la tarjeta suma " y N fotos más".
- **Estado:** pendiente de revisión de Pía en el teléfono; sin commit.

## (aw) Pedido 5, ajustes 2: sin contadores de reacciones y visor de fotos

- **Sin contadores de reacciones:** ni las tarjetas, ni las acciones, ni el perfil propio o ajeno muestran cuántos apoyos o reacciones tiene una publicación. El detalle (`PostDetailModal`) todavía listaba los emojis con su cantidad ("❤️ 2"): se quitó. **El detalle SÍ muestra el número de comentarios** ("2 comentarios", solo si hay alguno); se dejó porque no se pidió quitarlo (si Pía lo quiere fuera, es una línea).
- **Visor de fotos (`PhotoViewer`):** tocar una foto del detalle (sola o del mosaico) la abre a pantalla completa sobre #0D0F10, foto completa (`contain`, sin recortes; se dimensiona con `fitContain`), sin zoom ni deslizar. Se cierra con la X (Feather `x` de 24 dp en #F6F1E8, 17,08:1 sobre el fondo; área de 44 dp; label "Cerrar foto"; presionado sólido #25292D) o tocando fuera de la foto; el botón "atrás" de Android cierra primero el visor. Al cerrar vuelve al detalle con el mosaico tal cual. Cada foto es un botón con label "Ver foto N de M" (la sola, "Ver foto 1 de 1"); una foto que no carga no abre el visor.
- **Un solo modal:** el visor NO es un Modal: es una capa dentro del Modal del detalle (así nunca hay dos modales a la vez, que en Android e iOS se apilan mal). Sin dependencias nuevas (`Modal` e `Image` de React Native / expo-image ya usados).
- **Estado:** pendiente de revisión de Pía en el teléfono; sin commit.

## (ax) Pedido 5: visor de fotos con deslizar, zoom y accesibilidad

- **Sin instalar nada:** `react-native-gesture-handler` (~2.32) y `react-native-reanimated` (~4.5) ya estaban en `package.json` (en `devDependencies`, como el resto de las librerías de Expo) y en uso real (`SideDrawer`, `PercentSlider`, `_layout`).
- **Deslizar:** con varias fotos, el visor es un `ScrollView` horizontal paginado que empieza en la foto tocada. Indicador abajo al centro, "2 / 4" en Inter SemiBold 13, #F6F1E8 sobre una cápsula #18191A (15,65:1), label "Foto N de M"; no se dibuja con una sola foto. No da la vuelta (la primera no tiene "anterior").
- **Agrandar:** pellizcar agranda de 1× a 3× y, agrandada, se mueve (dentro de los bordes de la foto); dos toques rápidos alternan 1× y 2× en el punto tocado. Agrandada, deslizar mueve la foto y el paso entre fotos queda bloqueado; a 1× se puede pasar a la siguiente. Al cambiar de foto, la anterior vuelve a 1×. Con "reducir movimiento" el zoom es inmediato.
- **Se mantiene:** X de 44 dp con label "Cerrar foto"; tocar fuera de la foto cierra (solo a 1×); "atrás" de Android cierra primero el visor; fondo #0D0F10 y `contain`. Una foto que falla dentro del visor muestra el ícono de imagen.
- **Accesibilidad:** acciones accesibles "Foto siguiente" y "Foto anterior" sobre el visor (con el label "Foto N de M").
- **Técnica:** el visor sigue siendo una capa dentro del Modal del detalle (no un segundo Modal) y lleva su propio `GestureHandlerRootView`, que los gestos necesitan dentro de un Modal en Android. La lógica del zoom es pura y con pruebas (`photoViewerLayout.ts`).
- **Estado:** pendiente de revisión de Pía en el teléfono (el pellizco con dos dedos solo se puede probar en un teléfono real); sin commit.

## (ay) Visor de fotos: las funciones de los gestos llevan la directiva 'worklet'

En el teléfono Android el visor fallaba con "[Worklets] Tried to synchronously call a Remote Function" al pellizcar y al tocar dos veces: los gestos corren en el hilo de la interfaz y llamaban a funciones normales. Se marcaron con 'worklet' (misma lógica, siguen sirviendo en Node): clampScale, maxTranslate, clampTranslate y doubleTapTarget (photoViewerLayout.ts); anim (local) ya lo tenía. Lo que vuelve al hilo de JS (onZoomed) pasa por runOnJS. fitContain, stepIndex, positionText y positionLabel solo corren al dibujar o en manejadores normales. Regla: toda función nueva usada dentro de un gesto o de useAnimatedStyle lleva la directiva; una prueba de test:home-logic lo vigila.

## (az) "Apoyar" sin fondo: la señal es el latido del ícono (EXCEPCIÓN consciente al presionado sólido)

El botón "Apoyar" (tarjetas y detalle) no tiene ningún fondo, ni en reposo ni al presionar, ni cápsula, borde, sombra u opacidad. Esto es una EXCEPCIÓN consciente a la regla de "presionado = color sólido": en "Apoyar" la señal es la animación del ícono, no un fondo. "Comentar" mantiene su presionado sólido (#F6F1E8). Al apoyar (o cambiar de reacción) el corazón vacío pasa a rojo lleno, o el emoji elegido, con un latido de escala 1 → 1,25 → 1 en 250 ms (Reanimated: valor compartido + useAnimatedStyle que solo lee ese valor, sin llamar funciones, así que no requiere worklet extra; regla (ay)). Al quitar el apoyo vuelve a vacío sin animación. Con "reducir movimiento" solo cambia el color. Se cambió la cápsula #F6F1E8 del estado reaccionado por esto (ver arriba).

## (ba) Perfil de otra persona: sin pestaña PRs, y maquetas A y B de PRs guardadas como referencia

**Decisión (Pía, 2026-12-13):** en `member/[id]` se QUITA la pestaña PRs, porque el servidor no permite leer PRs ajenos (`GET /prs` responde 403 a quien no es dueño) y la pestaña mostraba una lista vacía engañosa. Sin selector: bajo la tarjeta de solo lectura va un título simple "Publicaciones" (Inter SemiBold 13, espaciado 1,5, #4C3D33 = token birthdayListMuted, 8,63:1 sobre la crema, como los separadores de mes), la lista del diario con todos sus estados y el botón de volver arriba. Mi Perfil no cambia (Agendado / Mis publicaciones). Los componentes parametrizados para esto se quedan: ProfileTop `isOtherPerson`, Avatar `readOnly`, LevelTag `label`, CollapsingTabs `renderIcon`, DumbbellIcon exportado.

**Maquetas de PRs guardadas para el futuro** (solo si algún día se muestran PRs ajenos; ver ESTADO.md; capturas 07 y 08 en `Documentos/wodplace-capturas/pedido6`). Datos de cada PR: levantamiento, peso, unidad (kg o lb), fecha, y opcionalmente porcentaje y nota. Solo tokens de la paleta, sin violeta ni opacidad:
- **Opción A, lista de tarjetas:** título "MEJORES MARCAS" (Inter 700, 12, espaciado 2, #4C3D33); una tarjeta blanca por PR (borde #E3D9C2, radio 20, relleno 14/16, separación 12) con círculo de 40 en #F6F1E8 y la pesa en #8B5E34 (4,98:1), nombre en Inter 600 15 #18191A (17,61:1), fecha en Inter 13 #706B63 (5,29:1) y a la derecha el peso en Anton 28 #8B5E34 (5,60:1) con la unidad en Inter 600 13.
- **Opción B, marcadores de grafito:** mismo título; cuadrícula de 2 columnas (separación 12) de tarjetas #18191A (borde #2E2F35, radio 20, relleno 14) con el nombre en Inter 600 13 #F6F1E8 (15,65:1), el peso en Anton 40 #C79A6B (6,93:1) con la unidad en Inter 600 14 y la fecha en Inter 12 #A29E94 (6,59:1).

## (bb) Reacción destacada: UN solo emoji, sin cantidad, desempate por orden fijo

- **Fecha:** 2026-12-13
- **Estado:** VIGENTE
- **Decisión:** bajo el texto o las fotos y sobre la fila Apoyar / Comentar se muestra UN solo emoji: el que más reacciones recibió la publicación (de cualquier persona, incluida la mía). En empate gana el primero del orden fijo ❤️ 🔥 🤘 🏆. La cantidad se usa solo por dentro para elegirlo y NUNCA se muestra. Sin reacciones no se dibuja nada (sin espacio reservado). Tamaño 16, decorativo para el lector, con rótulo "Reacción destacada: [nombre]". Mi propia reacción sigue visible en mi botón aunque sea distinta. Va en el feed de Comunidad, en el Perfil (propio y ajeno) y en el detalle.
- **Es la ÚNICA excepción de "lo más usado" que permite el PRINCIPIO DE WODPLACE** (arriba): no hay ranking, ni números, ni lista de quién reaccionó.
- **Código:** `topReaction` / `topReactionOf` en `postReactions.ts`, componente `TopReaction`. Prueba en `test:home-logic`.

## (bc) Texto largo: nunca se sale de la tarjeta

- **Fecha:** 2026-12-13
- **Estado:** VIGENTE
- **Causa del error del pedido 7:** la copia invisible que mide el texto (sin límite de líneas) estaba "flotando" (position absolute) sobre la tarjeta del feed, que no recortaba su contenido; el Perfil sí la recortaba.
- **Regla:** feed y Perfil recortan a 6 y 4 líneas con "Leer más"; el recuadro del texto tiene alto máximo y recorta; la copia de medida vive en una caja de alto 0; "Leer más" se decide con las líneas reales (`onTextLayout`), luego con los altos y, sin medición, por el largo del texto (enlaces y palabras sin espacios incluidos); en la web las palabras largas se parten (`wordBreak`). Lógica pura en `bodyClamp.ts`, con pruebas.

