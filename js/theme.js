(() => {
  const storageKey = "myportfolio.theme";
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
  let themeSelect;

  // 저장된 선택이 없거나 저장소 접근이 차단되면 시스템 설정을 따릅니다.
  function loadTheme() {
    try {
      const saved = localStorage.getItem(storageKey);
      return ["light", "dark", "system"].includes(saved) ? saved : "system";
    } catch {
      return "system";
    }
  }

  function saveTheme(choice) {
    try {
      localStorage.setItem(storageKey, choice);
    } catch {
      // 저장할 수 없어도 현재 페이지에서는 선택을 유지합니다.
    }
  }

  // 사용자가 선택한 방식과 화면에 적용할 색상을 구분합니다.
  function getThemeState(choice) {
    const systemTheme = systemDark.matches ? "dark" : "light";
    return { choice, applied: choice === "system" ? systemTheme : choice };
  }

  let themeState = getThemeState(loadTheme());

  // 첫 화면에서는 루트에 색상을 적용하고, 메뉴가 준비되면 선택값도 맞춥니다.
  function renderTheme() {
    document.documentElement.dataset.theme = themeState.applied;
    if (themeSelect) themeSelect.value = themeState.choice;
  }

  renderTheme();

  systemDark.addEventListener("change", () => {
    if (themeState.choice !== "system") return;
    themeState = getThemeState("system");
    renderTheme();
  });

  document.addEventListener("DOMContentLoaded", () => {
    themeSelect = document.querySelector("#theme-select");
    themeSelect.addEventListener("change", () => {
      themeState = getThemeState(themeSelect.value);
      renderTheme();
      saveTheme(themeState.choice);
    });
    renderTheme();
    themeSelect.hidden = false;
  });
})();
