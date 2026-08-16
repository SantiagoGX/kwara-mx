# Specification: Premium Native Pop-ups (SNC Designs)

## 1. Project Overview
- **Client:** Kwara
- **Objective:** Replace Poptin/Optin apps with two native Shopify Liquid sections.
- **Brand Aesthetic:** High-end Luxury (Reference: Louis Vuitton, minimal, refined).
- **Core Goal:** Maintain visual consistency and direct integration with Klaviyo via customer tags.

## 2. Mandatory Structural Analysis (Deep Scan)
**CLAUDE CODE MUST PERFORM THESE STEPS BEFORE CODING:**
1. **Homepage Scan:** Read `templates/index.json` to identify all active sections on the Home.
2. **Layout & CSS Audit:** - Inspect every `.liquid` file in `/sections` used on the Home.
   - Analyze `assets/*.css` and `config/settings_data.json`.
   - **Requirement:** The pop-ups must inherit the exact `font-family`, `font-weight`, `line-height`, `border-radius`, and `button-styles` found in the theme.
3. **Grid Consistency:** Match the padding and margin logic of the current homepage blocks.

---

## 3. Pop-up #1: Welcome (Pop up Unmade)
- **Klaviyo List ID:** `W855a6`
- **Function:** Capture leads for the general newsletter with a 10% discount offer.
- **Trigger:** Exit-intent or 7-second delay.
- **Implementation:**
  - Use `{% form 'customer' %}`.
  - **Klaviyo Tagging:** Add `<input type="hidden" name="contact[tags]" value="newsletter, popup_unmade, list_W855a6">`.
- **UI/UX:**
  - Background: Clean white or brand-neutral with a subtle backdrop-filter (blur) on the overlay.
  - Layout: High-quality image (editable in schema) + minimal form field.

---

## 4. Pop-up #2: Kwara Kids (Coming Soon)
- **Klaviyo List ID:** `S9xG5f` (List Name: Landing Kwara SNC)
- **Function:** Lead generation for the unreleased Kids collection (Waitlist).
- **Trigger:** 50% scroll on homepage or specific URL parameter.
- **Implementation:**
  - Use `{% form 'customer' %}`.
  - **Klaviyo Tagging:** Add `<input type="hidden" name="contact[tags]" value="waitlist_kids, coming_soon, list_S9xG5f">`.
- **UI/UX:**
  - Teaser focus: Use an "Invitation" style layout. 
  - Ensure it feels like an exclusive preview, not an intrusive ad.

---

## 5. Technical Requirements & Schema
- **Section-Based:** Create as two separate `.liquid` files in the `/sections` folder.
- **Schema Options:**
  - Toggle: Enable/Disable.
  - Timing/Trigger settings.
  - Image upload for desktop/mobile.
  - Text fields for Title, Subtitle, and Button label.
- **Persistence:** Use `localStorage` to prevent the pop-up from reappearing for 30 days once dismissed or submitted.
- **Isolation:** Scope all CSS to `#shopify-section-{{ section.id }}` to prevent style leakage.
- **Performance:** 100% Vanilla JS. No external dependencies.

---

## 6. Integration Workflow
1. Create the section files.
2. Inject CSS that matches the audited homepage styles.
3. Test the `{% form 'customer' %}` submission.
4. (Verification) Confirm that Shopify creates the customer with the specific Klaviyo tags defined above.

---

## 7. Auditoría del tema (hallazgos clave para los pop-ups)

- **Colores:** bg blanco `#ffffff`, verde oscuro `#2a4432`, texto `#212121`, botón `#292929`, acento crema `#f8f5ed`, acento sage `#cad3cc`.
- **Tipografía:** Heading = Figtree 500 (`var(--font--heading--family)`). Body = Inconsolata (`var(--font--paragraph--family)`). Display = TyposLab (`var(--font-typos)`, el más usado en los heroes). NunitoSans (`var(--font-nunito)`).
- **Border-radius:** botones = 3px, imágenes = 4px.
- **Inputs/Buttons:** altura estándar 56px en formularios SNC.
- **Patrón de formulario existente:** `snc-landing-capture.liquid` usa Klaviyo API directo. Para los pop-ups usamos `{% form 'customer' %}` + `contact[tags]` según la especificación.
- **Overlay group:** `sections/overlay-group.json` — actualmente vacío. Aquí se agregan las secciones de pop-up para que rendericen en todas las páginas.

