// Custom UI Injection (Language Switcher, Book Downloads and Slides)
document.addEventListener("DOMContentLoaded", function () {
    const TEACHBOOK_VERSION = "3.0";
    if (window.TEACHBOOK_LOADED_VERSION === TEACHBOOK_VERSION) return;
    window.TEACHBOOK_LOADED_VERSION = TEACHBOOK_VERSION;

    setupImageViewer();

    const TEACHBOOK_DEBUG = new URLSearchParams(window.location.search).has("teachbook_debug")
        || localStorage.getItem("teachbook-debug") === "true";
    const debugLog = (...args) => {
        if (TEACHBOOK_DEBUG) console.log(...args);
    };

    // 1. Find languages.json by climbing directories
    // From /repo/es/intro.html:       ../_static/languages.json → found (prefix = "../")
    // From /repo/es/sub/page.html:    ../../_static/languages.json → found (prefix = "../../")
    // From /repo/index.html:          _static/languages.json → found (prefix = "")
    // The prefix that works IS the relative path to the book root.

    async function findLanguagesJson() {
        const candidates = [];
        const addCandidate = (prefix) => {
            if (typeof prefix !== "string") return;
            const normalized = prefix === "." || prefix === "./" ? "" : prefix;
            if (!candidates.includes(normalized)) candidates.push(normalized);
        };

        // Sphinx writes the relative path to the HTML root here. Trying it
        // first avoids a predictable 404 on /<lang>/ pages in GitHub Pages.
        addCandidate(document.documentElement.dataset.content_root);
        if (window.DOCUMENTATION_OPTIONS && window.DOCUMENTATION_OPTIONS.URL_ROOT) {
            addCandidate(window.DOCUMENTATION_OPTIONS.URL_ROOT);
        }

        let prefix = '';
        for (let depth = 0; depth < 10; depth++) {
            addCandidate(prefix);
            prefix = '../' + prefix;
        }

        for (const candidate of candidates) {
            try {
                const url = candidate + '_static/languages.json';
                const res = await fetch(url);
                if (res.ok) {
                    const languages = await res.json();
                    debugLog(`TeachBook: Found languages.json at rootPrefix="${candidate}"`);
                    return { languages, rootPrefix: candidate };
                }
            } catch (e) { /* continue */ }
        }
        return null;
    }

    findLanguagesJson().then(async result => {
        if (!result) {
            debugLog("TeachBook: Language switcher disabled (languages.json not found).");
            setupMobileHeaderTools(debugLog);
            return;
        }

        const { languages, rootPrefix } = result;

        if (languages.length > 1) {
            injectLanguageSwitcher(languages, rootPrefix);
        } else {
            debugLog("TeachBook: Single language detected. Hiding switcher.");
        }

        injectBookDownloads(languages, rootPrefix);

        // Inject contextual Slidev button when a slides manifest is available.
        if (languages.some(language => language.slides !== false)) {
            await injectSlidesButton(languages, rootPrefix, debugLog);
        }
        setupMobileHeaderTools(debugLog);

        // Search page fix: Sphinx search sometimes generates duplicated language prefixes
        // like /es/es/page.html or sidebar links like es/intro.html inside /es/search.html.
        // We normalize those links client-side to keep search usable even if Sphinx emits
        // inconsistent paths in standalone multilingual builds.
        fixSearchPageLinks(rootPrefix, languages, debugLog);
    });

    // 3. Robust Sidebar Toggle (Manual Handler with Polling)
    // The theme's native behavior is unreliable due to ID mismatches.
    // We implement a manual toggle to guarantee functionality.
    // POLLING: We run this check multiple times to catch elements rendered late by theme JS.

    function applySidebarFix() {
        // Find toggles that haven't been fixed yet
        const primaryToggles = document.querySelectorAll('label[for="__primary"]:not([data-fixed]), .primary-toggle:not([data-fixed])');

        primaryToggles.forEach(toggle => {
            toggle.setAttribute('data-fixed', 'true');

            // Do NOT remove 'for' or clone node. Let native/theme behavior persist.
            // Just ADD our listener for the desktop class toggle.
            toggle.addEventListener('click', () => {
                // Do NOT prevent default or stop propagation.
                // Let the theme handle the mobile logic.

                // Toggle custom class for desktop support. This is harmless on
                // mobile because the CSS rule is media-queried.
                document.documentElement.classList.toggle('teachbook-sidebar-hidden');
                debugLog("TeachBook: Toggled 'teachbook-sidebar-hidden'");
            });
        });

        // Secondary sidebar (if needed, same logic)
        const secondaryToggles = document.querySelectorAll('label[for="__secondary"]:not([data-fixed]), .secondary-toggle:not([data-fixed])');

        secondaryToggles.forEach(toggle => {
            toggle.setAttribute('data-fixed', 'true');
            // Do NOT clone or strip. Marking the element prevents duplicated work
            // while preserving the theme's native secondary sidebar behavior.
        });
    }

    // Run immediately
    applySidebarFix();

    // Re-run periodically to catch late-loading elements
    const intervalId = setInterval(applySidebarFix, 500);

    // Stop polling after 5 seconds to save resources
    setTimeout(() => clearInterval(intervalId), 5000);

    // Accessibility: OpenDyslexic Toggle
    (function() {
        // Load OpenDyslexic font from CDN (lazy — only when needed, but preloaded for instant toggle)
        const fontLink = document.createElement("link");
        fontLink.rel = "stylesheet";
        fontLink.href = "https://fonts.cdnfonts.com/css/opendyslexic";
        fontLink.id = "opendyslexic-font-link";
        document.head.appendChild(fontLink);

        // Create toggle button
        const header = document.querySelector(".article-header-buttons");
        if (!header) return;

        const btn = document.createElement("button");
        btn.className = "btn btn-sm teachbook-a11y-btn";
        btn.title = "Modo accesibilidad (OpenDyslexic) / Accessibility mode";
        btn.innerHTML = '<i class="fa-solid fa-universal-access"></i>';
        btn.setAttribute("aria-label", "Toggle accessibility font");

        // Check saved state
        if (localStorage.getItem("teachbook-opendyslexic") === "true") {
            document.documentElement.classList.add("opendyslexic-mode");
            btn.classList.add("active");
        }

        btn.addEventListener("click", function() {
            document.documentElement.classList.toggle("opendyslexic-mode");
            const isActive = document.documentElement.classList.contains("opendyslexic-mode");
            localStorage.setItem("teachbook-opendyslexic", isActive);
            btn.classList.toggle("active", isActive);
        });

        // Insert at the beginning of header buttons (before language switcher)
        header.prepend(btn);
        setupMobileHeaderTools(debugLog);
    })();
});

