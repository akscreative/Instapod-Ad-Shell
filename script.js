
const otpFrame = document.getElementById("otp-frame");
const otpScreen = document.getElementById("otp-screen");
const adScreen = document.getElementById("ad-screen");
const returnButton = document.getElementById("return-button");

let player = null;
let playerReady = false;
let idleTimer = null;
let currentMode = "otp";
let lastActivity = Date.now();

// Load Instapod OTP verification page
otpFrame.src = CONFIG.OTP_URL;

// Initialize YouTube player
window.onYouTubeIframeAPIReady = function () {

    player = new YT.Player("youtube-player", {
        width: "100%",
        height: "100%",

        playerVars: {
            listType: "playlist",
            list: CONFIG.YOUTUBE_PLAYLIST_ID,
            autoplay: 0,
            loop: CONFIG.LOOP_PLAYLIST ? 1 : 0,
            controls: 0,
            playsinline: 1,
            disablekb: 1,
            fs: 0,
            rel: 0,
            cc_load_policy: 0,
            origin: window.location.origin
        },

        events: {
            onReady: onPlayerReady,
            onStateChange: onPlayerStateChange,
            onError: onPlayerError,
            onAutoplayBlocked: function () {
                console.warn("Browser blocked autoplay.");
            }
        }
    });
};

function onPlayerReady() {

    playerReady = true;

    player.setLoop(CONFIG.LOOP_PLAYLIST);
    player.setVolume(CONFIG.VIDEO_VOLUME);

    if (CONFIG.MUTE_VIDEO) {
        player.mute();
    } else {
        player.unMute();
    }

    console.log("YouTube player ready");

    resetIdleTimer();
}

function onPlayerStateChange(event) {

    if (event.data === YT.PlayerState.PLAYING) {
        console.log("YouTube video playing");

        // Prevent playback while OTP screen is visible
        if (currentMode !== "ads") {
            player.pauseVideo();
        }
    }

    if (event.data === YT.PlayerState.PAUSED) {
        console.log("YouTube video paused");
    }
}

function onPlayerError(event) {

    console.error("YouTube player error:", event.data);

    if (currentMode === "ads") {
        showOtpScreen();
    }
}

// Reset inactivity timer
function resetIdleTimer() {

    clearTimeout(idleTimer);

    lastActivity = Date.now();

    if (currentMode !== "otp" || !playerReady) {
        return;
    }

    idleTimer = setTimeout(
        showAdvertisementScreen,
        CONFIG.IDLE_TIMEOUT
    );
}

// Display advertisement screen
function showAdvertisementScreen() {

    if (!playerReady || currentMode !== "otp") {
        return;
    }

    clearTimeout(idleTimer);

    currentMode = "ads";

    otpScreen.classList.add("hidden");
    adScreen.classList.remove("hidden");

    player.setVolume(CONFIG.VIDEO_VOLUME);

    if (CONFIG.MUTE_VIDEO) {
        player.mute();
    } else {
        player.unMute();
    }

    player.playVideo();

    console.log("Switched to advertisement mode");
}

// Return to OTP verification screen
function showOtpScreen() {

    currentMode = "otp";

    if (playerReady) {
        player.pauseVideo();
    }

    adScreen.classList.add("hidden");
    otpScreen.classList.remove("hidden");

    resetIdleTimer();

    console.log("Switched to OTP mode");
}

// Detect interaction within the kiosk shell
document.addEventListener("pointerdown", resetIdleTimer);
document.addEventListener("pointermove", resetIdleTimer);
document.addEventListener("keydown", resetIdleTimer);

// Return button
returnButton.addEventListener("click", showOtpScreen);

// Diagnostic logs
console.log("Instapod Kiosk Shell initialized");
console.log("OTP URL:", CONFIG.OTP_URL);
console.log("Idle timeout:", CONFIG.IDLE_TIMEOUT);
