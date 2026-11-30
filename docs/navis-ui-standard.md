# Navis UI standard

## Decision

Navis uses one Material Design language across the complete product. The concrete desktop reference is the default horizontal-tab presentation of Google Chrome Stable 152.0.7977.64 on Linux and Windows. This reference fixes visual hierarchy, density, component states and ordinary interaction; it does not import Chrome's product scope, branding or services.

The reference is frozen for Navis:

- [Chrome 152 Stable release](https://chromereleases.googleblog.com/2026/08/stable-channel-update-for-desktop_0256176589.html)
- [Chromium source tag 152.0.7977.64](https://chromium.googlesource.com/chromium/src/+/refs/tags/152.0.7977.64/)

An upstream Chrome release does not silently change the Navis design. Changing the reference requires a deliberate standard revision and a complete visual-regression review.

## Authority and reference order

When requirements appear to conflict, use this order:

1. the Navis capability matrix, architecture and security invariants decide which capabilities and decisions may exist;
2. this document decides the common Navis visual and interaction language;
3. the pinned Chrome executable is the observable UI reference;
4. the matching pinned Chromium source is the implementation-detail reference;
5. general Material Design guidance fills a gap that Chrome and Chromium do not resolve; and
6. native platform convention governs only a surface explicitly owned by the operating system.

Chrome is the reference product, not a second requirements backlog. A Chrome feature that is absent or excluded in the Navis capability matrix does not enter Navis merely because its control is visible in the reference browser.

## Ownership boundary

The Material/Chrome standard applies to every Navis-owned surface, including:

- window chrome, tab strip, toolbar and omnibox;
- menus, bubbles, popovers, dialogs, snackbars and loading feedback;
- permission, authentication, password-save, download and crash surfaces;
- new-tab, history, bookmarks, passwords, settings and data-clearing pages;
- the `navis://urls` index, `navis://support` diagnostics and every other Navis-owned `navis://` document;
- normal, private, offline, empty, error and recovery states; and
- all hover, pressed, selected, focused, disabled and progress states.

Operating-system-owned surfaces retain their native presentation. These include the Linux/Windows file and save pickers, Windows system location consent, Linux desktop-portal consent and taskbar/dock integration. The top-level window remains an OS window with native move, resize, state and close semantics, but Navis owns an integrated tab-strip frame and does not place a second system title bar above it. A native surface must return to a coherent Material Navis state rather than leaving the product with an unstyled intermediate panel.

Web content and the unmodified upstream uBlock Origin dashboard are not Navis UI and are not restyled. The pinned PDF.js reader retains its engine-owned controls, localization, accessibility, responsive overflow and PDF page/text/annotation geometry. Navis supplies a packaged-only reader skin using the shared document tokens; it is attached only to the exact trusted viewer principal, never to ordinary Web documents. The skin applies on screen only, preserving printed output. Navis also owns the surrounding browser, file/download actions and print host. Desktop print preview/settings consume the shared Material tokens while retaining Toolkit validation, keyboard/focus and printer semantics. Android printing belongs to the system spooler and retains its native presentation.

Linux integrated tab titles use the system caption font exposed by Gecko, including its size and weight. Minimize, maximize/restore and close controls use GTK native titlebutton rendering, including theme-provided artwork, metrics and interaction states. Apply the native appearance to the interactive button itself so hover, pressed and focus states reach the same painted control. Compact native metrics adapt to the desktop title font while preserving larger theme dimensions and explicit user styling. Button order and availability follow the desktop settings exposed by Gecko. On Plasma, KDE's GTK integration can synchronize window-decoration artwork when the selected GTK theme supports that integration. Keep the integrated tab strip and existing accessible window commands; do not hardcode a particular desktop theme or read its generated files in Platform code. A custom KWin decoration without a GTK mapping is not a promise of identical artwork.

Linux Navis chrome and internal product pages use Gecko's native message-box font as their text baseline. Body text and the omnibox inherit its family, size and weight; semantic labels, badges and headings retain their relative sizes and emphasis. Shared typography roles and Profile/internal-page text scale from that baseline, while text-containing controls grow to fit. The internal-page channel projects fixed packaged styles into the existing nonce-protected markup, keeping the content principal and restrictive policy; ordinary Web content, extension pages and DevTools retain their own typography. PDF reader controls follow the native UI font without changing the viewer root, PDF page/text/annotation geometry or printed output. Native font integration does not parse desktop configuration files or change system settings.

Default Web form-control semantics remain Gecko-owned content behavior. Browser-owned popup presentation for those controls is still user-visible: a future visual translation may skin Gecko's trusted Select/Date picker documents toward the pinned Chrome reference, but it must not replace Gecko value/event/focus/accessibility behavior with a page or Platform overlay.

## Product identity and imitation boundary

Navis follows Chrome's desktop layout, density, state communication and interaction patterns as closely as the Navis architecture permits. It does not use the Chrome logo, Google name, Google account identity, proprietary artwork or wording that implies Google authorship or endorsement.

Navis keeps its own:

- name, application icon and brand marks;
- product accent palette within the Material token system;
- capability-accurate labels and help text; and
- settings and menu contents derived from the Navis capability matrix.

The desktop application menu omits a manual Open file entry. Ctrl+O, address entry and operating-system file opening retain their existing local-document navigation, and PDF documents automatically enter the reader when loaded.

Desktop windows use Gecko's native Profile-backed persistence for their normal size, position and maximized state. The declared initial dimensions apply when no saved state exists. Closing a maximized window preserves its normal restored bounds, and Gecko applies the available-screen constraints when reopening it.

Desktop management entry points preserve the current webpage. History, bookmarks, passwords, downloads, settings, processes, profiles, support and extension management first select an already open matching management page in the same window and normal/private context without reloading its current subpage or state. Otherwise they open and focus a foreground tab; only the selected authenticated new-tab page without back/forward history, pending navigation, loading/failure or an address draft may be reused. Menus, shortcuts, compact-panel expansion and profile/bookmark/extension management actions share this policy. Ordinary bookmark/history/address navigation, current-document commands and management-page subnavigation retain their own behavior.

Icons copied or adapted from an external source require recorded provenance and compatible licensing. A visually similar open icon does not authorize use of a Chrome trademark asset.

## Desktop reference scope

The default is Chrome-like horizontal tabs. Vertical tabs, split view, tab groups, reading mode, Gemini, Google account surfaces, cross-device UI and toolbar customization are not implied by the reference. They require their own capability decision.

The surface mapping is:

| Navis surface | Chrome-reference behavior | Navis boundary |
| --- | --- | --- |
| Tab strip | Active/inactive contrast, favicon/title/close affordances, new-tab affordance, bounded overflow and loading state. A compact speaker or muted button sits beside the title, with Mute tab / Unmute tab also available in the desktop tab context menu. | Native whole-tab audio state remains distinct from camera/microphone capture. The button toggles mute on its tab while keeping the current selection. The menu acts on its right-clicked tab, including background tabs. Session state comes only from Runtime. Tab groups and vertical tabs are outside this contract. Closing the sole remaining tab closes its current Platform window. |
| Toolbar | Back, forward, reload/stop, omnibox and compact trailing actions | F5 and Ctrl+R reload the selected tab. Ctrl+F5, Shift+F5 and Ctrl+Shift+R bypass the cache. These native bindings work with browser chrome or remote web content focused. Only actions backed by the capability matrix appear. |
| Find on page | Compact floating field at the upper right below the desktop toolbar; query, current/total count, separator, previous/up, next/down and close | Ctrl+F, Ctrl+G/Shift+Ctrl+G, F3/Shift+F3, Enter/Shift+Enter and Escape use the owning Session. The field stays open during ordinary content interaction, retains each desktop tab's query while switching, and resets on navigation. Android uses a Material top search bar and closes it before page Back; tab/navigation changes dismiss its search state. PDF retains its own reader controls. |
| Page translation | Page-context action and a compact language panel at the same upper-right location as Find | Detect or choose the source, choose and remember the target, then explicitly translate. Find and translation panels are mutually exclusive. Show loading/download, failure/retry and translated states. Closing the panel retains translated content; navigation invalidates document state and late callbacks. Show original reloads through the engine. Android uses official Material language controls and closes the panel before page Back. Internal pages and the PDF reader have no translation action. |
| Native scrollbars | The frozen Chrome desktop Fluent reference: ordinary 15-DIP tracks, rounded 9-DIP thumbs, end buttons and separate hover/pressed feedback | Gecko owns native layout, hit testing, APZ, dragging, wheel, keyboard, DPI and forced colors. Default track clicks page-scroll; Shift-click positions the thumb, and Linux middle-click retains native positioning. Author scrollbar color/width/gutter and hidden scrollbars remain effective. Desktop tracks are normally visible; Android retains native touch indicators. No replacement page DOM or author-style injection. |
| Omnibox | Chrome-like shape, focus treatment, security identity placement, URL editing and keyboard flow | Shared search-provider behavior and explicit, default-off suggestion consent follow navis-search-service.md; source checks do not establish native visual or interaction acceptance. |
| Site information | Chrome-like anchored bubble and certificate-details hierarchy | HTTPS, Navis internal page, built-in extension, HTTP and error identities are visibly and accessibly distinct; a Navis mark never claims remote TLS authentication. |
| Bookmark action | Chrome-like star/action feedback and transient confirmation | Backs the Navis local bookmark store, not Google Sync. |
| Downloads | Toolbar progress/status and a compact list surface | Backs the Core download contract; no Safe Browsing reputation claim. |
| Context menus | Chrome-density grouping, disabled state, shortcut column, hover/focus and edge placement | One Material-skinned Gecko `menupopup` owns Web, tab and omnibox menus; Gecko retains lifecycle, keyboard and accessibility semantics. |
| Default Web form pickers | Chrome is the visual reference for browser-owned popup density and state | Gecko retains element semantics and trusted popup ownership; Select/Date must never become page-emulated controls. |
| Extensions | Chrome-like toolbar actions and popups plus a standalone Material extension manager | Built-ins and user-installed extensions use the same Platform surfaces. uBlock Origin is required and pinned by default, but does not receive a separate Navis blocker bubble or private product API. |
| Permissions/prompts | Origin-bound Material bubble or modal, explicit primary/secondary actions and visible dismissal | Unsupported capabilities never receive a misleading permission surface. |
| Password manager | Save/update prompt plus Material internal management surface | Local-only storage; no account or cross-device sync. |
| History/bookmarks/settings | Chrome-like desktop information architecture, lists, search, side navigation and dialogs | Pages contain only Navis-owned settings and capabilities. |
| Private mode | Clearly distinct but related Material color treatment and persistent private-state indication | Private Sessions never enter normal history, storage or restore state. |
| Error/crash state | Designed page with explanation, recovery action and stable navigation chrome | A blank content area is never an acceptable error presentation. |

Navis-owned internal pages use `navis://<page>` and the common internal-page shell described in `navis-internal-pages.md`. They do not expose Firefox `about:` product names or Firefox page styling. `navis://urls` is the visible, generated index of public pages in the current build. The unmodified uBlock Origin dashboard remains extension-owned UI and retains its own identity and presentation.

Safe Browsing, Web Push and EME/Widevine are explicit exclusions. Notification permission and delivery are surfaced through the ordinary site and operating-system boundaries.

## Required browser-shell behavior

The following behaviors are part of the acceptance contract:

1. Anchored bubbles, menus and other transient browser popups are mutually exclusive. A click or context-menu action in content, a tab switch, navigation, focus transfer or another popup closes an unrelated transient surface. Persistent side panels are not classified as transient popups.
2. The site-information surface treats authenticated `localhost`, `127.0.0.0/8` and IPv6 loopback as a trustworthy local page and explains: “This page is stored on your computer.” A file document authenticated by the backend instead uses the shared file icon and localized “Local file” identity in both toolbar and site information, explaining that HTTPS connection and website certificate details do not apply. These identities are principal/URI-derived, cannot be obtained by display-string spoofing and do not change document permissions or TLS facts.
3. The tab strip is integrated into the browser frame; there is no separate system title bar above it. Empty strip space, including padding around tabs and the new-tab button, participates in native window dragging and system-configured titlebar mouse actions. Interactive tabs and buttons remain excluded. The new-tab affordance follows immediately after the final visible tab.
4. Select, Date, Time and comparable browser-owned anchored popups close when their content anchor scrolls, navigates, disappears or otherwise loses its interaction context.
5. Gecko-owned form popup and media-control presentation, including video controls, is translated toward the frozen Chrome reference without replacing Gecko value, event, media, focus or accessibility semantics.
6. The active tab connects visually to the omnibox toolbar using normal upper radii and outward lower shoulders. It is not an isolated four-corner pill. A leading gutter at least as wide as the lower shoulder keeps the first tab clear of native rounded-window clipping, and an equivalent trailing gutter prevents clipping at the other end. Every tab uses matching outward shoulders on both sides for its highlighted or hover surface. A bounded hover card presents exactly the page title, registrable/main domain and approximate page memory use in that top-to-bottom order. The memory figure is a best-effort allocation of Gecko content-process memory, not a claim of exact per-document accounting.
7. History, bookmarks and passwords have both compact surfaces and dedicated `navis://history`, `navis://bookmarks` and `navis://passwords` pages.
8. Disabled menu commands have visibly reduced text/icon emphasis in every supported theme and cannot be activated.
9. Context-menu clipping, background, border and shadow share the same rounded outline; elevation may not reveal a rectangular backing box.
10. Navis-owned history, bookmarks, passwords, downloads and comparable panels provide applicable text selection, Copy and Select all context actions.
11. Web content is presented as a rounded surface within the frame where space permits; opening a side panel keeps a clear rounded boundary between page and panel while maintaining correct View geometry.
12. A show/hide bookmark bar presents the durable local bookmark hierarchy, including empty, folder, overflow and context-menu states.
13. Site information includes a current-site cookies/site-data summary and bounded clear action authenticated against the actual current origin. An HTTPS connection that used a certificate exception shows an explicit accepted-risk description and a revoke-and-reload action. Private fallback sharing explains any effect on normal browsing. Settings / Privacy and security lists individually revocable normal-browsing certificate exceptions by host/port and fingerprint, with accessible site-specific actions, busy/error/empty states and focus retained after removal. Private exceptions are omitted.
14. `navis://newtab` is the Navis-owned default home/new-Session page. Startup uses it unless normal Session restoration or an explicit user startup choice takes precedence; no network example URL is a built-in default.
15. Settings links to history, bookmarks, passwords, downloads and About; manages the bounded local omnibox search-provider list/default; and links About/help to `navis://support` for diagnostics without inventing an update channel. It also explains and selects the three bounded site-isolation modes, marks Full as the default/recommended mode and requires relaunch to apply a changed process allocation policy. About does not duplicate this user choice as a static “process model” diagnostic.
16. A browser-owned context menu preserves the originating page's hover state throughout its open lifetime, including when the pointer leaves the popup bounds and moves over other content. Closing or cancelling restores normal pointer hit testing. Open in New Tab and Copy Address use the address captured when the menu opened, even if page script subsequently removes the target; navigation and request expiration still invalidate the menu.
17. The address bar displays Chinese and other safe Unicode readably, using lossless decoding and the engine's IDN policy. An ordinary first single click selects the whole address only when native editing has left a collapsed selection; a dragged range, double/triple-click selection and already-focused caret placement remain native. Pointer cancellation and blur clear the pending activation click. Copying or cutting the complete unmodified address uses the original canonical encoded URL and the selected Clean Links policy. Partial selections and user-edited text keep ordinary text-copy behavior; Escape and blur restore the readable Session URL without overwriting rejected input.
18. The authenticated internal-page identity uses a small functional shield in the toolbar and site-information summary. Appearance includes a persistent “Show certificate organization” switch, enabled by default and applied immediately across windows. When enabled, a valid current certificate's Organization is displayed in full whenever it fits alongside the address and active controls; only actual space constraints cause ellipsis. The full value remains the accessible name and tooltip where available. Fixed short name caps and viewport-only label hiding do not decide truncation. When disabled, the HTTPS control shows only its existing site-information icon; certificate details remain available. Internal, extension, insecure and error identity labels and warnings retain their own semantics.
19. Hovering a content link displays its complete safely formatted destination at the lower left. Long addresses wrap within the available window width. The presentation uses plain text, does not intercept pointer input and clears on pointer exit, tab changes, navigation or content failure. DevTools child-document loading/unloading must not close the browser Runtime or consume the main window's final session-save listener.

For this document, “omnibox toolbar” means the row containing navigation controls and the address/search field. The tab strip is the row above it, and the requested active-tab shoulders visually bridge those two rows.

Ctrl+T opens a new tab. Ctrl+Shift+T restores and selects the most recently closed normal tab at its saved position; repeated presses work backward through the bounded recently closed list. An empty list and private windows make restoration a no-op. Native key bindings remain active with focus in the omnibox or remote Web content and dispatch each action once.

Ctrl+N and Ctrl+Shift+N open normal and private windows. The new window starts with one new tab and keeps the existing main-window restore snapshot. Ctrl+W closes the selected tab and Ctrl+Shift+W closes its window. Ctrl+Tab or Ctrl+PgDn selects the next tab. Ctrl+Shift+Tab or Ctrl+PgUp selects the previous tab. Ctrl+1 through Ctrl+8 select by visual order and Ctrl+9 selects the last tab.

Wheel input on the tab strip moves one tab per detent in visual order. Smooth scrolling accumulates partial steps during a gesture. A larger event selects the destination tab directly, up to the first or last tab.

Ctrl+L, Alt+D and F6 select the address. Alt+Left and Alt+Right navigate history. Ctrl+H opens history, Ctrl+J opens downloads and Ctrl+Shift+O opens bookmarks. Ctrl+D opens the current-page bookmark editor and Ctrl+Shift+B cycles bookmark-bar visibility. F11 toggles browser fullscreen. Ctrl+Plus or Ctrl+Equals, Ctrl+Minus and Ctrl+0 adjust or reset the current tab's page zoom through Gecko. PDF documents keep the reader's own zoom commands.

When selected text is a complete web address, the context menu offers “Open in new tab” (“在新标签页中打开”) alongside copy and selection search. Runtime owns recognition and the saved full target; Platform owns the label and positions the new tab immediately to its source tab’s right. Invalid selections and passwords omit the action, and real links do not acquire a duplicate row. Desktop content, trusted product text surfaces and Android selection menus use the same recognition policy. Android projects touch selection through its ordinary context-menu sheet and executes the existing engine action token.

New tab in a tab's context menu inserts and selects the new tab immediately to the right of that tab, including an inactive tab, and focuses the omnibox. It uses the current visual order after tab reordering; a closed source tab invalidates the action. Ctrl+T and the new-tab button continue appending at the end of the strip.

Duplicate tab opens the targeted tab's current or pending URL immediately to its right and selects the copy. It uses the same visual-order placement as the context-menu New tab action.

Searching selected text opens and selects a result tab immediately to the right of the tab that owned the context menu. An extension search with a new-tab disposition opens immediately to the right of the active tab. Submitting a search in the omnibox navigates the current tab.

## Design-system implementation

The desktop implementation remains privileged XHTML, CSS and JavaScript above the public Core contract. It does not adopt Chromium Views, Aura, Skia or Chromium browser services as dependencies.

Navis Platform must provide one internal design-system layer containing:

- semantic color tokens for surface, container, text, icon, outline, accent, danger, warning and success roles in light, dark, private and high-contrast modes;
- typography roles rather than page-local font sizes and weights;
- spacing, control-size, corner-radius, elevation, focus-ring and motion tokens derived from the pinned Chrome desktop reference;
- shared icons with normal, hover, pressed, disabled and selected states; and
- reusable tab, icon-button, text-field, menu, menu-item, bubble, dialog, snackbar, progress, switch, checkbox, list-row and internal-page components.

Product pages may not introduce private colors, shadows, radii, focus styles or motion values when an existing semantic token or component applies. A new visual primitive is added to the design system first and then consumed by the feature.

Material Design is the common language; the pinned Chrome desktop behavior is its density and interaction interpretation. Generic mobile Material sizes do not override an observed desktop Chrome pattern.

## Chromium consultation rule

When a UI code detail is uncertain, inspect the matching Chromium tag rather than guessing or consulting current `main`. Relevant source normally begins in `chrome/browser/ui/views`, `ui/views`, `components/omnibox`, and the feature's own browser UI directory.

The consultation must answer a concrete question such as layout ownership, minimum/maximum sizing, focus traversal, accessible naming, event ordering, popup anchoring, overflow behavior or animation state. Translate that behavior into Navis XHTML/CSS/JavaScript and Core state; do not copy Chromium framework assumptions across the Navis boundary.

Any non-trivial translation records in its change or design evidence:

- the observed Chrome behavior;
- the Chromium tag, path and relevant symbol;
- the Navis component and Core state used to express it; and
- intentional deviations caused by capability, security, accessibility or OS ownership.

Chromium is a UI implementation reference only. It does not become Navis's web engine, public Core API, backend architecture or product-service dependency.

## Accessibility and input

Every component and complete surface must support:

- visible keyboard focus and logical traversal without pointer-only actions;
- accessible roles, names, descriptions, values and state changes;
- minimum contrast in light, dark, private and high-contrast environments;
- reduced-motion behavior without losing loading or completion information;
- CJK text, IME composition, bidirectional text, text scaling and truncation;
- pointer, wheel and touchpad behavior; and
- correct zoom/DPI geometry without clipping or unreachable actions.

Material appearance never overrides a secure or accessible interaction. Focus must not be removed merely because the Chrome reference makes it subtle for a pointer interaction.

## Internationalization

Every Navis-owned surface uses the shared Platform message contract in `navis-i18n.md`. `en-US` and `zh-CN` are complete release locales, including dynamic state and accessibility text; English literals are not a substitute for resource IDs. Components must size and wrap from content rather than from one English label, and Chinese text may not be clipped to preserve a reference screenshot made in English.

Locale-aware plural, date, time and number formatting comes from the shared formatter. Translations are always inserted as text or bounded attributes, never as trusted markup. Display-language changes are persistent and apply on restart so one running window cannot combine two catalogue generations.

OS-owned surfaces follow the OS language. Web content and the unmodified uBO dashboard keep their own localization ownership and are not rewritten by the Navis catalogue.

## Visual and interaction regression gate

A Navis-owned UI change is not complete with a single manual screenshot. Its smallest sufficient evidence includes the affected component states and a focused interaction replay. Release-critical surfaces also require reference images for:

- normal and maximized windows plus the supported minimum window size;
- light, dark and private themes;
- 100%, 125%, 150% and 200% effective scale where supported;
- empty, populated, loading, success, disabled and error states;
- keyboard focus and at least one long Chinese title/URL/value; and
- Linux and Windows native presentation.

Deterministic fixtures supply data for menus, permissions, downloads, password prompts, errors and crash recovery. Internet pages do not provide stable UI regression fixtures. Screenshot comparison detects geometry and styling changes; UI automation and accessibility-tree checks prove behavior and semantics.

## Definition of conformity

A Navis-owned surface conforms only when it:

1. contains no control for an absent capability;
2. uses shared Material design tokens and components;
3. matches the pinned Chrome reference in the states relevant to Navis;
4. preserves Core/Platform ownership and security boundaries;
5. passes keyboard, accessibility, theme, DPI and native-platform checks; and
6. records any intentional reference deviation.

## PDF reader reference translation

The reader uses Chrome Stable 152.0.7977.64 as a presentation reference. [viewer_toolbar.css](https://chromium.googlesource.com/chromium/src/+/refs/tags/152.0.7977.64/chrome/browser/resources/pdf/elements/viewer_toolbar.css) defines the 56px toolbar, 36px control slots, circular active actions and compact dark input fields. [shared_vars.css](https://chromium.googlesource.com/chromium/src/+/refs/tags/152.0.7977.64/chrome/browser/resources/pdf/elements/shared_vars.css) defines the dark toolbar and side surfaces; `pdf_viewer.ts` supplies the #282828 reader background and `pdf_viewer.css` the 300px side pane. `document-tokens.css` owns these document roles and `pdf-reader.css` maps them to the pinned PDF.js controls on Linux, Windows and Android. No Chromium code or artwork is included.

The PDF toolbar and side pane remain dark in light, dark and private browsing, while the surrounding Navis shell continues to express the selected appearance and private state. Forced colors retain system surfaces, text, selection and visible keyboard focus. PDF.js keeps its own command order, localized zoom options, annotation tools, sidebar selector/resizer and narrow-window overflow. Constrained viewports use a two-row toolbar to keep paging, zoom and editing controls reachable. These intentional deviations retain existing document functionality rather than replacing it with a Chromium-specific control implementation. Native print/file surfaces keep their existing platform ownership. Appearance acceptance and native keyboard/geometry coverage remain distinct from source/package checks.

### Android page motion

Native page transitions use one Compose host and Material motion-scheme spatial/effects specs. Runtime's mixed-history position determines forward/back direction; switching tabs uses a short fade rather than hierarchy motion. The engine View stays outside animated content and keeps a single owner. Hidden and outgoing pages cannot receive pointer input, focus or accessibility actions. Native searches and scroll positions use saved page state; dialogs and sensitive reveal state are not restored by motion.

System Back uses the supported AndroidX committed-event handler. A drag does not move Navis pages or expose a previous document; cancellation leaves the authoritative page and history unchanged. After a committed Back updates Runtime's mixed history, the ordinary Material page transition runs once. The same handler supports system gestures and buttons; stale projections cannot navigate another Session or history entry. There is no app-owned gesture-progress, preview, seek or cancellation-settlement state. Android's system animator scale governs ordinary transitions. Modal sheets disable Material's progress handler and use the same committed-event policy with the existing SheetState partial-expand/hide operations. Menus, sheets and controls retain official Material dismissal motion, and IME/modal/fullscreen dismissal keeps priority over navigation. DevTools retains its separate host lifecycle.
