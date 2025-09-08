// ===== 닉네임 저장/설정 =====
const NICK_KEY = "gjNickname";
const getNick = () => localStorage.getItem(NICK_KEY) || "나";
const setNick = (n) => localStorage.setItem(NICK_KEY, (n||"").trim() || "나");

document.querySelector(".prefs-btn")?.addEventListener("click", ()=>{
  const name = prompt("댓글에 표시할 닉네임을 입력하세요", getNick());
  if(name !== null){ setNick(name); alert("닉네임이 저장되었습니다: " + getNick()); }
});

// ===== 좋아요 =====
document.querySelectorAll(".like-btn").forEach(btn=>{
  btn.addEventListener("click", ()=>{
    const body = btn.closest(".post-body");
    const likeCount = body.querySelector(".like-count");
    const n = parseInt(likeCount.textContent)||0;
    const liked = btn.classList.toggle("liked");
    btn.textContent = liked ? "♥" : "♡";
    likeCount.textContent = liked ? n+1 : Math.max(0,n-1);
  });
});

// ===== 상대 시간 포맷 =====
function timeAgo(date){
  const now = new Date();
  const diff = Math.floor((now - date) / 1000); // sec
  if (diff < 5) return "방금 전";
  if (diff < 60) return `${diff}초 전`;
  const m = Math.floor(diff/60);
  if (m < 60) return `${m}분 전`;
  const h = Math.floor(m/60);
  if (h < 24) return `${h}시간 전`;
  const d = Math.floor(h/24);
  if (d === 1) return "어제";
  if (d < 7) return `${d}일 전`;
  const w = Math.floor(d/7);
  if (w < 5) return `${w}주 전`;
  const mon = Math.floor(d/30);
  if (mon < 12) return `${mon}개월 전`;
  const y = Math.floor(d/365);
  return `${y}년 전`;
}

// 주기적으로 모든 time 요소 갱신
function refreshAllTimes(){
  document.querySelectorAll(".comment time[data-ts]").forEach(t=>{
    const ts = Number(t.getAttribute("data-ts"));
    const d = new Date(ts);
    t.textContent = timeAgo(d);
  });
}
setInterval(refreshAllTimes, 60 * 1000); // 1분마다 갱신

// ===== 댓글 기능 (토글/이모지/등록/수정/삭제) =====
const EMOJIS = ["😀","😂","🤣","😊","😍","😘","😎","🤩","😆","😉","😮","🥳",
                "🤟","👍","👏","🙏","💪","🔥","🎉","✨","🌟","💖","💯","🕺"];

document.querySelectorAll(".post").forEach(post=>{
  const box  = post.querySelector(".comment-box");
  const btnC = post.querySelector(".comment-btn");
  const input= post.querySelector(".comment-box input");
  const send = post.querySelector(".send-btn");
  const list = post.querySelector(".comments");
  const emojiBtn = post.querySelector(".emoji-btn");
  const panel = post.querySelector(".emoji-panel");

  // 댓글창 토글
  btnC?.addEventListener("click", ()=>{
    box.classList.toggle("hidden");
    if(!box.classList.contains("hidden")) input.focus();
  });

  // 이모지 패널 초기화
  if(panel && panel.childElementCount === 0){
    EMOJIS.forEach(e=>{
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = e;
      b.addEventListener("click", ()=>{
        const start = input.selectionStart ?? input.value.length;
        const end = input.selectionEnd ?? input.value.length;
        input.value = input.value.slice(0,start) + e + input.value.slice(end);
        input.focus();
        input.selectionStart = input.selectionEnd = start + e.length;
      });
      panel.appendChild(b);
    });
  }
  emojiBtn?.addEventListener("click", ()=> panel.classList.toggle("hidden"));

  // 댓글 DOM 생성 함수 (닉네임/본문/시간/버튼)
  function createCommentDOM(nick, text){
    const now = new Date();

    const wrap = document.createElement("div");
    wrap.className = "comment";

    const bubble = document.createElement("div");
    bubble.className = "bubble";

    const strong = document.createElement("strong");
    strong.textContent = nick;

    const content = document.createElement("span");
    content.className = "content";
    content.textContent = " " + text;

    const meta = document.createElement("div");
    meta.className = "meta-line";

    const time = document.createElement("time");
    time.setAttribute("data-ts", now.getTime());
    time.dateTime = now.toISOString();
    time.textContent = timeAgo(now); // 상대시간

    const edit = document.createElement("button");
    edit.className = "edit-btn";
    edit.type = "button";
    edit.textContent = "수정";

    const del = document.createElement("button");
    del.className = "del-btn";
    del.type = "button";
    del.textContent = "삭제";

    // 삭제
    del.addEventListener("click", ()=> wrap.remove());

    // 수정
    edit.addEventListener("click", ()=>{
      // 이미 편집 중이면 무시
      if (wrap.querySelector(".edit-area")) return;

      const original = content.textContent.trim();
      const area = document.createElement("div");
      area.className = "edit-area";

      const editInput = document.createElement("input");
      editInput.type = "text";
      editInput.value = original;
      editInput.className = "edit-input";

      const ok = document.createElement("button");
      ok.type = "button";
      ok.className = "edit-ok";
      ok.textContent = "저장";

      const cancel = document.createElement("button");
      cancel.type = "button";
      cancel.className = "edit-cancel";
      cancel.textContent = "취소";

      area.appendChild(editInput);
      area.appendChild(ok);
      area.appendChild(cancel);

      bubble.appendChild(area);
      editInput.focus();

      const save = ()=>{
        const newTxt = editInput.value.trim();
        if(newTxt){
          content.textContent = " " + newTxt;
          // 수정 시각 업데이트
          time.setAttribute("data-ts", Date.now());
          time.textContent = "방금 전";
        }
        area.remove();
      };
      ok.addEventListener("click", save);
      cancel.addEventListener("click", ()=> area.remove());
      editInput.addEventListener("keydown",(e)=>{ if(e.key==="Enter") save(); });
    });

    meta.appendChild(time);
    meta.appendChild(edit);
    meta.appendChild(del);

    bubble.appendChild(strong);
    bubble.appendChild(content);
    bubble.appendChild(meta);

    wrap.appendChild(bubble);
    return wrap;
  }

  // 댓글 제출
  const submit = ()=>{
    const txt = (input.value || "").trim();
    if(!txt) return;
    const node = createCommentDOM(getNick(), txt);
    list.appendChild(node);
    input.value = "";
    panel?.classList.add("hidden");
  };

  send?.addEventListener("click", submit);
  input?.addEventListener("keydown", (e)=>{
    if(e.key === "Enter") submit();
  });
});

// 바깥 클릭 시 이모지 패널 닫기
document.addEventListener("click", (e)=>{
  document.querySelectorAll(".emoji-panel").forEach(p=>{
    const box = p.closest(".comment-box");
    if(!box.contains(e.target)) p.classList.add("hidden");
  });
});

// 초기 한 번 상대시간 렌더
refreshAllTimes();
