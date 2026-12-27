import { leaderboardTitle, tbody, avgBtn, avgValue, reset, searchTeam, saveStatus } from "./dom.js";
import { uploadTeamImage } from "./api.js";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 2 * 1024 * 1024;

function finishOnEnter(cell) {
    cell.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            cell.blur();
        }
    });
}

function renderPhotoCell(cell, row, image) {
    cell.replaceChildren();

    if (image) {
        const img = document.createElement("img");
        img.src = `/uploads/${encodeURIComponent(image)}`;
        img.alt = "Team photo";
        img.className = "team-photo";
        cell.appendChild(img);
    }

    if (!row.dataset.id) {
        const hint = document.createElement("small");
        hint.textContent = "Save first";
        cell.appendChild(hint);
        return;
    }

    const input = document.createElement("input");
    input.type = "file";
    input.accept = ALLOWED_TYPES.join(",");
    input.className = "hidden";

    const btn = document.createElement("button");
    btn.textContent = image ? "Change" : "Upload";
    btn.className = "btn";
    btn.addEventListener("click", () => input.click());

    input.addEventListener("change", async () => {
        const file = input.files[0];
        if (!file) return;

        
        if (!ALLOWED_TYPES.includes(file.type)) {
            saveStatus.textContent = "Only JPG, PNG or WEBP images.";
            input.value = "";
            return;
        }
        if (file.size > MAX_SIZE) {
            saveStatus.textContent = "Image must be 2 MB or smaller.";
            input.value = "";
            return;
        }

        try {
            saveStatus.textContent = "Uploading...";
            const team = await uploadTeamImage(row.dataset.id, file);
            renderPhotoCell(cell, row, team.image); 
            saveStatus.textContent = "Photo updated.";
        } catch (e) {
            saveStatus.textContent = e.message;
            input.value = "";
        }
    });

    cell.append(btn, input);
}

export function addRow(name = "", points = 0, id = null, image = null) {
    const newRow = tbody.insertRow();
    if (id !== null) newRow.dataset.id = id;

    const rankCell = newRow.insertCell(0);
    rankCell.contentEditable = "false";
    rankCell.textContent = tbody.rows.length;

    const nameCell = newRow.insertCell(1);
    nameCell.contentEditable = "true";
    nameCell.textContent = name;
    finishOnEnter(nameCell);

    const totalCell = newRow.insertCell(2);
    totalCell.contentEditable = "true";
    totalCell.textContent = points;
    totalCell.addEventListener("blur", sortTable);
    finishOnEnter(totalCell);

    const photoCell = newRow.insertCell(3);
    photoCell.contentEditable = "false";
    renderPhotoCell(photoCell, newRow, image);

    const actionCell = newRow.insertCell(4);
    const removeBtn = document.createElement("button");
    removeBtn.textContent = "Remove";
    removeBtn.className = "btn";
    removeBtn.addEventListener("click", () => removeRow(newRow));
    actionCell.appendChild(removeBtn);

    applyRankColors();
}

export function sortTable() {
    const rows = Array.from(tbody.rows);
    rows.sort((a, b) => {
        const totalA = Number(a.cells[2].textContent) || 0;
        const totalB = Number(b.cells[2].textContent) || 0;
        return totalB - totalA;
    });

    rows.forEach((row, index) => {
        tbody.appendChild(row);
        row.cells[0].textContent = index + 1;
    });
    applyRankColors();
}

export function resetRows() {
    tbody.innerHTML = "";
    leaderboardTitle.textContent = "";
}

export function clearTable() {
    tbody.innerHTML = "";
    avgBtn.disabled = true;
    reset.disabled = true;
    searchTeam.disabled = true;
    avgValue.textContent = "";
}


export function renderTeams(teams) {
    tbody.innerHTML = "";
    for (const team of teams) addRow(team.name, team.points, team.id, team.image);
    sortTable();

    const hasRows = teams.length > 0;
    avgBtn.disabled = !hasRows;
    reset.disabled = !hasRows;
    searchTeam.disabled = !hasRows;
    avgValue.textContent = "";
}

export function getTeamsFromTable() {
    return Array.from(tbody.rows).map((row) => {
        const name = row.cells[1].textContent.trim();
        const text = row.cells[2].textContent.trim();
        const number = Number(text);
        const team = { name, points: Number.isNaN(number) ? text : number };
        if (row.dataset.id) team.id = Number(row.dataset.id); // new rows have no id
        return team;
    });
}

function applyRankColors() {
    Array.from(tbody.rows).forEach((row, index) => {
        row.classList.remove("rank-1", "rank-2", "rank-3");
        if (index < 3) row.classList.add(`rank-${index + 1}`);
    });
}

function removeRow(row) {
    row.remove();
    sortTable();

    if (tbody.rows.length === 0) {
        avgBtn.disabled = true;
        avgValue.textContent = "";
    }
}