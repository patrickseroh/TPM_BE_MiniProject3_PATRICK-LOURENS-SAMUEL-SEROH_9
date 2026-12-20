import {
    tbody,
    addRowButton,
    rowStatus,
    addLeaderboardTitle,
    addTitleBtn,
    leaderboardTitle,
    reset,
    avgBtn,
    avgValue,
    inputSearchBar,
    searchTeam,
    searchSummary,
    saveTeamsBtn,
    saveStatus
} from "./dom.js";
import { addRow, resetRows, renderTeams, getTeamsFromTable } from "./leaderboard.js";
import { setData, avg } from "./data.js";
import { saveTeams } from "./api.js";
import { selectedLeaderboardId } from "./leaderboards.js";
import "./spaces.js";

let addRowTimer = null;
avgBtn.disabled = true;
reset.disabled = true;
searchTeam.disabled = true;

document.addEventListener("DOMContentLoaded", () => {
    addRowButton.addEventListener("click", () => {
        for(let i = 0; i < 4; i++){
            setTimeout(() => {
                rowStatus.textContent = "Adding Row" + ".".repeat(i);
            }, 500 * i);
        }
        addRowButton.disabled = true;

        addRowTimer = setTimeout(() => {
            addRow();
            rowStatus.textContent = "";
            addRowButton.disabled = false;
            addRowTimer = null;
            avgBtn.disabled = false;
            reset.disabled = false;
            searchTeam.disabled = false;
        }, 2000);
    });

    function setTitle() {
        const title = addLeaderboardTitle.value.trim();
        if (title === "") return;
        leaderboardTitle.textContent = title;
        addLeaderboardTitle.value = "";
    }

    addTitleBtn.addEventListener("click", setTitle);
    addLeaderboardTitle.addEventListener("keydown", (e) => {
        if (e.key === "Enter") setTitle();
    });

    reset.addEventListener("click", () => {
        clearTimeout(addRowTimer);
        addRowTimer = null;
        rowStatus.textContent = "";
        addRowButton.disabled = false;
        resetRows();
        avgValue.textContent = "";
        reset.disabled = true;
        avgBtn.disabled = true;
    });

    avgBtn.addEventListener("click", () => {
        setData(Array.from(tbody.rows));
        const average = avg();
        for(let i = 0; i < 4; i++){
            setTimeout (() => {
                avgValue.textContent = "Calculating" + ".".repeat(i);
            }, i * 1000);
        }
        setTimeout(() => {
            avgValue.textContent = "Average of the Leaderboard is " + average.toFixed(2);
        }, 4000);
    }); 

    searchTeam.addEventListener("click", () => {
        const query = inputSearchBar.value.trim().toLowerCase();
        let found = false;
        for (let i = 0; i < tbody.rows.length; i++) {
            const row = tbody.rows[i];
            const name = row.cells[1].textContent.trim();
            if (name.toLowerCase() === query) {
                const points = row.cells[2].textContent.trim();
                searchSummary.textContent = `${name} is at position ${i + 1} with ${points} points.`;
                found = true;
                break;
            }
        }

        if (!found) searchSummary.textContent = `No team named "${inputSearchBar.value.trim()}" found.`;
        inputSearchBar.value = "";
    });

    saveTeamsBtn.addEventListener("click", async () => {
        if (selectedLeaderboardId === null) {
            saveStatus.textContent = "Select a leaderboard first.";
            return;
        }
        try {
            const saved = await saveTeams(selectedLeaderboardId, getTeamsFromTable());
            renderTeams(saved);
            saveStatus.textContent = "Saved!";
        } catch (e) {
            saveStatus.textContent = e.message;
        }
    });
});