function setupMobileHeaderTools(debugLog = () => {}) {
    const articleButtons = document.querySelector(".article-header-buttons");
    const headerEnd = document.querySelector("#pst-header .navbar-header-items__end");
    if (!articleButtons || !headerEnd) return;

    const media = window.matchMedia("(max-width: 991.98px)");
    let mobileTools = document.getElementById("teachbook-mobile-header-tools");
    if (!mobileTools) {
        mobileTools = document.createElement("div");
        mobileTools.id = "teachbook-mobile-header-tools";
        mobileTools.className = "teachbook-mobile-header-tools";
    }

    const movableSelectors = [
        "#teachbook-slides-btn",
        ".teachbook-lang-container",
        ".teachbook-a11y-btn",
        ".dropdown-download-buttons",
        ".btn-fullscreen-button",
        ".theme-switch-button"
    ];

    function movableControls() {
        const controls = [];
        movableSelectors.forEach(selector => {
            document.querySelectorAll(selector).forEach(control => {
                if (!controls.includes(control)) controls.push(control);
            });
        });
        return controls;
    }

    function moveToMobile() {
        if (!headerEnd.contains(mobileTools)) {
            headerEnd.appendChild(mobileTools);
        }

        movableControls().forEach(control => {
            mobileTools.appendChild(control);
        });

        debugLog("TeachBook: mobile header tools moved into #pst-header");
    }

    function moveToArticle() {
        movableControls().slice().reverse().forEach(control => {
            if (!articleButtons.contains(control)) {
                articleButtons.prepend(control);
            }
        });

        if (mobileTools.parentElement) {
            mobileTools.remove();
        }

        debugLog("TeachBook: mobile header tools restored to article header");
    }

    function apply() {
        if (media.matches) {
            moveToMobile();
        } else {
            moveToArticle();
        }
    }

    apply();

    if (!window.TEACHBOOK_MOBILE_HEADER_LISTENER) {
        const onChange = () => setupMobileHeaderTools(debugLog);
        if (media.addEventListener) {
            media.addEventListener("change", onChange);
        } else if (media.addListener) {
            media.addListener(onChange);
        }
        window.TEACHBOOK_MOBILE_HEADER_LISTENER = true;
    }
}

