// 좋아요 버튼 기능
document.querySelectorAll(".like-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const likeCount = btn.closest(".post-body").querySelector(".like-count");
    let count = parseInt(likeCount.textContent);

    if (btn.classList.contains("liked")) {
      btn.classList.remove("liked");
      btn.textContent = "♡";
      likeCount.textContent = count - 1;
    } else {
      btn.classList.add("liked");
      btn.textContent = "♥";
      likeCount.textContent = count + 1;
    }
  });
});
