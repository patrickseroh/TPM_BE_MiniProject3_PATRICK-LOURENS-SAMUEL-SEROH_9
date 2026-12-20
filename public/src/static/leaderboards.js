import {
    getLeaderboard,
    getLeaderboards,
    createLeaderboard,
    renameLeaderboard,
    deleteLeaderboard,
} from "./api.js";
import {
  lbToggle,
  lbMenu,
  lbList,
  inputLbTitle,
  addLbBtn,
  lbMessage,
  leaderboardTitle,
} from "./dom.js";
import { renderTeams, clearTable } from "./leaderboard.js";

let currentSpaceId = null;
export let selectedLeaderboardId = null;

function showMessage(text) {
    lbMessage.textContent = text;
}

function setLabel(text) {
    lbToggle.textContent = `${text} ▾`;
}

function makeButton(label, onClick) {
    const btn = document.createElement("button");
    btn.textContent = label;
    btn.className = "dd-btn";
    btn.addEventListener("click", (e) => {
        e.stopPropagation();
        onClick();
    });
    return btn;
}

function resetSelection() {
    selectedLeaderboardId = null;
    setLabel("Select Leaderboard");
    leaderboardTitle.textContent = "";
    clearTable();
}

function renderLeaderboards(leaderboards) {
    lbList.innerHTML = "";

    if (leaderboards.length === 0) {
        const empty = document.createElement("li");
        empty.textContent = "No leaderboards yet";
        empty.className = "dd-empty";
        lbList.appendChild(empty);
        return;
    }

    for (const lb of leaderboards) {
        const li = document.createElement("li");
        if (lb.id === selectedLeaderboardId) li.classList.add("dd-selected");

        const nameSpan = document.createElement("span");
        nameSpan.textContent = lb.title;
        nameSpan.className = "dd-name";
        nameSpan.addEventListener("click", async () => {
            selectedLeaderboardId = lb.id;
            setLabel(lb.title);
            leaderboardTitle.textContent = lb.title;
            lbMenu.classList.add("dd-hidden");
            renderLeaderboards(leaderboards);
            try {
                const data = await getLeaderboard(lb.id);
                renderTeams(data.teams);
                showMessage("");
            } catch (e) {
                showMessage(e.message);
            }
        });

        const renameBtn = makeButton("Rename", async () => {
            const title = prompt("New leaderboard title:", lb.title);
            if (title === null) return;
            try {
                await renameLeaderboard(lb.id, title);
                showMessage("");
                if (selectedLeaderboardId === lb.id) {
                    setLabel(title.trim());
                    leaderboardTitle.textContent = title.trim();
                }
                await loadLeaderboards(currentSpaceId);
            } catch (e) {
                showMessage(e.message);
            }
        });

        const deleteBtn = makeButton("Delete", async () => {
            if (!confirm(`Delete "${lb.title}" and all its teams?`)) return;
            try {
                await deleteLeaderboard(lb.id);
                if (selectedLeaderboardId === lb.id) resetSelection();
                showMessage("");
                await loadLeaderboards(currentSpaceId);
            } catch (e) {
                showMessage(e.message);
            }
        });

        li.append(nameSpan, renameBtn, deleteBtn);
        lbList.appendChild(li);
    }
}

export async function loadLeaderboards(spaceId) {
    if (spaceId !== currentSpaceId) resetSelection();
    currentSpaceId = spaceId;
    lbToggle.disabled = false;
    try {
        renderLeaderboards(await getLeaderboards(spaceId));
        showMessage("");
    } catch (e) {
        showMessage(e.message);
    }
}

export function clearLeaderboards() {
    currentSpaceId = null;
    resetSelection();
    lbList.innerHTML = "";
    showMessage("");
    lbToggle.disabled = true;
    lbMenu.classList.add("dd-hidden");
}

lbToggle.addEventListener("click", () => {
    lbMenu.classList.toggle("dd-hidden");
});

document.addEventListener("click", (e) => {
    if (!lbMenu.contains(e.target) && e.target !== lbToggle)
        lbMenu.classList.add("dd-hidden");
});

addLbBtn.addEventListener("click", async () => {
    try {
        await createLeaderboard(currentSpaceId, inputLbTitle.value);
        inputLbTitle.value = "";
        showMessage("");
        await loadLeaderboards(currentSpaceId);
    } catch (e) {
        showMessage(e.message);
    }
});