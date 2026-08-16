# Auditoría del tema Kwara-MX (Shopify)

**Fecha:** 4 de marzo de 2025  
**Alcance:** Homepage, página de producto (PDP), escritorio y móvil. Sin cambios implementados; solo planificación.

---

## 1. Secciones acopladas al Homepage y orden

El archivo `templates/index.json` define el orden de las secciones. Las que están **activas** (no `disabled`) y su orden son:

| # | ID (referencia) | Tipo de sección | Nombre / Uso |
|---|------------------|-----------------|--------------|
| 1 | `1753908974d068ecb0` | apps | (disabled) |
| 2 | `1752703899d83615b2` | apps (Revie Reviews) | (disabled) |
| 3 | `175192419830ce39c0` | apps (Instafeed) | (disabled) |
| **4** | **snc_main_hero_MGbant** | **snc-main-hero** | **Hero principal** (título 5 palabras, imágenes flotantes, video/imagen inferior, CTA) |
| **5** | **snc_product_carousel_qrqKNc** | **snc-product-carousel** | **Más vendidos** (carrusel infinito de productos) |
| **6** | **snc_collection_list_TrATYG** | **snc-collection-list** | **Nuestras colecciones** (Caballeros, Damas, Rebajas) |
| **7** | **snc_product_showcase_ExfFJg** | **snc-product-showcase** | **Accesorios** (storytelling scroll / frames fijos) |
| **8** | **snc_icon_text_carousel_pqyLUJ** | **snc-icon-text-carousel** | **Lo que nos define** (carrusel icono + texto + imagen con parallax) |
| 9 | snc_tiendas_UJA794 | snc-tiendas | (disabled) |
| **10** | **snc_reviews_a8T6R4** | **snc-reviews** | **Nuestros pasos, sus palabras** (marquesina de reseñas) |

**Orden efectivo en homepage (solo secciones visibles):**  
Main Hero → Product Carousel → Collection List → Product Showcase → Icon Text Carousel → Reviews.

---

## 2. Secciones acopladas a la página de producto (PDP) y orden

En `templates/product.json`, el orden es:

| # | ID | Tipo | Nombre / Uso |
|---|-----|------|--------------|
| 1 | snc_pdp_hero_4Wb38D | snc-pdp-hero | Hero PDP (galería, formulario, envíos, complementarios) |
| 2 | snc_feature_row_LjrmYj | snc-feature-row | Reconocimiento Pieza Original + iconos (Tejido a mano, etc.) |
| 3 | snc_reviews_HPrMTN | snc-reviews | Reseñas (misma marquesina que en home) |
| 4 | snc_images_grid_K9NCWY | snc-images-grid | Grid de 4 imágenes |
| 5 | snc_horizontal_list_MCF9En | snc-horizontal-list | Información importante (De Michoacán, Innovación, etc.) |
| 6 | snc_faq_4ATa8n | snc-faq | Preguntas frecuentes |
| 7 | snc_related_carousel_7t9Xnw | snc-related-carousel | Productos relacionados |
| 8 | 1751486157ea4b892d | apps | Revie (reseñas por WhatsApp) |

---

## 3. Bugs y riesgos técnicos

### 3.1 Críticos

- **Script PDP faltante**  
  - En `layout/theme.liquid` (línea ~61) se carga `pdp-sticky-scroll.js` solo en `template.name == 'product'`.  
  - El archivo **no existe** en `assets/`. Resultado: 404 en todas las páginas de producto y posible fallo de la lógica de “sticky” / minimizado del hero comentada en `snc-pdp-hero.liquid` (“Scroll hijacking logic has been moved to pdp-sticky-scroll.js”).

- **Error de JavaScript en Collection List (home)**  
  - En `sections/snc-collection-list.liquid`, el efecto parallax usa `section.querySelectorAll(...)` **fuera** del `if (section)`. Si el selector no encuentra la sección, `section` es `null` y se produce **ReferenceError** al hacer `section.querySelectorAll`.  
  - **Solución recomendada:** mover todo el bloque del parallax (incluido el `addEventListener('scroll')`) dentro del `if (section)`.

### 3.2 Medios (glitches / no premium)

- **Hero principal (Main Hero)**  
  - **LCP:** La imagen/video inferior y las imágenes flotantes usan `loading="lazy"`. La primera imagen del hero (o el video) debería ser prioritaria (sin lazy o con `fetchpriority="high"`) para no perjudicar LCP.  
  - **Parallax en scroll:** Se desactiva en móvil (`mq.matches`), pero en desktop el cálculo con `requestAnimationFrame` y `ticking` está bien; en dispositivos lentos puede sentirse algo “pesado”.  
  - **Mouse follower:** Solo desktop; en móvil no hay equivalente (touch), puede ser inconsistente si se usa en tablets con mouse.

