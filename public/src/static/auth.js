import {
    login,
    register,
    getMe,
    getToken,
    setToken,
    clearToken,
    setUnauthorizedHandler,
} from "./api.js";
import { loadSpaces } from "./spaces.js";
import {
    authPanel,
    appArea,
    authEmail,
    authPassword,
    loginBtn,
    registerBtn,
    authMessage,
    userEmail,
    logoutBtn,
} from "./dom.js";

function showApp(email) {
    authPanel.classList.add("hidden");
    appArea.classList.remove("hidden");
    userEmail.textContent = email;
}

function showLogin() {
    appArea.classList.add("hidden");
    authPanel.classList.remove("hidden");
}


function endSession() {
    clearToken();
    location.reload();
}

async function submit(isRegister) {
    authMessage.textContent = "";
    const email = authEmail.value.trim();
    const password = authPassword.value;
    try {
        if (isRegister) await register(email, password);
        const data = await login(email, password);
        setToken(data.token);
        authPassword.value = "";
        showApp(data.user.email);
        await loadSpaces();
    } catch (e) {
        authMessage.textContent = e.message;
    }
}

loginBtn.addEventListener("click", () => submit(false));
registerBtn.addEventListener("click", () => submit(true));
logoutBtn.addEventListener("click", endSession);
authPassword.addEventListener("keydown", (e) => {if (e.key === "Enter") submit(false);});
setUnauthorizedHandler((data) => {
    console.log("401 received:", data);
    authMessage.textContent = `401: ${data.code} - ${data.message}`;
});

async function init() {
    if (!getToken()) return showLogin();
    try {
        const me = await getMe();
        showApp(me.email);
        await loadSpaces();
    } catch {
        showLogin();
    }
}

init();