function setupMobileLanguageDropdown(container) {
    const button = container.querySelector(".teachbook-lang-btn");
    const menu = container.querySelector(".teachbook-lang-dropdown");
    if (!button || !menu) return;

    const media = window.matchMedia("(max-width: 991.98px)");
    let isOpen = false;

    function isMobileHeader() {
        return media.matches && Boolean(container.closest("#pst-header"));
    }

    function resetMenuPosition() {
        menu.classList.remove("teachbook-mobile-lang-dropdown");
        menu.style.left = "";
        menu.style.right = "";
        menu.style.top = "";
        menu.style.transform = "";
    }

    function restoreMenu() {
        if (menu.parentElement !== container) {
            container.appendChild(menu);
        }
        resetMenuPosition();
    }

    function positionMobileMenu() {
        const buttonRect = button.getBoundingClientRect();
        const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
        const menuWidth = Math.min(Math.max(menu.offsetWidth || 140, 140), viewportWidth - 16);
        const left = Math.min(
            Math.max(buttonRect.left + (buttonRect.width / 2) - (menuWidth / 2), 8),
            viewportWidth - menuWidth - 8
        );

        menu.style.left = `${left}px`;
        menu.style.right = "auto";
        menu.style.top = `${buttonRect.bottom + 6}px`;
        menu.style.transform = "none";
    }

    function closeMobileMenu() {
        if (!isOpen) return;
        isOpen = false;
        button.classList.remove("show");
        button.setAttribute("aria-expanded", "false");
        container.classList.remove("show");
        menu.classList.remove("show");
        restoreMenu();
        document.removeEventListener("click", onDocumentClick);
        document.removeEventListener("keydown", onKeydown);
        window.removeEventListener("resize", positionMobileMenu);
        window.removeEventListener("scroll", positionMobileMenu, true);
    }

    function openMobileMenu() {
        isOpen = true;
        if (menu.parentElement !== document.body) {
            document.body.appendChild(menu);
        }
        menu.classList.add("teachbook-mobile-lang-dropdown", "show");
        button.classList.add("show");
        button.setAttribute("aria-expanded", "true");
        container.classList.add("show");
        positionMobileMenu();
        document.addEventListener("click", onDocumentClick);
        document.addEventListener("keydown", onKeydown);
        window.addEventListener("resize", positionMobileMenu);
        window.addEventListener("scroll", positionMobileMenu, true);
    }

    function onDocumentClick(event) {
        if (button.contains(event.target) || menu.contains(event.target)) return;
        closeMobileMenu();
    }

    function onKeydown(event) {
        if (event.key === "Escape") {
            closeMobileMenu();
            button.focus();
        }
    }

    button.addEventListener("click", event => {
        if (!isMobileHeader()) return;
        event.preventDefault();
        event.stopPropagation();

        if (isOpen) {
            closeMobileMenu();
        } else {
            openMobileMenu();
        }
    });

    menu.addEventListener("click", event => {
        if (event.target.closest("a")) {
            closeMobileMenu();
        }
    });

    const onMediaChange = () => closeMobileMenu();
    if (media.addEventListener) {
        media.addEventListener("change", onMediaChange);
    } else if (media.addListener) {
        media.addListener(onMediaChange);
    }
}

function fixSearchPageLinks(rootPrefix, languages, debugLog = () => {}) {
    if (!window.location.pathname.endsWith('/search.html')) return;

    const langCodes = languages.map(l => l.code);

    function normalizeHref(href) {
        if (!href || href.startsWith('http://') || href.startsWith('https://') || href.startsWith('#')) {
            return href;
        }

        let fixed = href;

        // Fix duplicated lang prefix: es/es/foo.html -> es/foo.html
        langCodes.forEach(code => {
            const doubled = `${code}/${code}/`;
            if (fixed.includes(doubled)) {
                fixed = fixed.replace(doubled, `${code}/`);
            }
        });

        // On /es/search.html, sidebar links may incorrectly be rendered as es/foo.html
        // when they should be just foo.html relative to the language root.
        const currentPath = window.location.pathname;
        const currentLang = langCodes.find(code => currentPath.includes(`/${code}/`));
        if (currentLang && fixed.startsWith(`${currentLang}/`)) {
            fixed = fixed.slice(currentLang.length + 1);
        }

        return fixed;
    }

    function patchLinks(container) {
        const links = container.querySelectorAll('a[href]');
        links.forEach(link => {
            const href = link.getAttribute('href');
            const fixed = normalizeHref(href);
            if (fixed !== href) {
                link.setAttribute('href', fixed);
            }
        });
    }

    // Patch current DOM immediately
    patchLinks(document);

    // Patch search results as they are injected dynamically
    const target = document.getElementById('search-results') || document.body;
    const observer = new MutationObserver(() => patchLinks(document));
    observer.observe(target, { childList: true, subtree: true });

    debugLog('TeachBook: search link fixer enabled');
}

function injectLanguageSwitcher(languages, rootPrefix) {
    const path = window.location.pathname;

    // Detect current language from URL using the codes from languages.json
    let currentLangCode = languages[0].code; // Default to first language
    languages.forEach(lang => {
        if (path.includes(`/${lang.code}/`)) currentLangCode = lang.code;
    });

    const dropdownHtml = `
        <div class="dropdown teachbook-lang-container">
            <button class="btn btn-sm teachbook-lang-btn dropdown-toggle" 
                    type="button" 
                    id="teachbook-language-menu"
                    data-bs-toggle="dropdown"
                    data-bs-display="static"
                    aria-expanded="false"
                    aria-label="Change Language / Cambiar Idioma">
                <i class="fa-solid fa-language"></i>
                <span class="lang-text">${currentLangCode.toUpperCase()}</span>
            </button>
            <ul class="dropdown-menu teachbook-lang-dropdown" aria-labelledby="teachbook-language-menu">
                ${languages.map(l => {
        // rootPrefix is the relative path to the book root (e.g., "../" from /es/intro.html)
        // So rootPrefix + "en/intro.html" = "../en/intro.html" which resolves correctly
        const targetUrl = rootPrefix + `${l.code}/intro.html`;

        return `
                    <li>
                        <a href="${targetUrl}" class="dropdown-item ${l.code === currentLangCode ? 'active' : ''}">
                            ${l.name}
                        </a>
                    </li>
                    `;
    }).join('')}
            </ul>
        </div>
    `;

    const header = document.querySelector(".article-header-buttons");
    if (header) {
        const div = document.createElement("div");
        div.innerHTML = dropdownHtml.trim();
        const switcherElement = div.firstChild;
        header.prepend(switcherElement);
        setupMobileLanguageDropdown(switcherElement);
    }
}

