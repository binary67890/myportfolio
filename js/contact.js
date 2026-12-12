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

  // 검사한 항목의 값과 오류, 테스트 전송 결과를 보관합니다.
  const state = { values: {}, errors: {}, result: "" };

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
    for (const field of fields) {
      const error = state.errors[field.name] || "";
      const hint = form.querySelector("#" + field.name + "-error");
      field.classList.toggle("has-error", Boolean(error));
      if (error) field.setAttribute("aria-invalid", "true");
      else field.removeAttribute("aria-invalid");
      if (hint.textContent !== error) hint.textContent = error;
    }
    if (status.textContent !== state.result) status.textContent = state.result;
  }

  // 입력 중에는 수정한 항목만 검사합니다.
  for (const field of fields) {
    field.addEventListener("input", () => {
      state.result = "";
      updateField(field);
      renderForm();
    });
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    fields.forEach(updateField);
    const firstInvalid = fields.find((field) => state.errors[field.name]);
    if (firstInvalid) {
      state.result = "";
      renderForm();
      firstInvalid.focus();
      return;
    }

    // 서버 요청 없이 테스트 성공 시에만 입력값과 오류를 초기화합니다.
    form.reset();
    state.values = {};
    state.errors = {};
    state.result = "테스트 전송에 성공했습니다. 실제 이메일은 발송되지 않았습니다.";
    renderForm();
  });

  // 이벤트 연결 후에만 브라우저 기본 검사 대신 한글 오류 안내를 사용합니다.
  form.noValidate = true;
  form.querySelector('button[type="submit"]').disabled = false;
})();
