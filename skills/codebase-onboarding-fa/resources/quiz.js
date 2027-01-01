/* Reusable interactive multiple-choice quiz widget (RTL-friendly) */
(function () {
  function initQuiz(container) {
    const questions = Array.from(container.querySelectorAll(".quiz-question"));
    const scoreEl = container.querySelector(".quiz-score");
    const resetBtn = container.querySelector(".quiz-reset");
    const state = { answered: 0, correct: 0 };

    function updateScore() {
      if (!scoreEl) return;
      scoreEl.textContent =
        "امتیاز: " + state.correct + " از " + questions.length +
        (state.answered < questions.length
          ? " (" + (questions.length - state.answered) + " سوال باقی‌مانده)"
          : " — عالی! تمام سوال‌ها پاسخ داده شد.");
    }

    questions.forEach(function (qEl) {
      const correctIdx = parseInt(qEl.dataset.answer, 10);
      const explainOk = qEl.dataset.explainOk || "درست است.";
      const explainBad = qEl.dataset.explainBad || "دقیق نبود — دوباره نکته را مرور کن.";
      const options = Array.from(qEl.querySelectorAll(".quiz-opt"));
      const feedback = qEl.querySelector(".quiz-feedback");

      options.forEach(function (btn, idx) {
        btn.addEventListener("click", function () {
          if (qEl.dataset.done === "1") return;
          qEl.dataset.done = "1";
          state.answered += 1;

          options.forEach(function (o) {
            o.disabled = true;
          });

          if (idx === correctIdx) {
            btn.classList.add("correct");
            state.correct += 1;
            if (feedback) {
              feedback.textContent = "✓ " + explainOk;
              feedback.className = "quiz-feedback show ok";
            }
          } else {
            btn.classList.add("wrong");
            if (options[correctIdx]) options[correctIdx].classList.add("correct");
            if (feedback) {
              feedback.textContent = "✗ " + explainBad;
              feedback.className = "quiz-feedback show bad";
            }
          }
          updateScore();
        });
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        state.answered = 0;
        state.correct = 0;
        questions.forEach(function (qEl) {
          qEl.dataset.done = "0";
          qEl.querySelectorAll(".quiz-opt").forEach(function (btn) {
            btn.disabled = false;
            btn.classList.remove("correct", "wrong");
          });
          const feedback = qEl.querySelector(".quiz-feedback");
          if (feedback) {
            feedback.textContent = "";
            feedback.className = "quiz-feedback";
          }
        });
        updateScore();
      });
    }

    updateScore();
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-quiz]").forEach(initQuiz);
  });
})();