function injectBookDownloads(languages, rootPrefix) {
    const code = getCurrentPageKey(rootPrefix).split("/")[0];
    const language = languages.find(lang => lang.code === code) || languages[0];
    if (!language?.downloads) return;

    const es = language.code === "es";
    const formats = [
        ["pdf", es ? "Libro completo (PDF)" : "Complete book (PDF)"],
        ["epub", es ? "Libro electrónico (EPUB)" : "Ebook (EPUB)"]
    ].filter(([format]) => language.downloads[format]);
    if (!formats.length) return;

    function appendDownloads(menu, linkClass = "") {
        for (const [format, label] of formats) {
            const item = document.createElement("li");
            const link = document.createElement("a");
            link.className = linkClass;
            link.href = `${rootPrefix}_static/${encodeURIComponent(language.downloads[format])}`;
            link.download = "";
            link.textContent = label;
            item.append(link);
            menu.append(item);
        }
    }

    const headerMenu = document.querySelector(".dropdown-download-buttons .dropdown-menu");
    if (headerMenu) {
        const separator = document.createElement("li");
        separator.innerHTML = '<hr class="dropdown-divider">';
        headerMenu.append(separator);
        appendDownloads(headerMenu, "dropdown-item");
        headerMenu.previousElementSibling?.setAttribute("aria-label", es ? "Descargas" : "Downloads");
    }

    const sidebar = document.querySelector(".bd-sidebar-primary");
    if (sidebar) {
        const menu = document.createElement("details");
        menu.className = "sidebar-book-downloads";
        menu.innerHTML = `<summary><i class="fa-solid fa-download" aria-hidden="true"></i>
            ${es ? "Descargar libro" : "Download book"}</summary><ul></ul>`;
        appendDownloads(menu.querySelector("ul"));
        sidebar.append(menu);
    }
}

async function injectSlidesButton(languages, rootPrefix, debugLog = () => {}) {
    const header = document.querySelector(".article-header-buttons");
    if (!header || document.getElementById("teachbook-slides-btn")) return;

    let manifest;
    try {
        const res = await fetch(rootPrefix + "_static/slides_manifest.json");
        if (!res.ok) {
            debugLog("TeachBook: Slides button disabled (slides_manifest.json not found).");
            return;
        }
        manifest = await res.json();
    } catch (e) {
        debugLog("TeachBook: Slides button disabled (could not load slides manifest).", e);
        return;
    }

    const path = window.location.pathname;
    const langCodes = Array.isArray(manifest.languages) && manifest.languages.length
        ? manifest.languages
        : languages.map(l => l.code);
    let currentLangCode = langCodes[0] || (languages[0] && languages[0].code) || "es";
    langCodes.forEach(code => {
        if (path.includes(`/${code}/`)) currentLangCode = code;
    });

    const currentPage = getCurrentPageKey(rootPrefix);
    const pages = manifest.pages || {};
    const hubs = manifest.hubs || {};
    const targetPath = pages[currentPage] || hubs[currentLangCode];

    if (!targetPath) {
        debugLog(`TeachBook: Slides button disabled (no deck or hub for "${currentPage}").`);
        return;
    }

    const strings = {
        es: { text: "Slides", title: "Abrir diapositivas del tema" },
        en: { text: "Slides", title: "Open chapter slides" }
    };
    const label = strings[currentLangCode] || strings.en;

    const btn = document.createElement("a");
    btn.id = "teachbook-slides-btn";
    btn.className = "btn btn-sm teachbook-slides-btn";
    btn.href = rootPrefix + targetPath;
    btn.title = label.title;
    btn.setAttribute("aria-label", label.title);
    btn.innerHTML = `<i class="fa-solid fa-display"></i><span>${label.text}</span>`;

    header.prepend(btn);
}

function getCurrentPageKey(rootPrefix) {
    const rootUrl = new URL(rootPrefix || ".", window.location.href);
    let rootPath = rootUrl.pathname;
    if (!rootPath.endsWith("/")) rootPath += "/";

    let currentPath = window.location.pathname;
    if (currentPath.startsWith(rootPath)) {
        currentPath = currentPath.slice(rootPath.length);
    } else {
        currentPath = currentPath.replace(/^\/+/, "");
    }

    currentPath = currentPath.replace(/^\/+/, "");
    if (!currentPath || currentPath.endsWith("/")) {
        currentPath += "index.html";
    }

    return decodeURI(currentPath);
}

