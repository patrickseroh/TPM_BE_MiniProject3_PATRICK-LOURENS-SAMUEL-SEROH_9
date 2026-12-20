import { 
    leaderboardTitle, 
    tbody, 
    avgBtn, 
    avgValue, 
    reset, 
    searchTeam 
} from "./dom.js";

function finishOnEnter(cell) {
    cell.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            cell.blur();
        }
    });
}

export function addRow(name = "", points = 0) {
    const newRow = tbody.insertRow();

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

    const actionCell = newRow.insertCell(3);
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
    for (const team of teams) addRow(team.name, team.points);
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
        return { name, points: Number.isNaN(number) ? text : number };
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