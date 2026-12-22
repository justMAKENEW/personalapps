(function () {
  "use strict";

  /* Minimal monochrome SVG monogram icons (no emoji) */
  const ICONS = {
    path: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8.2 18h2.6a3.2 3.2 0 0 0 3.2-3.2V9.2A3.2 3.2 0 0 1 17.2 6"/></svg>',
    lines: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><line x1="5" y1="7" x2="19" y2="7"/><line x1="5" y1="12" x2="15" y2="12"/><line x1="5" y1="17" x2="11" y2="17"/><line x1="15.5" y1="15.5" x2="15.5" y2="18.5"/></svg>',
    home: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 11.2L12 5l7.5 6.2"/><path d="M7 10v8.5h10V10"/><line x1="12" y1="18.5" x2="12" y2="14.5"/></svg>',
    exchange: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9h12l-3-3"/><path d="M18 15H6l3 3"/></svg>',
    timer: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="6.8"/><line x1="9.5" y1="3.8" x2="14.5" y2="3.8"/><line x1="12" y1="13" x2="15.2" y2="9.8"/></svg>',
    default: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="3.5"/><circle cx="12" cy="12" r="2.2"/></svg>'
  };

  /* Fallback dataset so the page works identically when opened without fetch */
  const FALLBACK_DATA = {
    hub: {
      brand: "Studio Archive",
      subtitle: "Google Play 정식 출시 전, 테스트 중인 안드로이드 앱을 미리 배포하고 변경 이력을 관리하는 아카이브입니다.",
      isSampleData: true,
      sampleNotice: "현재 표시된 목록은 레이아웃 확인용 예시 데이터입니다. apps.json 파일을 수정해 실제 앱으로 교체하세요.",
      githubUrl: "https://github.com/YOUR_USERNAME/app-hub",
      updatedAt: "2026-12-22"
    },
    apps: []
  };

  const state = {
    data: null,
    selectedCategory: "전체",
    query: "",
    activeAppId: null
  };

  let lastFocusedEl = null;
  let toastTimer = null;

  const els = {
    brandName: document.getElementById("brand-name"),
    heroSubtitle: document.getElementById("hero-subtitle"),
    sampleBanner: document.getElementById("sample-banner"),
    sampleNotice: document.getElementById("sample-notice"),
    searchWrap: document.getElementById("search-wrap"),
    searchInput: document.getElementById("search-input"),
    searchClear: document.getElementById("search-clear"),
    themeToggle: document.getElementById("theme-toggle"),
    themeIcon: document.getElementById("theme-icon"),
    filterTabs: document.getElementById("filter-tabs"),
    resultCount: document.getElementById("result-count"),
    spotlightSection: document.getElementById("spotlight-section"),
    spotlightMount: document.getElementById("spotlight-mount"),
    directoryHeader: document.getElementById("directory-header"),
    directoryList: document.getElementById("directory-list"),
    backdrop: document.getElementById("sheet-backdrop"),
    sheet: document.getElementById("detail-sheet"),
    sheetClose: document.getElementById("sheet-close"),
    sheetBody: document.getElementById("sheet-body"),
    footerGithubLink: document.getElementById("footer-github-link"),
    footerUpdated: document.getElementById("footer-updated"),
    toast: document.getElementById("toast")
  };

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getIconSvg(name) {
    return ICONS[name] || ICONS.default;
  }

  function showToast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      els.toast.classList.remove("is-visible");
    }, 2200);
  }

  function getSavedTheme() {
    try {
      return window.localStorage.getItem("app-hub-theme");
    } catch (_) {
      return null;
    }
  }

  function saveTheme(theme) {
    try {
      window.localStorage.setItem("app-hub-theme", theme);
    } catch (_) {
      /* ignore storage restrictions */
    }
  }

  function applyTheme(theme) {
    const resolved = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", resolved);
    if (els.themeToggle) {
      els.themeToggle.setAttribute(
        "aria-label",
        resolved === "dark" ? "라이트 모드로 전환" : "다크 모드로 전환"
      );
      els.themeToggle.setAttribute(
        "title",
        resolved === "dark" ? "라이트 모드" : "다크 모드"
      );
    }
    if (els.themeIcon) {
      els.themeIcon.innerHTML =
        resolved === "dark"
          ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><line x1="12" y1="2.5" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="21.5"/><line x1="4.93" y1="4.93" x2="6.7" y2="6.7"/><line x1="17.3" y1="17.3" x2="19.07" y2="19.07"/><line x1="2.5" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="21.5" y2="12"/><line x1="4.93" y1="19.07" x2="6.7" y2="17.3"/><line x1="17.3" y1="6.7" x2="19.07" y2="4.93"/></svg>'
          : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a7.2 7.2 0 1 0 10.7 10.7Z"/></svg>';
    }
  }

  function initTheme() {
    const saved = getSavedTheme();
    if (saved === "dark" || saved === "light") {
      applyTheme(saved);
      return;
    }
    const prefersDark =
      window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(prefersDark ? "dark" : "light");
  }

  function getCategories(apps) {
    const seen = new Set();
    const list = ["전체"];
    apps.forEach((app) => {
      if (app.category && !seen.has(app.category)) {
        seen.add(app.category);
        list.push(app.category);
      }
    });
    return list;
  }

  function getFilteredApps() {
    const apps = (state.data && state.data.apps) || [];
    const q = state.query.trim().toLowerCase();
    return apps.filter((app) => {
      const matchCat =
        state.selectedCategory === "전체" || app.category === state.selectedCategory;
      if (!matchCat) return false;
      if (!q) return true;
      const haystack = [
        app.name,
        app.category,
        app.tagline,
        app.description,
        app.status,
        app.version
      ]
        .join(" ")
        .toLowerCase();
      return haystack.indexOf(q) !== -1;
    });
  }

  function renderHeaderAndFooter() {
    const hub = (state.data && state.data.hub) || FALLBACK_DATA.hub;
    if (els.brandName) els.brandName.textContent = hub.brand;
    if (els.heroSubtitle) els.heroSubtitle.textContent = hub.subtitle;
    if (els.sampleBanner && els.sampleNotice) {
      if (hub.isSampleData) {
        els.sampleBanner.style.display = "inline-flex";
        els.sampleNotice.textContent = hub.sampleNotice;
      } else {
        els.sampleBanner.style.display = "none";
      }
    }
    if (els.footerGithubLink && hub.githubUrl) {
      els.footerGithubLink.href = hub.githubUrl;
    }
    if (els.footerUpdated && hub.updatedAt) {
      els.footerUpdated.textContent = "최근 갱신 " + hub.updatedAt;
    }
  }

  function renderFilterTabs() {
    const apps = (state.data && state.data.apps) || [];
    const categories = getCategories(apps);
    els.filterTabs.innerHTML = categories
      .map((cat) => {
        const isActive = cat === state.selectedCategory;
        return (
          '<button type="button" class="filter-tab" data-category="' +
          escapeHtml(cat) +
          '" aria-pressed="' +
          (isActive ? "true" : "false") +
          '">' +
          escapeHtml(cat) +
          "</button>"
        );
      })
      .join("");
  }

  function renderSpotlight(featuredApp, showSpotlight) {
    if (!showSpotlight || !featuredApp) {
      els.spotlightSection.style.display = "none";
      els.spotlightMount.innerHTML = "";
      return;
    }

    els.spotlightSection.style.display = "";
    const highlights = (featuredApp.highlights || [])
      .map((item) => "<li>" + escapeHtml(item) + "</li>")
      .join("");

    els.spotlightMount.innerHTML =
      '<article class="spotlight-card">' +
      '  <div>' +
      '    <div class="spotlight-top">' +
      '      <div class="app-icon app-icon--lg">' +
      getIconSvg(featuredApp.icon) +
      "      </div>" +
      '      <div class="spotlight-title-group">' +
      '        <div class="spotlight-kicker">' +
      escapeHtml(featuredApp.category) +
      " · " +
      escapeHtml(featuredApp.status) +
      "</div>" +
      '        <h2 class="spotlight-title">' +
      escapeHtml(featuredApp.name) +
      "</h2>" +
      "      </div>" +
      "    </div>" +
      '    <p class="spotlight-tagline">' +
      escapeHtml(featuredApp.tagline) +
      "</p>" +
      '    <p class="spotlight-desc">' +
      escapeHtml(featuredApp.description) +
      "</p>" +
      '    <div class="spotlight-actions">' +
      '      <button type="button" class="btn btn-primary" data-open-app="' +
      escapeHtml(featuredApp.id) +
      '">상세 정보 및 APK 받기</button>' +
      '      <a class="btn btn-secondary" href="' +
      escapeHtml(featuredApp.downloadUrl) +
      '" target="_blank" rel="noopener noreferrer">GitHub Releases</a>' +
      "    </div>" +
      "  </div>" +
      '  <div class="spotlight-meta">' +
      '    <dl class="spotlight-specs">' +
      '      <div class="spec-item"><dt>현재 버전</dt><dd class="tabular">v' +
      escapeHtml(featuredApp.version) +
      "</dd></div>" +
      '      <div class="spec-item"><dt>배포일</dt><dd class="tabular">' +
      escapeHtml(featuredApp.releaseDate) +
      "</dd></div>" +
      '      <div class="spec-item"><dt>파일 크기</dt><dd class="tabular">' +
      escapeHtml(featuredApp.size) +
      "</dd></div>" +
      '      <div class="spec-item"><dt>지원 환경</dt><dd class="tabular">' +
      escapeHtml(featuredApp.minAndroid) +
      "</dd></div>" +
      "    </dl>" +
      (highlights
        ? '<ul class="spotlight-highlights">' + highlights + "</ul>"
        : "") +
      "  </div>" +
      "</article>";
  }

  function renderDirectory(apps) {
    if (apps.length === 0) {
      els.directoryHeader.style.display = "none";
      els.directoryList.innerHTML =
        '<div class="empty-state">' +
        '  <p class="empty-title">일치하는 앱이 없습니다</p>' +
        '  <p class="empty-desc">검색어를 지우거나 다른 카테고리를 선택해 보세요.</p>' +
        '  <button type="button" class="btn btn-secondary" id="reset-filters-btn">필터 초기화</button>' +
        "</div>";
      return;
    }

    els.directoryHeader.style.display = "";
    els.directoryList.innerHTML = apps
      .map(
        (app) =>
          '<button type="button" class="directory-row" data-open-app="' +
          escapeHtml(app.id) +
          '">' +
          '  <div class="row-main">' +
          '    <div class="app-icon app-icon--md">' +
          getIconSvg(app.icon) +
          "    </div>" +
          '    <div class="row-text">' +
          '      <div class="row-title-line">' +
          '        <span class="row-name">' +
          escapeHtml(app.name) +
          "</span>" +
          '        <span class="row-category">' +
          escapeHtml(app.category) +
          "</span>" +
          "      </div>" +
          '      <p class="row-tagline">' +
          escapeHtml(app.tagline) +
          "</p>" +
          '      <div class="row-meta-mobile tabular">' +
          "        <span>v" +
          escapeHtml(app.version) +
          "</span>" +
          "        <span>·</span>" +
          "        <span>" +
          escapeHtml(app.size) +
          "</span>" +
          "        <span>·</span>" +
          "        <span>" +
          escapeHtml(app.status) +
          "</span>" +
          "      </div>" +
          "    </div>" +
          "  </div>" +
          '  <div class="row-cell"><span class="status-label">' +
          escapeHtml(app.status) +
          "</span></div>" +
          '  <div class="row-cell tabular">' +
          escapeHtml(app.releaseDate) +
          "</div>" +
          '  <div class="row-cell tabular">v' +
          escapeHtml(app.version) +
          "</div>" +
          '  <div class="row-cell row-cell--action">' +
          '    <span class="row-action-text">상세' +
          '      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>' +
          "    </span>" +
          "  </div>" +
          "</button>"
      )
      .join("");
  }

  function render() {
    const allApps = (state.data && state.data.apps) || [];
    const filtered = getFilteredApps();
    const isDefaultView =
      state.selectedCategory === "전체" && state.query.trim() === "";
    const featuredApp =
      allApps.find((app) => app.featured) || allApps[0] || null;

    renderFilterTabs();
    renderSpotlight(featuredApp, isDefaultView);

    const directoryApps =
      isDefaultView && featuredApp
        ? filtered.filter((app) => app.id !== featuredApp.id)
        : filtered;

    renderDirectory(directoryApps);

    if (els.resultCount) {
      els.resultCount.textContent = "총 " + filtered.length + "개 앱";
    }
  }

  function openSheet(appId) {
    const apps = (state.data && state.data.apps) || [];
    const app = apps.find((item) => item.id === appId);
    if (!app) return;

    state.activeAppId = appId;
    lastFocusedEl = document.activeElement;

    const notesHtml = (app.releaseNotes || [])
      .map(
        (entry) =>
          '<div class="release-entry">' +
          '  <div class="release-entry-head">' +
          '    <span class="release-version tabular">v' +
          escapeHtml(entry.version) +
          "</span>" +
          '    <span class="release-date tabular">' +
          escapeHtml(entry.date) +
          "</span>" +
          "  </div>" +
          '  <ul class="release-changes">' +
          (entry.changes || [])
            .map((line) => "<li>" + escapeHtml(line) + "</li>")
            .join("") +
          "  </ul>" +
          "</div>"
      )
      .join("");

    els.sheetBody.innerHTML =
      '<div class="sheet-hero">' +
      '  <div class="app-icon app-icon--lg">' +
      getIconSvg(app.icon) +
      "  </div>" +
      '  <div class="sheet-title-wrap">' +
      '    <h2 id="sheet-title" class="sheet-title">' +
      escapeHtml(app.name) +
      "</h2>" +
      '    <div class="sheet-subline">' +
      "      <span>" +
      escapeHtml(app.category) +
      "</span>" +
      "      <span>·</span>" +
      '      <span class="status-label">' +
      escapeHtml(app.status) +
      "</span>" +
      "    </div>" +
      "  </div>" +
      "</div>" +
      '<p class="sheet-tagline">' +
      escapeHtml(app.tagline) +
      "</p>" +
      '<p class="sheet-desc">' +
      escapeHtml(app.description) +
      "</p>" +
      '<div class="sheet-cta-row">' +
      '  <a class="btn btn-primary" href="' +
      escapeHtml(app.downloadUrl) +
      '" target="_blank" rel="noopener noreferrer">' +
      '    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>' +
      "    <span>APK 다운로드 (GitHub Releases)</span>" +
      "  </a>" +
      '  <button type="button" class="btn btn-secondary" data-copy-link="' +
      escapeHtml(app.downloadUrl) +
      '">링크 복사</button>' +
      "</div>" +
      '<section class="sheet-section">' +
      '  <h3 class="sheet-section-title">호환성 및 배포 정보</h3>' +
      '  <dl class="compat-grid">' +
      '    <div><dt>버전</dt><dd class="tabular">v' +
      escapeHtml(app.version) +
      "</dd></div>" +
      '    <div><dt>최근 배포일</dt><dd class="tabular">' +
      escapeHtml(app.releaseDate) +
      "</dd></div>" +
      '    <div><dt>파일 크기</dt><dd class="tabular">' +
      escapeHtml(app.size) +
      "</dd></div>" +
      '    <div><dt>최소 요구 사항</dt><dd class="tabular">' +
      escapeHtml(app.minAndroid) +
      "</dd></div>" +
      "  </dl>" +
      "</section>" +
      '<section class="sheet-section">' +
      '  <h3 class="sheet-section-title">업데이트 내역</h3>' +
      '  <div class="release-list">' +
      (notesHtml || '<p class="sheet-desc">등록된 변경 내역이 없습니다.</p>') +
      "  </div>" +
      "</section>" +
      '<section class="sheet-section">' +
      '  <details class="install-guide">' +
      "    <summary>" +
      "      <span>Android APK 설치 안내</span>" +
      '      <span class="install-chevron"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg></span>' +
      "    </summary>" +
      '    <ol class="install-steps">' +
      "      <li>위 버튼으로 GitHub Releases 페이지에서 최신 <code>.apk</code> 파일을 내려받습니다.</li>" +
      "      <li>파일을 실행한 뒤 <strong>출처를 알 수 없는 앱 설치</strong> 안내가 나오면 브라우저 또는 파일 관리자 권한을 허용합니다.</li>" +
      "      <li>설치가 끝나면 보안을 위해 방금 허용한 권한을 다시 해제할 수 있습니다.</li>" +
      "      <li>Google Play 정식 출시 후에는 기존 테스트 버전을 삭제하고 스토어에서 설치하는 것을 권장합니다.</li>" +
      "    </ol>" +
      "  </details>" +
      "</section>";

    els.backdrop.classList.add("is-open");
    els.sheet.classList.add("is-open");
    els.sheet.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    els.sheetClose.focus();
  }

  function closeSheet() {
    if (!state.activeAppId) return;
    state.activeAppId = null;
    els.backdrop.classList.remove("is-open");
    els.sheet.classList.remove("is-open");
    els.sheet.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => showToast("다운로드 링크를 복사했습니다."))
        .catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand("copy");
      showToast("다운로드 링크를 복사했습니다.");
    } catch (_) {
      showToast("복사에 실패했습니다.");
    }
    document.body.removeChild(area);
  }

  function bindEvents() {
    els.themeToggle.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme");
      const next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      saveTheme(next);
    });

    els.searchInput.addEventListener("input", (event) => {
      state.query = event.target.value;
      els.searchWrap.classList.toggle("has-value", state.query.length > 0);
      render();
    });

    els.searchClear.addEventListener("click", () => {
      state.query = "";
      els.searchInput.value = "";
      els.searchWrap.classList.remove("has-value");
      els.searchInput.focus();
      render();
    });

    els.filterTabs.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-category]");
      if (!btn) return;
      state.selectedCategory = btn.getAttribute("data-category");
      render();
    });

    document.addEventListener("click", (event) => {
      const openBtn = event.target.closest("[data-open-app]");
      if (openBtn) {
        openSheet(openBtn.getAttribute("data-open-app"));
        return;
      }

      const copyBtn = event.target.closest("[data-copy-link]");
      if (copyBtn) {
        copyText(copyBtn.getAttribute("data-copy-link"));
        return;
      }

      if (event.target.id === "reset-filters-btn") {
        state.selectedCategory = "전체";
        state.query = "";
        els.searchInput.value = "";
        els.searchWrap.classList.remove("has-value");
        render();
      }
    });

    els.sheetClose.addEventListener("click", closeSheet);
    els.backdrop.addEventListener("click", closeSheet);

    document.addEventListener("keydown", (event) => {
      const tag = event.target && event.target.tagName;
      const inInput = tag === "INPUT" || tag === "TEXTAREA";

      if (event.key === "Escape") {
        if (state.activeAppId) {
          closeSheet();
        } else if (document.activeElement === els.searchInput && state.query) {
          state.query = "";
          els.searchInput.value = "";
          els.searchWrap.classList.remove("has-value");
          render();
        } else if (document.activeElement === els.searchInput) {
          els.searchInput.blur();
        }
        return;
      }

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        els.searchInput.focus();
        els.searchInput.select();
        return;
      }

      if (event.key === "/" && !inInput && !state.activeAppId) {
        event.preventDefault();
        els.searchInput.focus();
      }
    });
  }

  async function loadData() {
    try {
      const res = await fetch("./apps.json", { cache: "no-store" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const parsed = await res.json();
      if (!parsed || !Array.isArray(parsed.apps)) {
        throw new Error("Invalid apps.json format");
      }
      return parsed;
    } catch (_) {
      return FALLBACK_DATA;
    }
  }

  async function init() {
    initTheme();
    bindEvents();
    state.data = await loadData();
    renderHeaderAndFooter();
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