function setupImageViewer() {
    if (!window.HTMLDialogElement?.prototype.showModal) return;

    const figures = Array.from(document.querySelectorAll(".bd-article img"), source => ({
        source,
        link: source.closest("a")
    })).filter(({ source, link }) => (
        !source.closest("button, [aria-hidden='true']") &&
        (!link || (link.classList.contains("image-reference") && link.href === source.src))
    ));
    if (!figures.length) return;

    const pageLang = getCurrentPageKey(document.documentElement.dataset.content_root).split("/")[0];
    const lang = ["es", "en"].includes(pageLang) ? pageLang : document.documentElement.lang.split("-")[0];
    const labels = lang === "es" ? {
        open: "Ampliar imagen", out: "Reducir", in: "Ampliar", fit: "Ajustar imagen",
        actual: "Tamaño original", close: "Cerrar", error: "No se ha podido cargar la imagen"
    } : {
        open: "Enlarge image", out: "Zoom out", in: "Zoom in", fit: "Fit image",
        actual: "Actual size", close: "Close", error: "Image could not be loaded"
    };

    const dialog = document.createElement("dialog");
    dialog.className = "teachbook-image-viewer";
    dialog.setAttribute("aria-label", labels.open);
    dialog.innerHTML = `
        <div class="image-viewer-toolbar">
            <p class="image-viewer-caption"></p>
            <output class="image-viewer-scale"></output>
        </div>
        <div class="image-viewer-stage" tabindex="0">
            <div class="image-viewer-canvas"><img alt="" draggable="false"></div>
        </div>`;
    document.body.append(dialog);

    const toolbar = dialog.querySelector(".image-viewer-toolbar");
    const stage = dialog.querySelector(".image-viewer-stage");
    const caption = dialog.querySelector(".image-viewer-caption");
    const scaleLabel = dialog.querySelector("output");
    const image = dialog.querySelector("img");
    const maxScale = 8;
    let scale = 1;
    let minScale = 1;
    let isVector = false;
    let drag = null;
    let opener = null;

    function addControl(label, markup, action) {
        const control = document.createElement("button");
        control.type = "button";
        control.title = label;
        control.setAttribute("aria-label", label);
        control.innerHTML = markup;
        control.addEventListener("click", action);
        toolbar.append(control);
        return control;
    }

    function fit() {
        if (!image.naturalWidth || !image.naturalHeight) return;
        // Leave the 16 px padding on either side of the image.
        const fittedScale = Math.min(
            isVector ? maxScale : 1,
            Math.max(1, stage.clientWidth - 32) / image.naturalWidth,
            Math.max(1, stage.clientHeight - 32) / image.naturalHeight
        );
        minScale = Math.min(1, fittedScale);
        fitButton.disabled = false;
        actualButton.disabled = false;
        zoom(fittedScale);
        stage.scrollTo(0, 0);
    }

    function zoom(nextScale) {
        if (!image.complete || !image.naturalWidth) return;
        const stageBounds = stage.getBoundingClientRect();
        const before = image.getBoundingClientRect();
        const midX = stageBounds.left + stage.clientWidth / 2;
        const midY = stageBounds.top + stage.clientHeight / 2;
        const centerX = before.width ? Math.max(0, Math.min(1, (midX - before.left) / before.width)) : 0.5;
        const centerY = before.height ? Math.max(0, Math.min(1, (midY - before.top) / before.height)) : 0.5;

        scale = Math.max(minScale, Math.min(maxScale, nextScale));
        image.style.width = `${image.naturalWidth * scale}px`;
        scaleLabel.textContent = `${Math.round(scale * 100)}%`;
        smaller.disabled = scale <= minScale;
        larger.disabled = scale >= maxScale;

        const after = image.getBoundingClientRect();
        stage.scrollLeft += after.left + centerX * after.width - midX;
        stage.scrollTop += after.top + centerY * after.height - midY;
    }

    const smaller = addControl(labels.out, '<i class="fa-solid fa-minus" aria-hidden="true"></i>', () => zoom(scale / 1.25));
    const larger = addControl(labels.in, '<i class="fa-solid fa-plus" aria-hidden="true"></i>', () => zoom(scale * 1.25));
    const fitButton = addControl(labels.fit, '<i class="fa-solid fa-expand" aria-hidden="true"></i>', fit);
    const actualButton = addControl(labels.actual, "1:1", () => zoom(1));
    const close = addControl(labels.close, '<i class="fa-solid fa-xmark" aria-hidden="true"></i>', () => dialog.close());
    close.autofocus = true;

    function open(source, trigger) {
        if (dialog.open) return;
        const figure = source.closest("figure");
        const figureCaption = figure?.querySelector(".caption-text") || figure?.querySelector("figcaption");
        const url = source.currentSrc || source.src;
        isVector = /\.svg(?:[?#]|$)|^data:image\/svg\+xml[;,]/i.test(url);
        caption.textContent = figureCaption?.textContent.trim() || source.alt;
        image.alt = source.alt;
        image.style.width = "0px";
        scale = 1;
        scaleLabel.textContent = "";
        [smaller, larger, fitButton, actualButton].forEach(control => { control.disabled = true; });

        opener = trigger;
        dialog.showModal();
        document.body.classList.add("teachbook-image-viewer-open");
        image.src = url;
        if (image.complete && image.naturalWidth) fit();
    }

    image.addEventListener("load", () => { if (dialog.open) fit(); });
    image.addEventListener("error", () => { if (dialog.open) caption.textContent = labels.error; });
    figures.forEach(({ source, link }) => {
        const trigger = link || source;
        source.dataset.imageViewer = "";
        if (!trigger.title) trigger.title = labels.open;
        trigger.setAttribute("aria-haspopup", "dialog");
        if (!link) {
            source.tabIndex = 0;
            source.setAttribute("role", "button");
            source.setAttribute("aria-label", source.alt ? `${labels.open} – ${source.alt}` : labels.open);
            source.addEventListener("keydown", event => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    open(source, trigger);
                }
            });
        }
        trigger.addEventListener("click", event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            open(source, trigger);
        });
    });

    dialog.addEventListener("close", () => {
        if (dialog.open) return;
        document.body.classList.remove("teachbook-image-viewer-open");
        image.removeAttribute("src");
        drag = null;
        opener?.focus({ preventScroll: true });
    });
    dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener("keydown", event => {
        if (!["+", "=", "-"].includes(event.key) || event.ctrlKey || event.metaKey || event.altKey) return;
        event.preventDefault();
        zoom(event.key === "-" ? scale / 1.25 : scale * 1.25);
    });
    stage.addEventListener("wheel", event => {
        if (event.ctrlKey || event.metaKey || !event.deltaY) return;
        event.preventDefault();
        zoom(event.deltaY < 0 ? scale * 1.15 : scale / 1.15);
    }, { passive: false });
    stage.addEventListener("dblclick", () => scale === 1 ? fit() : zoom(1));
    stage.addEventListener("pointerdown", event => {
        if (event.pointerType === "touch" || event.button !== 0 || !event.isPrimary) return;
        drag = {
            pointer: event.pointerId, x: event.clientX, y: event.clientY,
            left: stage.scrollLeft, top: stage.scrollTop
        };
        stage.setPointerCapture(event.pointerId);
    });
    stage.addEventListener("pointermove", event => {
        if (drag?.pointer !== event.pointerId) return;
        stage.scrollLeft = drag.left + drag.x - event.clientX;
        stage.scrollTop = drag.top + drag.y - event.clientY;
    });
    stage.addEventListener("lostpointercapture", () => { drag = null; });
    window.addEventListener("resize", () => { if (dialog.open) fit(); });
}


