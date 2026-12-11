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
