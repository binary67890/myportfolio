(() => {
  const form = document.querySelector("#contact-form");
  const fields = [...form.querySelectorAll("input, textarea")];
  const status = form.querySelector("#contact-status");
  const requiredMessages = {
    name: "이름을 입력해 주세요.",
    email: "이메일을 입력해 주세요.",
    message: "메시지를 입력해 주세요."
  };
  const emailPattern = /^[^\s@.]+(?:\.[^\s@.]+)*@(?:[a-z\d](?:[a-z\d-]*[a-z\d])?\.)+[a-z]{2,}$/i;

  const button = form.querySelector('button[type="submit"]');
  const messages = {
    idle: "",
    loading: "전송 중...",
    success: "메시지가 정상적으로 접수되었습니다. 감사합니다.",
    error: "메시지 전송에 실패했습니다. 잠시 후 다시 시도해 주세요."
  };

  // 검사한 값과 항목별 오류, 전송 상태를 관리합니다.
  const state = { values: {}, errors: {}, status: "idle" };

  // 화면을 변경하지 않고 검사 결과만 반환합니다.
  function validateField(name, value) {
    if (!value) return requiredMessages[name];
    if (name === "email" && !emailPattern.test(value)) {
      return "이메일 형식을 확인해 주세요. 예시: user@example.com";
    }
    return "";
  }

  // 입력창의 원문과 커서 위치는 유지하고 검사할 값만 정리합니다.
  function updateField(field) {
    const name = field.name;
    state.values[name] = field.value.trim();
    state.errors[name] = validateField(name, state.values[name]);
  }

  // 같은 오류를 입력할 때마다 스크린 리더가 반복해서 읽지 않게 합니다.
  function renderForm() {
    const loading = state.status === "loading";
    button.disabled = loading;
    button.textContent = loading ? messages.loading : "메시지 보내기";
    for (const field of fields) {
      field.readOnly = loading;
      const error = state.errors[field.name] || "";
      const hint = form.querySelector("#" + field.name + "-error");
      field.classList.toggle("has-error", Boolean(error));
      if (error) field.setAttribute("aria-invalid", "true");
      else field.removeAttribute("aria-invalid");
      if (hint.textContent !== error) hint.textContent = error;
    }
    const message = messages[state.status];
    status.dataset.status = state.status;
    if (status.textContent !== message) status.textContent = message;
  }

  // 입력 중에는 수정한 항목만 검사합니다.
  for (const field of fields) {
    field.addEventListener("input", () => {
      if (state.status === "loading") return;
      state.status = "idle";
      updateField(field);
      renderForm();
    });
  }

  // 검사를 통과한 세 필드만 전송하며, 실패한 요청은 자동으로 재시도하지 않습니다.
  async function sendMessage() {
    state.status = "loading";
    renderForm();
    try {
      const body = new FormData();
      for (const name of ["name", "email", "message"]) {
        body.append(name, state.values[name]);
      }
      const response = await fetch(form.action, {
        method: "POST",
        headers: { Accept: "application/json" },
        body
      });
      if (!response.ok) throw new Error("Formspree HTTP " + response.status);

      form.reset();
      state.values = {};
      state.errors = {};
      state.status = "success";
    } catch {
      // 네트워크 및 HTTP 오류가 발생해도 작성한 내용은 유지합니다.
      state.status = "error";
    } finally {
      renderForm();
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (state.status === "loading") return;

    fields.forEach(updateField);
    const firstInvalid = fields.find((field) => state.errors[field.name]);
    if (firstInvalid) {
      state.status = "idle";
      renderForm();
      firstInvalid.focus();
      return;
    }

    sendMessage();
  });

  // 이벤트 연결 후에만 브라우저 기본 검사 대신 한글 오류 안내를 사용합니다.
  form.noValidate = true;
  renderForm();
})();