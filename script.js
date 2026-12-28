// ======================================
// SYNC V6 - FROSTBITE
// ======================================

const DISCORD_ID = "1509195995118829910";
const LANYARD_URL = `https://api.lanyard.rest/v1/users/${DISCORD_ID}`;

// ======================================
// INTRO SCREEN
// ======================================

const introScreen = document.getElementById("introScreen");
const mainPage = document.getElementById("mainPage");
const enterButton = document.getElementById("enterButton");

const video = document.getElementById("backgroundVideo");

enterButton.addEventListener("click", async () => {
    introScreen.classList.add("leaving");

    setTimeout(() => {
        introScreen.style.display = "none";
        mainPage.classList.add("visible");
    }, 850);

    // The click allows the video audio to be enabled.
    video.muted = false;

    try {
        await video.play();
    } catch (error) {
        video.muted = true;
        console.log("Audio needs to be enabled with the sound button.");
    }

    updateSoundButton();
});

// ======================================
// DISCORD AVATAR
// ======================================

const avatar = document.getElementById("avatar");
const avatarFallback = document.getElementById("avatarFallback");

function loadAvatar(user) {
    if (!user || !user.avatar) return;

    const extension = user.avatar.startsWith("a_") ? "gif" : "png";

    avatar.src =
        `https://cdn.discordapp.com/avatars/${DISCORD_ID}/${user.avatar}.${extension}?size=256`;

    avatar.onload = () => {
        avatar.style.display = "block";
        avatarFallback.style.display = "none";
    };

    avatar.onerror = () => {
        avatar.style.display = "none";
        avatarFallback.style.display = "grid";
    };
}

// ======================================
// DISCORD PRESENCE + ACTIVITY
// ======================================

const statusDot = document.getElementById("statusDot");
const statusText = document.getElementById("statusText");
const activityText = document.getElementById("activityText");
const customStatus = document.getElementById("customStatus");
const customStatusText = document.getElementById("customStatusText");

function updatePresence(status) {
    const valid = ["online", "idle", "dnd", "offline"];
    const current = valid.includes(status) ? status : "offline";

    statusDot.className = `status-dot ${current}`;

    const labels = {
        online: "Online",
        idle: "Idle",
        dnd: "Do Not Disturb",
        offline: "Offline"
    };

    statusText.textContent = labels[current];
}

function findActivity(activities) {
    if (!Array.isArray(activities)) return null;

    return activities.find(item => item.type !== 4) || null;
}

function findCustomStatus(activities) {
    if (!Array.isArray(activities)) return null;

    return activities.find(item => item.type === 4) || null;
}

function displayActivity(activities) {
    const current = findActivity(activities);

    if (!current) {
        activityText.textContent = "No activity right now";
        return;
    }

    const details = [];

    if (current.name) details.push(current.name);
    if (current.details) details.push(current.details);
    else if (current.state) details.push(current.state);

    activityText.textContent = details.join(" — ");
}

function displayCustomStatus(activities) {
    const status = findCustomStatus(activities);

    if (!status || !status.state) {
        customStatusText.textContent = "";
        return;
    }

    const emoji = status.emoji?.name || "";
    customStatusText.textContent = `${emoji} ${status.state}`.trim();
}

async function loadDiscordData() {
    try {
        const response = await fetch(LANYARD_URL);

        if (!response.ok) {
            throw new Error("Lanyard request failed");
        }

        const result = await response.json();

        if (!result.success || !result.data) {
            throw new Error("Discord data unavailable");
        }

        const data = result.data;

        loadAvatar(data.discord_user);
        updatePresence(data.discord_status);
        displayActivity(data.activities);
        displayCustomStatus(data.activities);

    } catch (error) {
        console.error("Discord presence error:", error);
        updatePresence("offline");
        activityText.textContent = "Discord presence unavailable";
        customStatusText.textContent = "";
    }
}

loadDiscordData();
setInterval(loadDiscordData, 30000);

// ======================================
// VIDEO SOUND CONTROL
// ======================================

const soundToggle = document.getElementById("soundToggle");
const soundIcon = document.getElementById("soundIcon");
const soundText = document.getElementById("soundText");

video.volume = 0.45;
video.muted = true;

video.play().catch(() => {
    console.log("Waiting for user interaction to play video.");
});

function updateSoundButton() {
    soundIcon.textContent = video.muted ? "♪" : "♫";
    soundText.textContent = video.muted ? "SOUND OFF" : "SOUND ON";
}

soundToggle.addEventListener("click", async () => {
    video.muted = !video.muted;

    try {
        await video.play();
    } catch (error) {
        video.muted = true;
    }

    updateSoundButton();
});

updateSoundButton();

// ======================================
// CUSTOM LIGHTNING CURSOR
// ======================================

const cursor = document.getElementById("customCursor");
const desktopPointer = window.matchMedia("(pointer: fine)").matches;

if (desktopPointer) {
    document.addEventListener("mousemove", event => {
        cursor.style.left = `${event.clientX}px`;
        cursor.style.top = `${event.clientY}px`;
    });

    document.querySelectorAll("a, button").forEach(element => {
        element.addEventListener("mouseenter", () => {
            cursor.classList.add("hovering");
        });

        element.addEventListener("mouseleave", () => {
            cursor.classList.remove("hovering");
        });
    });
}