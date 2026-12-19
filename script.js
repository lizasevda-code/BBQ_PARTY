// ========== SETTINGS (edit the date here) ==========

const EVENT = {
    year: 2026,
    month: 12,      // 1 - 12
    day: 21,
    hour: 17,       // 5:00 PM
    minute: 0,
    title: "BBQ PARTY",
    location: "At our home"
};

const WEEKDAYS = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
const MONTHS = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE", "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"];


// ========== ELEMENTS ==========

const intro = document.getElementById("intro");
const envelope = document.getElementById("envelope");
const invitation = document.getElementById("invitation");
const openButton = document.getElementById("openButton");
const closeButton = document.getElementById("closeButton");

const musicButton = document.getElementById("musicButton");
const musicText = document.getElementById("musicText");

const giftButton = document.getElementById("giftButton");
const giftStage = document.getElementById("giftStage");
const giftMessage = document.getElementById("giftMessage");


// ========== REVEAL ON SCROLL ==========

const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
        if (entry.isIntersecting) {
            entry.target.classList.add("visible");
        }
    });
}, { threshold: 0.2 });

document.querySelectorAll(".reveal").forEach(function (el) {
    observer.observe(el);
});


// ========== MUSIC ==========

function setMusicState(isOn) {
    musicText.textContent = isOn ? "MUSIC ON" : "MUSIC OFF";
    musicButton.classList.toggle("playing", isOn);
}

// YouTube music (change the video or the start time here)
const MUSIC = {
    videoId: "JDI1BDVfk1k",
    start: 1040          // seconds (17:20)
};

let ytPlayer = null;
let ytReady = false;
let wantMusic = false;

// Load the YouTube player API
const ytScript = document.createElement("script");
ytScript.src = "https://www.youtube.com/iframe_api";
document.head.appendChild(ytScript);

window.onYouTubeIframeAPIReady = function () {

    ytPlayer = new YT.Player("ytPlayer", {
        width: "2",
        height: "2",
        videoId: MUSIC.videoId,
        playerVars: {
            start: MUSIC.start,
            controls: 0,
            playsinline: 1,
            rel: 0
        },
        events: {
            onReady: function () {
                ytReady = true;
                if (wantMusic) {
                    ytPlayer.playVideo();
                }
            },
            onStateChange: function (event) {
                if (event.data === YT.PlayerState.PLAYING) {
                    setMusicState(true);
                } else if (event.data === YT.PlayerState.PAUSED) {
                    setMusicState(false);
                } else if (event.data === YT.PlayerState.ENDED) {
                    // loop from the start time
                    ytPlayer.seekTo(MUSIC.start, true);
                    ytPlayer.playVideo();
                }
            }
        }
    });

};

function playMusic() {
    wantMusic = true;
    if (ytReady) {
        ytPlayer.playVideo();
    }
}

function pauseMusic() {
    wantMusic = false;
    if (ytReady) {
        ytPlayer.pauseVideo();
    }
    setMusicState(false);
}

musicButton.addEventListener("click", function () {
    if (wantMusic) {
        pauseMusic();
    } else {
        playMusic();
    }
});


// ========== OPEN THE ENVELOPE ==========

let isOpening = false;

function openEnvelope() {

    if (isOpening) return;
    isOpening = true;

    envelope.classList.add("open");
    openButton.disabled = true;

    playMusic();

    // 1) wait for the flap + letter animation
    setTimeout(function () {
        intro.classList.add("leaving");
    }, 2100);

    // 2) then reveal the invitation
    setTimeout(function () {
        intro.classList.add("hidden");
        invitation.classList.remove("hidden");
        musicButton.classList.remove("hidden");
        window.scrollTo(0, 0);
    }, 3000);

}

openButton.addEventListener("click", openEnvelope);
envelope.addEventListener("click", openEnvelope);


// ========== CLOSE INVITATION ==========

