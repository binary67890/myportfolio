const menuButton = document.querySelector("#menu-toggle");
const siteNav = document.querySelector("#site-nav");
const desktop = window.matchMedia("(min-width: 768px)");
let isMenuOpen = false;

// 현재 상태를 CSS 클래스와 접근성 속성에 반영합니다.
function renderMenu() {
  siteNav.classList.toggle("is-open", isMenuOpen);
  menuButton.setAttribute("aria-expanded", String(isMenuOpen));
}

// 메뉴 상태를 바꾼 뒤 화면에 반영합니다.
function setMenuOpen(nextState) {
  isMenuOpen = nextState;
  renderMenu();
}

menuButton.addEventListener("click", () => {
  setMenuOpen(!isMenuOpen);
});

// 메뉴 안의 어느 링크를 선택해도 모바일 메뉴를 닫습니다.
siteNav.addEventListener("click", (event) => {
  if (isMenuOpen && event.target.closest("a")) {
    setMenuOpen(false);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && isMenuOpen) {
    setMenuOpen(false);
    menuButton.focus();
  }
});

// 데스크톱으로 전환하면 이전 모바일 상태를 초기화합니다.
desktop.addEventListener("change", (event) => {
  if (event.matches) {
    setMenuOpen(false);
  }
});

// 이벤트 연결이 끝난 뒤 버튼을 활성화합니다.
renderMenu();
menuButton.disabled = false;

const siteHeader = document.querySelector(".site-header");
const homeLink = siteHeader.querySelector("a");
const backToTopButton = document.querySelector("#back-to-top");
let scrollState;

// 버튼을 숨기기 전에 헤더의 홈 링크로 포커스를 옮깁니다.
const renderScrollState = () => {
  siteHeader.classList.toggle("is-scrolled", scrollState.isHeaderScrolled);
  if (!scrollState.isBackToTopVisible && document.activeElement === backToTopButton) {
    homeLink.focus({ preventScroll: true });
  }
  backToTopButton.hidden = !scrollState.isBackToTopVisible;
};

// 임계값을 넘나들 때만 새로운 상태를 저장하고 화면을 갱신합니다.
const updateScrollState = () => {
  const scrollY = window.scrollY;
  const isHeaderScrolled = scrollY > 60;
  const isBackToTopVisible = scrollY > 300;

  if (scrollState?.isHeaderScrolled === isHeaderScrolled &&
      scrollState?.isBackToTopVisible === isBackToTopVisible) {
    return;
  }

  scrollState = { isHeaderScrolled, isBackToTopVisible };
  renderScrollState();
};

backToTopButton.addEventListener("click", () => {
  // CSS의 스크롤 동작을 따라 움직임 감소 설정을 존중합니다.
  window.scrollTo({ top: 0, behavior: "auto" });
});

window.addEventListener("scroll", updateScrollState, { passive: true });
window.addEventListener("pageshow", updateScrollState);
updateScrollState();

if ("IntersectionObserver" in window) {
  const revealThreshold = 0.2;
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.intersectionRatio >= revealThreshold) {
        entry.target.classList.add("has-entered-view");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: revealThreshold });

  // 긴 섹션에서도 짧은 제목이 보이면 한 번만 등장 효과를 적용합니다.
  document.querySelectorAll("main > section > :is(h1, h2)").forEach((heading) => {
    revealObserver.observe(heading);
  });
}

// 전체 문장의 줄바꿈을 유지하면서 보이는 글자 수만 늘립니다.
function startHeroTyping() {
  const title = document.querySelector("#home-title");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!title || reducedMotion.matches) return;

  const text = title.textContent;
  const visible = document.createTextNode("");
  const remaining = document.createElement("span");
  remaining.className = "hero-remaining";

  // 스크린 리더에는 타이핑 중에도 완성된 제목을 제공합니다.
  const visual = document.createElement("span");
  visual.setAttribute("aria-hidden", "true");
  visual.append(visible, remaining);
  title.setAttribute("aria-label", text);
  title.replaceChildren(visual);

  let characterCount = 0;

  function renderTitle() {
    visible.data = text.slice(0, characterCount);
    remaining.textContent = text.slice(characterCount);
  }

  function typeNextCharacter() {
    characterCount = reducedMotion.matches ? text.length : characterCount + 1;
    renderTitle();
    if (characterCount < text.length) {
      setTimeout(typeNextCharacter, 130);
    }
  }

  typeNextCharacter();
}

startHeroTyping();