- **Product Carousel (home)**  
  - **Inicialización:** `setTimeout(..., 80)` para el primer `jumpToSlide` puede provocar un pequeño “salto” visual al cargar.  
  - **Scroll infinito:** La lógica de clones y scroll está bien; en móvil las flechas están ocultas (`display: none`), solo quedan swipe y dots.  
  - **Código duplicado:** Toda la lógica de “add to cart” y wishlist está incrustada en la sección (~800+ líneas); compartir con PLP/Related reduciría bugs y mantenimiento.  
  - **Debug:** `console.log('🛡️ Click en add-container...')` en producción (eliminar para sensación más premium).

- **Collection List**  
  - **Parallax:** `will-change: transform` en `.snc-cl__parallax-box` y en `.snc-cl__image` puede forzar capas y animaciones constantes en scroll; en móvil puede notarse como “pesado” o no fluido.  
  - **Animación de entrada:** Depende de Intersection Observer; si el threshold (0.1) hace que se active tarde, la animación puede verse “tardía”.

- **Product Showcase**  
  - **Desktop:** Scroll “pinado” (sticky) con cambio de frames según scroll; muchas veces `recalc()` y listeners de scroll/resize. En ventanas pequeñas o cuando la altura del header cambia, puede haber saltos de frame o sensación de “trabado”.  
  - **Móvil:** Se usa `transform: translateX(-${translateX}px)` en un contenedor según el progreso de scroll; la altura del scroller es `frames.length * 150vh`, lo que hace mucho scroll vertical. Puede sentirse largo y un poco confuso.  
  - **will-change:** Uso de `will-change: opacity, transform, filter` en frames; correcto pero en dispositivos lentos puede contribuir a momentos de menor fluidez.  
  - **Debug:** Otro `console.log('🛡️ Click en add-container...')` en esta sección.

- **Icon Text Carousel**  
  - **Parallax:** En móvil se desactiva (correcto). En desktop, el listener de scroll aplica `translateY` a la imagen activa; en scroll rápido puede verse un poco “retrasado” o no del todo suave.  
  - **Altura del wrapper:** Se ajusta dinámicamente según la imagen activa (`setWrapperHeight`); al cambiar de slide puede haber un pequeño “salto” de layout si las imágenes tienen ratios muy distintos.

- **Reviews (marquesina)**  
  - **Animación CSS infinita:** `animation: snc-reviews-marquee {{ speed }}s linear infinite` con `will-change: transform`. En móviles low-end puede consumir batería y sentirse algo pesada.  
  - **Pausa al hover:** Solo útil en desktop; en móvil no hay equivalente (no hay hover), por lo que la marquesina siempre se mueve.

### 3.3 Página de producto (PDP)

- **snc-pdp-hero**  
  - **Complejidad:** Más de 3.300 líneas en una sola sección (Liquid + JS + estilos). Dificulta mantenimiento y aumenta riesgo de regresiones.  
  - **Sticky / minimizado:** La lógica de “minimized” del hero depende de un script externo (`pdp-sticky-scroll.js`) que no existe; es probable que el comportamiento sticky/minimizado no funcione como se esperaba.  
  - **Galería móvil:** Carrusel horizontal con imágenes; lógica de variantes por color y zoom. Muchos `querySelector` y listeners; en dispositivos lentos podría notarse algo de lag al cambiar de imagen o color.  
  - **Accesibilidad:** Comprobar que los botones de navegación del carrusel, zoom y acordeones tengan estados de foco y aria-labels correctos.

- **Feature Row, FAQ, Horizontal List, Image Grid**  
  - Estructura y estilos razonables; no se detectaron bugs evidentes. Los acordeones en FAQ usan `transform: rotate(45deg)` para el icono; correcto.

- **Related Carousel**  
  - Misma familia de comportamiento que el product carousel del home (clones, dots, add to cart). Mismo tipo de riesgo de “salto” inicial y de código duplicado.

---

## 4. Rendimiento y sensación “premium”

### 4.1 Scripts y recursos globales

- **GSAP + ScrollTrigger**  
  - En `layout/theme.liquid` se cargan **en todas las páginas**:  
    `gsap.min.js` y `ScrollTrigger.min.js` (CDN).  
  - **No se usan** en ningún archivo del tema (búsqueda en `sections`, `snippets`, `assets`).  
  - **Impacto:** Tamaño y tiempo de ejecución innecesarios en cada carga. Recomendación: eliminar ambos `<script>` o cargarlos solo donde se vayan a usar (y entonces sí usarlos).

