(() => {
  const endpoint = "https://api.github.com/users/binary67890/repos";
  const grid = document.querySelector("#github-repositories");
  const status = document.querySelector("#projects-status");
  const retry = document.querySelector("#projects-retry");
  const filters = document.querySelector("#project-filters");
  const state = { status: "loading", repositories: [], selectedLanguage: "", error: "" };
  const dateFormat = new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul" });

  // GitHub가 다음 페이지를 안내할 때만 같은 API에서 다음 100개를 요청합니다.
  async function fetchRepositories() {
    const rows = [];
    let page = 1;
    while (true) {
      const response = await fetch(
        `${endpoint}?per_page=100&page=${page}&sort=updated&direction=desc`,
        { method: "GET" }
      );
      if (!response.ok) {
        const error = new Error();
        error.status = response.status;
        throw error;
      }
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error();
      rows.push(...data);
      const links = response.headers.get("Link") || "";
      if (!data.length || !links.includes('rel="next"')) return rows;
      page += 1;
    }
  }

  // 상대 경로나 스크립트 주소는 링크로 만들지 않습니다.
  function safeUrl(value) {
    if (typeof value !== "string" || !/^https?:\/\//i.test(value.trim())) return null;
    try {
      const url = new URL(value);
      return url.username || url.password ? null : url.href;
    } catch {
      return null;
    }
  }

  // API 필드에서 카드에 필요한 값만 추리고 누락된 정보를 보완합니다.
  const toProject = ({ name, description, language, html_url, homepage,
    stargazers_count, updated_at }) => ({
    name,
    description: description?.trim() || "등록된 설명이 없습니다.",
    language: language?.trim() || "미지정",
    repository: safeUrl(html_url),
    homepage: safeUrl(homepage),
    stars: stargazers_count ?? 0,
    updated: Date.parse(updated_at) || 0
  });

  function element(tag, text) {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  }

  // 외부 문자열은 텍스트로만 표시하고 검증된 링크에만 href를 부여합니다.
  function createCard(project) {
    const { name, description, language, stars, updated, repository, homepage } = project;
    const card = document.createElement("article");
    const date = updated ? dateFormat.format(updated) : "미지정";
    const metadata = document.createElement("p");
    metadata.className = "repository-meta";
    const languageTag = element("span", language);
    languageTag.className = "repository-language";
    metadata.append(languageTag, element("span", `Star ${stars}`), element("span", `최근 업데이트 ${date}`));
    card.append(
      element("h4", name),
      element("p", description),
      metadata
    );

    const links = document.createElement("div");
    links.className = "repository-links";
    [[repository, "GitHub 저장소"], [homepage, "프로젝트 실행"]].forEach(([url, label]) => {
      if (!url) return;
      const link = element("a", label);
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.setAttribute("aria-label", `${label} · ${name} (새 탭)`);
      links.append(link);
    });
    if (links.childElementCount) card.append(links);
    return card;
  }

  // 빈 문자열은 전체를 뜻합니다. filter는 원본의 최신순을 그대로 유지합니다.
  function filteredRepositories() {
    const { repositories, selectedLanguage } = state;
    if (!selectedLanguage) return repositories;
    return repositories.filter(({ language }) => language === selectedLanguage);
  }

  function selectLanguage(language) {
    if (state.status !== "success" || state.selectedLanguage === language) return;
    state.selectedLanguage = language;
    renderProjects();
  }

  // 목록을 새로 받은 경우에만 버튼을 만들어 선택 후에도 포커스를 유지합니다.
  function buildFilters() {
    const languages = new Set(state.repositories.map(({ language }) => language));
    if (!languages.has(state.selectedLanguage)) state.selectedLanguage = "";

    const counts = new Map();
    state.repositories.forEach(({ language }) => {
      counts.set(language, (counts.get(language) ?? 0) + 1);
    });

    filters.replaceChildren();
    if (!languages.size) return;
    ["", ...languages].forEach((language) => {
      const count = language ? counts.get(language) : state.repositories.length;
      const button = element("button", `${language || "전체"} (${count})`);
      button.type = "button";
      button.value = language;
      button.setAttribute("aria-controls", grid.id);
      button.addEventListener("click", () => selectLanguage(language));
      filters.append(button);
    });
  }

  // 상태 안내는 갱신 중인 카드 영역 밖에서 스크린 리더에 전달합니다.
  function renderProjects() {
    const { status: phase, repositories, error } = state;
    const visible = phase === "success" ? filteredRepositories() : [];
    filters.hidden = phase !== "success";
    filters.querySelectorAll("button").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.value === state.selectedLanguage));
    });

    const messages = {
      loading: "프로젝트를 불러오는 중입니다.",
      success: visible.length
        ? `${state.selectedLanguage || "전체"} · 공개 저장소 ${repositories.length}개 중 ${visible.length}개 표시 · 최근 업데이트순`
        : `공개 저장소 ${repositories.length}개 중 선택한 언어에 해당하는 저장소가 없습니다.`,
      empty: "등록된 공개 저장소가 없습니다.",
      error
    };
    status.textContent = messages[phase];
    retry.hidden = phase !== "error";
    grid.replaceChildren(...visible.map(createCard));
    grid.setAttribute("aria-busy", String(phase === "loading"));
  }

  function errorMessage(code) {
    if (code === 403 || code === 429) {
      return "GitHub API 요청 한도에 도달했을 수 있습니다. 잠시 후 다시 시도해 주세요.";
    }
    if (code === 404) return "GitHub 사용자 또는 저장소 목록을 찾을 수 없습니다.";
    if (code) return `GitHub에서 목록을 불러오지 못했습니다(HTTP ${code}).`;
    return "저장소 목록을 불러오지 못했습니다. 네트워크 연결을 확인해 주세요.";
  }

  // 전체 페이지를 모은 뒤 최신순으로 정렬합니다. 재요청은 오류 상태에서만 허용합니다.
  async function loadProjects() {
    state.status = "loading";
    state.error = "";
    renderProjects();
    try {
      const rows = await fetchRepositories();
      state.repositories = rows.map(toProject).sort((a, b) => b.updated - a.updated);
      buildFilters();
      state.status = state.repositories.length ? "success" : "empty";
    } catch (error) {
      state.error = errorMessage(error.status);
      state.status = "error";
    }
    renderProjects();
  }

  retry.addEventListener("click", () => {
    if (state.status !== "error") return;
    status.focus();
    loadProjects();
  });
  loadProjects();
})();
