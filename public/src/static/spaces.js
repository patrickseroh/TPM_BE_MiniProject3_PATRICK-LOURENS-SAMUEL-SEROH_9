import { 
    getSpaces, 
    createSpace, 
    renameSpace, 
    deleteSpace 
} from "./api.js";
import {
  ddToggle as toggle,
  ddMenu as menu,
  spaceList,
  inputSpaceName,
  addSpaceBtn,
  spaceMessage,
} from "./dom.js";
import { loadLeaderboards, clearLeaderboards } from "./leaderboards.js";

export let selectedSpaceId = null;

function showMessage(text) {
    spaceMessage.textContent = text;
}

function setToggleLabel(text) {
    toggle.textContent = `${text} ▾`;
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

function renderSpaces(spaces) {
    spaceList.innerHTML = "";

    if (spaces.length === 0) {
        const empty = document.createElement("li");
        empty.textContent = "No spaces yet";
        empty.className = "dd-empty";
        spaceList.appendChild(empty);
        return;
    }

    for (const space of spaces) {
        const li = document.createElement("li");
        if (space.id === selectedSpaceId) li.classList.add("dd-selected");

        const nameSpan = document.createElement("span");
        nameSpan.textContent = space.name;
        nameSpan.className = "dd-name";
        nameSpan.addEventListener("click", () => {
        selectedSpaceId = space.id;
        setToggleLabel(space.name);
        menu.classList.add("dd-hidden");
        renderSpaces(spaces);
        loadLeaderboards(space.id);
        console.log("Selected space:", selectedSpaceId);
        });

        const renameBtn = makeButton("Rename", async () => {
        const name = prompt("New space name:", space.name);
        if (name === null) return;
        try {
            await renameSpace(space.id, name);
            showMessage("");
            if (selectedSpaceId === space.id) setToggleLabel(name.trim());
            await loadSpaces();
        } catch (e) {
            showMessage(e.message);
        }
        });

        const deleteBtn = makeButton("Delete", async () => {
        if (!confirm(`Delete "${space.name}" and everything inside it?`)) return;
        try {
            await deleteSpace(space.id);
            if (selectedSpaceId === space.id) {
            selectedSpaceId = null;
            setToggleLabel("Select Space");
            clearLeaderboards();
            }
            showMessage("");
            await loadSpaces();
        } catch (e) {
            showMessage(e.message);
        }
        });

        li.append(nameSpan, renameBtn, deleteBtn);
        spaceList.appendChild(li);
    }
}

export async function loadSpaces() {
    try {
        renderSpaces(await getSpaces());
    } catch (e) {
        showMessage(e.message);
    }
}

toggle.addEventListener("click", () => {
    menu.classList.toggle("dd-hidden");
});

document.addEventListener("click", (e) => {
    if (!menu.contains(e.target) && e.target !== toggle) {
        menu.classList.add("dd-hidden");
    }
});

addSpaceBtn.addEventListener("click", async () => {
    try {
        await createSpace(inputSpaceName.value);
        inputSpaceName.value = "";
        showMessage("");
        await loadSpaces();
    } catch (e) {
        showMessage(e.message);
    }
});

loadSpaces();