closeButton.addEventListener("click", function () {

    pauseMusic();
    if (ytReady) {
        ytPlayer.seekTo(MUSIC.start, true);
        ytPlayer.pauseVideo();
    }

    // Reset gift
    giftButton.classList.remove("opened");
    giftMessage.classList.remove("show");

    // Back to the envelope
    invitation.classList.add("hidden");
    musicButton.classList.add("hidden");

    envelope.classList.remove("open");
    intro.classList.remove("leaving");
    intro.classList.remove("hidden");
    openButton.disabled = false;
    isOpening = false;

    window.scrollTo(0, 0);

});


// ========== DATE + CALENDAR ==========

function buildDate() {

    const date = new Date(EVENT.year, EVENT.month - 1, EVENT.day);

    document.getElementById("dayName").textContent = WEEKDAYS[date.getDay()];
    document.getElementById("dayNumber").textContent = EVENT.day;
    document.getElementById("monthName").textContent = MONTHS[EVENT.month - 1];
    document.getElementById("yearText").textContent = EVENT.year;

    const monthLabel = MONTHS[EVENT.month - 1];
    document.getElementById("calendarTitle").textContent =
        monthLabel.charAt(0) + monthLabel.slice(1).toLowerCase() + " " + EVENT.year;

    const daysBox = document.getElementById("calendarDays");
    daysBox.innerHTML = "";

    // Week starts on Monday
    const firstDay = new Date(EVENT.year, EVENT.month - 1, 1).getDay();
    const offset = (firstDay + 6) % 7;
    const totalDays = new Date(EVENT.year, EVENT.month, 0).getDate();

    for (let i = 0; i < offset; i++) {
        daysBox.appendChild(document.createElement("span"));
    }

    for (let d = 1; d <= totalDays; d++) {
        const cell = document.createElement("span");
        cell.textContent = d;

        if (d === EVENT.day) {
            cell.classList.add("today-mark");
        }

        daysBox.appendChild(cell);
    }
}

buildDate();


// ========== ADD TO CALENDAR (.ics file) ==========

function pad(n) {
    return String(n).padStart(2, "0");
}

document.getElementById("addToCalendar").addEventListener("click", function () {

    const start = EVENT.year + pad(EVENT.month) + pad(EVENT.day) +
        "T" + pad(EVENT.hour) + pad(EVENT.minute) + "00";

    const end = EVENT.year + pad(EVENT.month) + pad(EVENT.day) +
        "T" + pad(EVENT.hour + 4) + pad(EVENT.minute) + "00";

    const ics = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "BEGIN:VEVENT",
        "SUMMARY:" + EVENT.title,
        "DTSTART:" + start,
        "DTEND:" + end,
        "LOCATION:" + EVENT.location,
        "END:VEVENT",
        "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "bbq-party.ics";
    link.click();
    URL.revokeObjectURL(link.href);

});


// ========== GIFT ==========

function launchConfetti() {

    const symbols = ["♡", "✦", "♥", "✿", "·"];
    const colors = ["#c9748f", "#eeaec0", "#cfa08f", "#f4bccd"];

    for (let i = 0; i < 28; i++) {

        const bit = document.createElement("span");
        bit.className = "confetti-bit";
        bit.textContent = symbols[Math.floor(Math.random() * symbols.length)];
        bit.style.color = colors[Math.floor(Math.random() * colors.length)];
        bit.style.fontSize = (10 + Math.random() * 14) + "px";

        const angle = Math.random() * Math.PI * 2;
        const distance = 90 + Math.random() * 130;

        bit.style.setProperty("--dx", Math.cos(angle) * distance + "px");
        bit.style.setProperty("--dy", (Math.sin(angle) * distance - 50) + "px");
        bit.style.setProperty("--rot", (Math.random() * 360 - 180) + "deg");

        giftStage.appendChild(bit);

        setTimeout(function () {
            bit.remove();
        }, 1600);
    }
}

giftButton.addEventListener("click", function () {

    if (giftButton.classList.contains("opened")) return;

    giftButton.classList.add("opened");
    giftMessage.classList.add("show");
    launchConfetti();

});
