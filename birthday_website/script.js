const CONFIG = {
  password: "0415",
  hint: "Hint: a special number only we know ♡",
  rightGiftMessage: "You found it! A little letter from my heart 💗"
};

const screens = [...document.querySelectorAll(".screen")];
const toast = document.getElementById("toast");
let code = "";
let audioCtx = null;
let playing = false;
let melodyTimer = null;
let melodyStep = 0;

function showScreen(id){
  screens.forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  window.scrollTo({top:0,behavior:"smooth"});
}

function showToast(text){
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(showToast.t);
  showToast.t = setTimeout(()=>toast.classList.remove("show"),2200);
}

// Start button
document.querySelectorAll("[data-next]").forEach(btn=>{
  btn.addEventListener("click",()=>showScreen(btn.dataset.next));
});

// Password keypad
const boxes = [...document.querySelectorAll("#codeBoxes span")];
const passwordMessage = document.getElementById("passwordMessage");

function renderCode(){
  boxes.forEach((b,i)=>b.textContent = code[i] ? "♥" : "_");
}

document.querySelectorAll(".keypad button").forEach(btn=>{
  btn.addEventListener("click",()=>{
    const key = btn.dataset.key;
    if(code.length >= CONFIG.password.length) return;
    if(!/^\d$/.test(key)) {
      showToast("Only numbers are needed here ♡");
      return;
    }
    code += key;
    renderCode();

    if(code.length === CONFIG.password.length){
      setTimeout(()=>{
        if(code === CONFIG.password){
          passwordMessage.textContent = "Correct! You remembered. 💗";
          showToast("Password unlocked!");
          setTimeout(()=>showScreen("giftScreen"),700);
        }else{
          passwordMessage.textContent = "Not quite... try again ♡";
          code="";
          renderCode();
        }
      },250);
    }
  });
});

document.getElementById("clearCode").addEventListener("click",()=>{
  code="";
  renderCode();
  passwordMessage.textContent = CONFIG.hint;
});

// Gift selection
document.querySelectorAll(".gift").forEach(gift=>{
  gift.addEventListener("click",()=>{
    gift.classList.add("open");
    if(gift.dataset.gift === "right"){
      document.getElementById("giftMessage").textContent = CONFIG.rightGiftMessage;
      setTimeout(()=>showScreen("letterScreen"),900);
    }else{
      document.getElementById("giftMessage").textContent = "Aww, not this one! Try another gift ♡";
      showToast("Nope! Try another one 🎁");
      setTimeout(()=>gift.classList.remove("open"),600);
    }
  });
});

// Letter next
document.getElementById("toMusic").addEventListener("click",()=>{
  showScreen("musicScreen");
});

const birthdayAudio = document.getElementById("birthdayAudio");
const playlist = [
  {
    title: "Our Little Song",
    subtitle: "made with love ♡",
    src: "music/PALAGI%20-%20TJxKZ%20_%20LIVE%20SESSIONS.mp3"
  },
  {
    title: "Leonora",
    subtitle: "for your sweet heart ♡",
    src: "music/SUGARCANE%20-%20Leonora%20(Official%20Lyric%20Video).mp3"
  }
];
let currentTrackIndex = 0;

function renderTrackInfo(){
  const track = playlist[currentTrackIndex];
  document.getElementById("trackTitle").textContent = track.title;
  document.getElementById("trackSubtitle").textContent = track.subtitle;
}

function setTrack(index){
  currentTrackIndex = (index + playlist.length) % playlist.length;
  birthdayAudio.src = playlist[currentTrackIndex].src;
  birthdayAudio.load();
  renderTrackInfo();
  document.getElementById("progressBar").style.width = "0%";
  if(playing){
    birthdayAudio.play().catch(()=>showToast("Tap play again to start the song ♡"));
  }
}

function updateProgressBar(){
  const progressBar = document.getElementById("progressBar");
  if(!birthdayAudio.duration || Number.isNaN(birthdayAudio.duration)){
    progressBar.style.width = "0%";
    return;
  }
  const percent = (birthdayAudio.currentTime / birthdayAudio.duration) * 100;
  progressBar.style.width = percent + "%";
}

function startMusic(){
  if(!birthdayAudio) return;
  if(birthdayAudio.paused){
    birthdayAudio.play().catch(()=>showToast("Tap play again to start the song ♡"));
  }
  playing = true;
  document.getElementById("play").textContent = "Ⅱ";
}

function stopMusic(){
  if(!birthdayAudio) return;
  birthdayAudio.pause();
  birthdayAudio.currentTime = 0;
  playing = false;
  document.getElementById("play").textContent = "▶";
  document.getElementById("progressBar").style.width = "0%";
}

birthdayAudio.addEventListener("timeupdate", updateProgressBar);
birthdayAudio.addEventListener("play", ()=>{
  playing = true;
  document.getElementById("play").textContent = "Ⅱ";
});
birthdayAudio.addEventListener("pause", ()=>{
  playing = false;
  document.getElementById("play").textContent = "▶";
});
birthdayAudio.addEventListener("ended", ()=>{
  playing = false;
  document.getElementById("play").textContent = "▶";
  document.getElementById("progressBar").style.width = "0%";
});

document.getElementById("play").addEventListener("click",()=>{
  if(playing) {
    birthdayAudio.pause();
  } else {
    startMusic();
  }
});
document.getElementById("shuffle").addEventListener("click",()=>{
  const nextIndex = Math.floor(Math.random() * playlist.length);
  setTrack(nextIndex);
  showToast("A new song for you ♡");
});
document.getElementById("repeat").addEventListener("click",()=>{
  birthdayAudio.loop = !birthdayAudio.loop;
  showToast(birthdayAudio.loop ? "Repeat on ♡" : "Repeat off ♡");
});
document.getElementById("prev").addEventListener("click",()=>{
  setTrack(currentTrackIndex - 1);
  showToast("Previous song ♡");
});
document.getElementById("next").addEventListener("click",()=>{
  setTrack(currentTrackIndex + 1);
  showToast("Next song ♡");
});

renderTrackInfo();
setTrack(0);

document.getElementById("restart").addEventListener("click",()=>{
  stopMusic();
  code="";
  renderCode();
  passwordMessage.textContent=CONFIG.hint;
  document.getElementById("giftMessage").textContent="Pick one ♡";
  document.querySelectorAll(".gift").forEach(g=>g.classList.remove("open"));
  showScreen("startScreen");
});