- **Lenis (smooth scroll)**  
  - El header tiene `smooth_scroll_enabled` y `smooth_scroll_duration`; en el código hay referencias a “SNC Smooth Scroll (Lenis)”. Si Lenis se carga globalmente, puede afectar scroll nativo y sensación de “pesadez” en móvil. Revisar si es necesario en todas las plantillas.

- **Varios listeners de scroll**  
  - Main Hero (parallax), Collection List (parallax), Product Showcase (desktop + móvil), Icon Text Carousel (parallax). Todos usan `requestAnimationFrame` y/o `passive: true`, que está bien, pero la cantidad de trabajo en scroll puede sumar en páginas con todas estas secciones (p. ej. home).

### 4.2 Imágenes

- **Hero:** La imagen/video principal del hero debería ser prioritaria (no lazy, o `fetchpriority="high"`) para LCP.  
- **Lazy loading:** Uso generalizado de `loading="lazy"` en secciones below-the-fold; correcto.  
- **Tamaños:** En varios sitios se usan `image_url: width: 320`, 600, 1000, 2000. Revisar que en móvil no se sirvan anchos excesivos (p. ej. 2000) para no desperdiciar ancho de banda.

### 4.3 CSS y animaciones

- **will-change:** Usado en: Reviews (track), Product Showcase (frames), Icon Text Carousel (imagen), Collection List (parallax e imagen). Conviene limitar `will-change` a elementos que realmente se animen de forma continua y quitarlo cuando la animación termine, para no forzar compositing de más capas.  
- **Transiciones:** Varias secciones usan `transition` de 0.3s–0.8s; coherente. En móvil, transiciones más cortas (0.2s–0.35s) suelen sentirse más ágiles.

---

## 5. Resumen de mejoras recomendadas (para implementar tras tu aprobación)

### Prioridad alta

1. **Crear o restaurar `assets/pdp-sticky-scroll.js`**  
   Implementar la lógica de sticky/minimizado del PDP hero que está referenciada en el Liquid, o eliminar la referencia al script y mover/eliminar esa funcionalidad para evitar 404 y comportamiento incompleto.

2. **Corregir bug en `snc-collection-list.liquid`**  
   Envolver todo el bloque del parallax (incluido `section.querySelectorAll` y el listener de scroll) dentro de `if (section)` para evitar error cuando la sección no exista en el DOM.

3. **Quitar o condicionar carga de GSAP y ScrollTrigger**  
   Eliminar los dos scripts del `theme.liquid` si no se usan, o cargarlos solo en una plantilla/sección que los utilice.

### Prioridad media

4. **Hero (LCP):** No usar `loading="lazy"` (o usar `fetchpriority="high"`) en la primera imagen o video del hero principal.  
5. **Eliminar `console.log` de producción** en: product-carousel, product-showcase, related-carousel, custom-header (y otros que hayas visto en la búsqueda).  
6. **Product Showcase móvil:** Revisar altura del scroller (`150vh` por frame) y si conviene reducir o simplificar la experiencia en móvil para que se sienta más rápida y clara.  
7. **Refactorizar lógica de “add to cart” y wishlist** del product carousel (y related) a un snippet o asset JS compartido para evitar duplicación y bugs.

### Prioridad baja / pulido “premium”

8. **Parallax en móvil:** Ya está desactivado en varias secciones; confirmar que en todas (Main Hero, Icon Text Carousel, Collection List) no se ejecute en viewports móviles o que la intensidad sea mínima.  
9. **Reducir `will-change`** solo a los elementos que realmente animen en el momento (o quitar cuando la animación termine).  
10. **Revisar accesibilidad del PDP:** Navegación por teclado, foco en carrusel, zoom y acordeones, y ARIA en controles personalizados.

---

## 6. Estructura del tema (referencia rápida)

- **Layout:** `layout/theme.liquid` (header-group, overlay-group, footer-group, drawer, feedback-bar).  
- **Header:** `sections/header-group.json` → custom-header + header-spacer.  
- **Home:** `templates/index.json` (orden de secciones como en la tabla del apartado 1).  
- **Producto:** `templates/product.json` (orden como en la tabla del apartado 2).  
- **Apps embebidas:** Varias en `config/settings_data.json` (TinySEO, Klaviyo, Instafeed, Notify Me, Kueski, etc.); algunas con bloques en secciones (Revie en hero PDP y en sección apps del producto).

Cuando des la aprobación, se pueden implementar los cambios en el orden de prioridad que prefieras (por ejemplo: primero 1–3, luego 4–7, y por último 8–10).