// --- Botón «Abrir en Colab» y caja «Python interactivo» al inicio de cada notebook ---
// El código se ejecuta en el navegador con Thebe Lite + Pyodide (sin servidor).
// Thebe y Thebe Lite se sirven desde _static/thebe/ (el worker de Pyodide debe
// estar en el mismo dominio que el libro).
(function () {
    // Paquetes que se instalan al activar si el código de la página los necesita.
    const PACKAGE_RULES = [
        [/^\s*(import|from)\s+seaborn\b/m, "seaborn"],
        [/^\s*(import|from)\s+plotly\b/m, "plotly"],
        [/^\s*(import|from)\s+plotly\b/m, "nbformat"], // fig.show() en el notebook
        [/^\s*(import|from)\s+requests\b/m, "requests"],
        [/^\s*(import|from)\s+joblib\b/m, "joblib"],
        [/parquet/, "fastparquet"],
        [/\.plot\b|matplotlib/, "matplotlib"],
    ];
    // Librerías que no existen para Pyodide: sus celdas solo funcionan en Colab o en local.
    const UNSUPPORTED = ["pyreadstat", "streamlit"];
    const HIDDEN_DIRS = [".ipython", ".matplotlib", ".cache", ".local", ".config"];

    const customScript = document.querySelector('script[src*="custom.js"]');
    const STATIC_URL = customScript ? customScript.src.replace(/custom\.js.*$/, "") : "_static/";
    const THEBE_URL = STATIC_URL + "thebe/thebe/";
    const THEBE_LITE_URL = STATIC_URL + "thebe/thebe-lite/";
    // Copia de los ficheros de ppy-analisis-social que usan los notebooks
    // (book/_static_extra/asignatura/). Al activar se copian al navegador los
    // ficheros datos/... y sesiones/... que cite la página, más datos/ORIGEN.md,
    // que la celda de preparación usa para reconocer la carpeta de la asignatura.
    const DATA_BASE_URL = STATIC_URL + "asignatura/";

    let state = "idle"; // idle | loading | ready | error
    let preloaded = new Set();
    let pageCode = "";

    function loadScript(src) {
        return new Promise(function (resolve, reject) {
            const el = document.createElement("script");
            el.src = src;
            el.onload = resolve;
            el.onerror = function () { reject(new Error("No se pudo cargar " + src)); };
            document.head.appendChild(el);
        });
    }

    function loadCss(href) {
        const el = document.createElement("link");
        el.rel = "stylesheet";
        el.href = href;
        document.head.appendChild(el);
    }

    function codeCells() {
        return Array.from(document.querySelectorAll("div.cell"))
            .filter(function (cell) { return cell.querySelector(":scope > .cell_input pre"); });
    }

    // Marca cada celda y le da exactamente una salida (Thebe empareja entrada/salida por orden).
    function markCells() {
        codeCells().forEach(function (cell) {
            const pre = cell.querySelector(":scope > .cell_input pre");
            pre.setAttribute("data-executable", "true");
            let out = cell.querySelector(":scope > .cell_output");
            if (!out) {
                out = document.createElement("div");
                out.className = "cell_output thebe-new-output";
                cell.querySelector(":scope > .cell_input").insertAdjacentElement("afterend", out);
            }
            out.setAttribute("data-output", "true");
        });
    }

    function pageSource() {
        return codeCells().map(function (cell) {
            return cell.querySelector(":scope > .cell_input pre").textContent;
        }).join("\n");
    }

    // Ejecuta código Python oculto en el kernel y devuelve stdout (lanza error si falla).
    async function runHidden(code) {
        const kernel = window.thebe.session.kernel;
        let stdout = "";
        let error = null;
        const future = kernel.requestExecute({ code: code, silent: false, store_history: false });
        future.onIOPub = function (msg) {
            const c = msg.content;
            if (msg.header.msg_type === "stream" && c.name === "stdout") stdout += c.text;
            if (msg.header.msg_type === "error") error = c.ename + ": " + c.evalue;
        };
        await future.done;
        if (error) throw new Error(error);
        return stdout;
    }

    // Instala paquetes, activa las peticiones HTTP y copia los datos que usa la página.
    async function preparePython() {
        const source = pageCode;
        const pkgs = PACKAGE_RULES
            .filter(function (rule) { return rule[0].test(source); })
            .map(function (rule) { return rule[1]; });
        const dataFiles = Array.from(new Set(
            ["datos/ORIGEN.md"].concat(source.match(/(?:datos|sesiones)\/[\w\-./]+\.\w+/g) || [])
        ));

        const py = [
            "import os, json, piplite",
            "for _p in " + JSON.stringify(["pyodide-http"].concat(pkgs)) + ":",
            "    try:",
            "        await piplite.install(_p)",
            "    except Exception as _e:",
            "        print('AVISO: no se pudo instalar', _p)",
            "try:",
            "    import pyodide_http; pyodide_http.patch_all()",
            "except Exception:",
            "    pass",
            "import re",
            "from pyodide.http import pyfetch",
            "_ok = []",
            "_cola = " + JSON.stringify(dataFiles),
            "while _cola:",
            "    _f = _cola.pop(0)",
            "    if _f in _ok:",
            "        continue",
            "    try:",
            "        _r = await pyfetch(" + JSON.stringify(DATA_BASE_URL) + " + _f)",
            "        if not _r.ok:",
            "            continue",
            "        _b = await _r.bytes()",
            "        os.makedirs(os.path.dirname(_f), exist_ok=True)",
            "        with open(_f, 'wb') as _h:",
            "            _h.write(_b)",
            "        _ok.append(_f)",
            "        if _f.endswith('.py'):",  // un módulo puede leer otros datos
            "            _cola += re.findall(r'datos/[\\w\\-.]+\\.\\w+', _b.decode('utf-8', 'ignore'))",
            "    except Exception:",
            "        pass",
            "print('__TB__' + json.dumps(_ok))",
        ].join("\n");
        const out = await runHidden(py);
        const m = out.match(/__TB__(.*)/);
        preloaded = new Set(m ? JSON.parse(m[1]) : []);
    }

    async function activate(box) {
        if (state !== "idle") return;
        state = "loading";
        const btn = box.querySelector(".pyi-activate");
        const status = box.querySelector(".pyi-status");
        btn.disabled = true;
        btn.textContent = "Cargando Python en el navegador…";
        try {
            loadCss(THEBE_URL + "thebe.css");
            await loadScript(THEBE_LITE_URL + "thebe-lite.min.js");
            await loadScript(THEBE_URL + "index.js");
            pageCode = pageSource(); // antes de que Thebe sustituya las celdas por editores
            markCells();
            status.textContent = "Descargando Python y los paquetes (solo la primera vez tarda más)…";
            await window.thebe.bootstrap({
                useBinder: false,
                useJupyterLite: true,
                requestKernel: true,
                mountActivateWidget: false,
                mountStatusWidget: false,
                codeMirrorConfig: { theme: "default", lineNumbers: true },
            });
            status.textContent = "Preparando datos y paquetes de esta página…";
            await preparePython();
            state = "ready";
            btn.textContent = "▶ Código activo: usa los botones de cada celda";
            btn.classList.add("pyi-ready");
            box.querySelector(".pyi-download").disabled = false;
            status.textContent = "";
        } catch (err) {
            state = "error";
            console.error(err);
            btn.textContent = "No se pudo activar Python";
            status.textContent = "Recarga la página e inténtalo de nuevo. Detalle: " + err.message;
        }
    }

    async function downloadFiles(box) {
        const status = box.querySelector(".pyi-status");
        status.textContent = "Preparando ficheros…";
        const py = [
            "import os, io, json, zipfile, base64",
            "_skip = set(" + JSON.stringify(HIDDEN_DIRS) + ")",
            "_pre = set(" + JSON.stringify(Array.from(preloaded)) + ")",
            "_buf = io.BytesIO(); _n = 0",
            "with zipfile.ZipFile(_buf, 'w', zipfile.ZIP_DEFLATED) as _z:",
            "    for _root, _dirs, _files in os.walk('.'):",
            "        _dirs[:] = [d for d in _dirs if d not in _skip]",
            "        for _f in _files:",
            "            _path = os.path.normpath(os.path.join(_root, _f))",
            "            if _path in _pre:",
            "                continue",
            "            _z.write(_path); _n += 1",
            "print('__TB__' + json.dumps([_n, base64.b64encode(_buf.getvalue()).decode()]))",
        ].join("\n");
        try {
            const out = await runHidden(py);
            const data = JSON.parse(out.match(/__TB__(.*)/)[1]);
            if (data[0] === 0) {
                status.textContent = "Todavía no se ha generado ningún fichero en esta página.";
                return;
            }
            const bytes = Uint8Array.from(atob(data[1]), function (ch) { return ch.charCodeAt(0); });
            const url = URL.createObjectURL(new Blob([bytes], { type: "application/zip" }));
            const a = document.createElement("a");
            a.href = url;
            a.download = "ficheros_generados.zip";
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
            status.textContent = data[0] + " fichero(s) descargado(s) en ficheros_generados.zip.";
        } catch (err) {
            console.error(err);
            status.textContent = "No se pudieron descargar los ficheros: " + err.message;
        }
    }

    function buildBox() {
        const box = document.createElement("div");
        box.className = "admonition note python-interactivo";
        box.innerHTML =
            '<p class="admonition-title">Python interactivo</p>' +
            "<p>Se ejecuta localmente en el navegador con Thebe Lite y Pyodide; la primera " +
            "activación descarga el entorno Python y los paquetes auxiliares.</p>" +
            '<div class="pyi-buttons">' +
            '<button type="button" class="pyi-btn pyi-activate">▶ Activar Python interactivo</button>' +
            '<button type="button" class="pyi-btn pyi-download" disabled>Descargar ficheros generados</button>' +
            "</div>" +
            '<p class="pyi-status" aria-live="polite"></p>';
        const missing = UNSUPPORTED.filter(function (lib) {
            return new RegExp("^\\s*(import|from)\\s+" + lib + "\\b", "m").test(pageSource());
        });
        if (missing.length) {
            const note = document.createElement("p");
            note.className = "pyi-note";
            note.textContent = "Las celdas que usan " + missing.join(" y ") +
                " no funcionan en el navegador: para ellas usa «Abrir en Colab».";
            box.insertBefore(note, box.querySelector(".pyi-buttons"));
        }
        box.querySelector(".pyi-activate").addEventListener("click", function () { activate(box); });
        box.querySelector(".pyi-download").addEventListener("click", function () { downloadFiles(box); });
        return box;
    }

    document.addEventListener("DOMContentLoaded", function () {
        // Primer h1 visible (la cabecera .onlyprint solo se muestra al imprimir).
        const title = Array.from(document.querySelectorAll("article.bd-article h1, main h1"))
            .find(function (h) { return !h.closest(".onlyprint"); });
        if (!title) return;
        let anchor = title;

        const colab = document.querySelector('.dropdown-launch-buttons a[href*="colab.research.google.com"]');
        if (colab) {
            const bar = document.createElement("div");
            bar.className = "notebook-run-bar";
            const link = document.createElement("a");
            link.className = "notebook-run-btn notebook-run-colab";
            link.href = colab.href;
            link.target = "_blank";
            link.rel = "noopener";
            const icon = colab.querySelector("img");
            if (icon) {
                const img = document.createElement("img");
                img.src = icon.src;
                img.alt = "";
                link.appendChild(img);
            }
            link.appendChild(document.createTextNode("Abrir en Colab"));
            bar.appendChild(link);
            anchor.insertAdjacentElement("afterend", bar);
            anchor = bar;
        }

        if (codeCells().length > 0) {
            anchor.insertAdjacentElement("afterend", buildBox());
        }
    });
})();