---

## 8. Plan de Tareas (Checklist de implementación)

> **Instrucción para IAs:** Ir marcando cada tarea con `[x]` al completarla. Si una sesión se interrumpe, la próxima IA retoma desde la primera tarea sin `[x]`.

### TAREA 1 — Crear `sections/snc-popup-welcome.liquid` ✅ (renombrado de snc-popup-unmade)
- [x] **1.1** Crear el archivo con estructura HTML del modal (overlay + contenedor 2 columnas: imagen izquierda + formulario derecha)
- [x] **1.2** Escribir el CSS scoped a `#shopify-section-{{ section.id }}` con los tokens del tema
- [x] **1.3** Implementar el JS de trigger (exit-intent mouseleave + delay configurable)
- [x] **1.4** Implementar lógica de localStorage (30 días, key: `kwara_popup_welcome_v1`)
- [x] **1.5** Implementar submit AJAX con `{% form 'customer' %}` + estados éxito/error
- [x] **1.6** Escribir el `{% schema %}` completo con todos los campos editables
- [x] **1.7** Coordinación: no abre si Collection está activo; espera a que cierre (escucha `kwara:popup:closed`)

### TAREA 2 — Crear `sections/snc-popup-collection.liquid` ✅ (renombrado de snc-popup-kids)
- [x] **2.1** Crear el archivo con estructura HTML del modal (invitación centrada con imagen de fondo + overlay oscuro)
- [x] **2.2** Escribir el CSS scoped a `#shopify-section-{{ section.id }}`
- [x] **2.3** Implementar el JS de trigger (50% scroll depth + URL param `?kwara-collection=true`)
- [x] **2.4** Implementar lógica de localStorage (30 días, key: `kwara_popup_collection_v1`)
- [x] **2.5** Implementar submit AJAX con `{% form 'customer' %}` + estados éxito/error
- [x] **2.6** Escribir el `{% schema %}` completo con todos los campos editables
- [x] **2.7** Restricción de homepage: `{% if enabled and template.name == 'index' %}` — solo se renderiza en el home
- [x] **2.8** Coordinación: tiene prioridad sobre Welcome; al cerrar dispara `kwara:popup:closed`

### TAREA 3 — Registrar secciones en el Overlay Group ✅
- [x] **3.1** Actualizar `sections/overlay-group.json` con `snc-popup-welcome` y `snc-popup-collection` (Collection primero en el order)

### TAREA 4 — Verificación final ✅
- [x] **4.1** CSS sin fugas: clases únicas `.kwara-welcome-*` / `.kwara-collection-*`
- [x] **4.2** JS Vanilla puro (0 dependencias externas)
- [x] **4.3** Klaviyo tags correctos en ambos pop-ups
- [x] **4.4** localStorage funciona en cerrar/enviar

### TAREA 5 — Subir al tema de Shopify y probar en vivo (pendiente del cliente)
- [ ] **5.1** Hacer push del tema con Shopify CLI (`shopify theme push`) o subir manualmente
- [ ] **5.2** Probar Pop-up Welcome: trigger delay 7s (todas las páginas), exit-intent funciona, no abre si Collection está activo
- [ ] **5.3** Probar Pop-up Collection: trigger scroll 50% solo en homepage, URL param `?kwara-collection=true`, NO aparece en páginas de producto/colección
- [ ] **5.4** Probar coordinación: en homepage con ambos activos, Collection aparece primero → al cerrar, Welcome aparece 3s después
- [ ] **5.5** Enviar email de prueba → verificar en Shopify Admin → Clientes que los tags están: `newsletter, popup_unmade, list_W855a6` (Welcome) y `waitlist_kids, coming_soon, list_S9xG5f` (Collection)
- [ ] **5.6** Confirmar en Klaviyo que el cliente aparece en listas `W855a6` y `S9xG5f`
- [ ] **5.7** Agregar imágenes desde Theme Editor → Overlay Group → Pop-up Welcome / Pop-up Collection