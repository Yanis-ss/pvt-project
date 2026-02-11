// Petroleum Engineering Functions
function gamma_o(API) {
    return 141.5 / (API + 131.5);
}


function Bob_Petrosky(Rs, T, yg, yo) {
    // Constants
    const a = 0.742390;
    const b = 0.323294;
    const c = -1.202040;

    // Intermediate term F
    const F = Math.pow(Rs, a) * Math.pow(yg, b) * Math.pow(yo, c);

    // Petrosky Bo correlation
    const Bob =
        0.497069 +
        0.000862963 * (T + 460) +
        0.00182594 * F +
        0.00000318099 * Math.pow(F, 2);

    return Bob;
}



function AAE(exp_list, calc_list) {
    let totalError = 0;
    for (let i = 0; i < exp_list.length; i++) {
        totalError += Math.abs((calc_list[i] - exp_list[i]) / exp_list[i]);
    }
    return (totalError / exp_list.length) * 100;
}

// Clear all inline errors
function clearErrors() {
    const errs = document.querySelectorAll(".inline-error");
    errs.forEach(e => e.textContent = "");
}

// Add an inline error under a specific input
function addError(id, message) {
    const input = document.getElementById(id);
    if (!input) return;
    let small = input.parentElement.querySelector(".inline-error");
    if (!small) {
        small = document.createElement("small");
        small.className = "inline-error";
        input.parentElement.appendChild(small);
    }
    small.textContent = message;
}

// DOM Management
function updateOilForms() {
    const oilCount = parseInt(document.getElementById('oilCount').value);
    const oilForms = document.getElementById('oilForms');
    
    // Store current values before clearing
    let currentValues = {};
    const currentOilCount = oilForms.children.length; // Assuming each child is an oil-form
    for (let i = 0; i < currentOilCount; i++) {
        const ids = {
            T: `T${i}`,
            Rs: `Rs${i}`,
            API: `API${i}`,
            yg: `yg${i}`,
            Bo_exp: `Bo_exp${i}`,
            unit: `unit${i}`,
            Rs_unit: `Rs_unit${i}`
        };
        currentValues[i] = {
            T: document.getElementById(ids.T)?.value || '',
            Rs: document.getElementById(ids.Rs)?.value || '',
            API: document.getElementById(ids.API)?.value || '',
            yg: document.getElementById(ids.yg)?.value || '',
            Bo_exp: document.getElementById(ids.Bo_exp)?.value || '',
            unit: document.getElementById(ids.unit)?.value || 'F',
            Rs_unit: document.getElementById(ids.Rs_unit)?.value || 'scf/STB'
        };
    }
    
    oilForms.innerHTML = '';
    
    for (let i = 0; i < oilCount; i++) {
        const oilForm = document.createElement('div');
        oilForm.className = 'oil-form';
        oilForm.innerHTML = `
            <h3>Oil ${i + 1}</h3>
            <div class="form-group">
                <div class="form-field">
                    <label for="T${i}">Temperature T (°F)<select id="unit${i}"><option value="F">°F</option><option value="C">°C</option><option value="K">K</option><option value="RA">°R</option></select></label>
                    <input type="number" id="T${i}" step="0.1" placeholder="e.g., 200">
                    <small class="inline-error"></small>
                </div>
                <div class="form-field">
                    <label for="Rs${i}">Rs <select id="Rs_unit${i}"><option value="scf/STB">scf/STB</option><option value="m3/m3">m³/m³</option></select></label>
                    <input type="number" id="Rs${i}" step="0.1" placeholder="e.g., 500">
                    <small class="inline-error"></small>
                </div>
                <div class="form-field">
                    <label for="API${i}">API Gravity</label>
                    <input type="number" id="API${i}" step="0.1" placeholder="e.g., 35">
                    <small class="inline-error"></small>
                </div>
            </div>
            <div class="form-group">
                <div class="form-field">
                    <label for="yg${i}">Gas Gravity (γg)</label>
                    <input type="number" id="yg${i}" step="0.01" placeholder="e.g., 0.85">
                    <small class="inline-error"></small>
                </div>
                <div class="form-field">
                    <label for="Bo_exp${i}">Experimental Bo</label>
                    <input type="number" id="Bo_exp${i}" step="0.0001" placeholder="e.g., 1.255">
                    <small class="inline-error"></small>
                </div>
            </div>
        `;
        oilForms.appendChild(oilForm);
        
        // Restore previous values if they exist
        if (currentValues[i]) {
            document.getElementById(`T${i}`).value = currentValues[i].T;
            document.getElementById(`Rs${i}`).value = currentValues[i].Rs;
            document.getElementById(`API${i}`).value = currentValues[i].API;
            document.getElementById(`yg${i}`).value = currentValues[i].yg;
            document.getElementById(`Bo_exp${i}`).value = currentValues[i].Bo_exp;
            document.getElementById(`unit${i}`).value = currentValues[i].unit;
            document.getElementById(`Rs_unit${i}`).value = currentValues[i].Rs_unit;
        }
    }
}

function calculateBo() {
    clearErrors();

    const oilCount = parseInt(document.getElementById('oilCount').value);
    const Bo_exp_list = [];
    const Bo_calc_list = [];
    const results = [];

    let hasError = false;

    for (let i = 0; i < oilCount; i++) {
        const ids = {
            T: `T${i}`,
            Rs: `Rs${i}`,
            API: `API${i}`,
            yg: `yg${i}`,
            Bo_exp: `Bo_exp${i}`,
            unit: `unit${i}`,
            Rs_unit: `Rs_unit${i}`
        };

        const T = parseFloat(document.getElementById(ids.T).value);
        let Rs = parseFloat(document.getElementById(ids.Rs).value);
        const API = parseFloat(document.getElementById(ids.API).value);
        const yg = parseFloat(document.getElementById(ids.yg).value);
        const Bo_exp = parseFloat(document.getElementById(ids.Bo_exp).value);
        const unit = document.getElementById(ids.unit).value;
        const Rs_unit = document.getElementById(ids.Rs_unit).value;
        // List of values to check
        const checks = [
            { value: T, id: ids.T, name: "Temperature" },
            { value: Rs, id: ids.Rs, name: "Rs" },
            { value: API, id: ids.API, name: "API Gravity" },
            { value: yg, id: ids.yg, name: "Gas Gravity" },
            { value: Bo_exp, id: ids.Bo_exp, name: "Experimental Bo" }
        ];

        // Validate each input
        checks.forEach(c => {
            if (isNaN(c.value)) {
                addError(c.id, `${c.name} is missing or invalid`);
                hasError = true;
            } else if (c.value <= 0) {
                addError(c.id, `${c.name} must be > 0`);
                hasError = true;
            }
        });

        if (hasError) continue;

        // Convert Rs to scf/STB if in m³/m³
        if (Rs_unit === 'm3/m3') {
            Rs = Rs / 0.1781;
        }

        // Convert T to Fahrenheit
        let T_f = T;
        if (unit === 'C') {
            T_f = T * 9 / 5 + 32;
        } else if (unit === 'K') {
            T_f = (T - 273.15) * 9 / 5 + 32;
        } else if (unit === 'RA') {
            T_f = T - 459.67;
        }

        const yo = gamma_o(API);
        const Bo_calc = Bob_Petrosky(Rs, T_f, yg, yo);
        const error = ((Bo_calc - Bo_exp) / Bo_exp) * 100;

        // Catch NaN in formula results
        if (isNaN(Bo_calc)) {
            addError(ids.Rs, "Invalid result: check Rs");
            addError(ids.T, "Invalid result: check Temperature");
            addError(ids.API, "Invalid result: check API");
            addError(ids.yg, "Invalid result: check Gas Gravity");
            hasError = true;
            continue;
        }

        Bo_exp_list.push(Bo_exp);
        Bo_calc_list.push(Bo_calc);

        results.push({
            oilNumber: i + 1,
            Bo_exp: Bo_exp,
            Bo_calc: Bo_calc,
            error: error,
            yo: yo
        });
    }

    if (hasError) return;

    const aae_value = AAE(Bo_exp_list, Bo_calc_list);
    displayResults(results, aae_value);
}

function displayResults(results, aae_value) {
    const resultsSection = document.getElementById('resultsSection');
    const resultsTable = document.getElementById('resultsTable');
    const aaeResult = document.getElementById('aaeResult');

    let tableHTML = `
        <table class="results-table">
            <thead>
                <tr>
                    <th>Oil</th>
                    <th>Oil SG (γo)</th>
                    <th>Experimental Bo</th>
                    <th>Bob Petrosky</th>
                    <th>Error %</th>
                </tr>
            </thead>
            <tbody>
    `;

    results.forEach(result => {
        const errorClass = result.error >= 0 ? 'error-positive' : 'error-negative';
        tableHTML += `
            <tr>
                <td>${result.oilNumber}</td>
                <td>${result.yo.toFixed(4)}</td>
                <td>${result.Bo_exp.toFixed(4)}</td>
                <td>${result.Bo_calc.toFixed(4)}</td>
                <td class="${errorClass}">${result.error.toFixed(2)}%</td>
            </tr>
        `;
    });

    tableHTML += '</tbody></table>';
    resultsTable.innerHTML = tableHTML;

    aaeResult.innerHTML = `
        <h3>Average Absolute Error (AAE)</h3>
        <div class="aae-value">${aae_value.toFixed(2)}%</div>
    `;

    resultsSection.style.display = 'block';
    resultsSection.scrollIntoView({ behavior: 'smooth' });
}

document.addEventListener('DOMContentLoaded', function() {
    updateOilForms();
    document.getElementById('oilCount').addEventListener('change', updateOilForms);
});




// --- Utility: show message on page  ---
function showMessage(text) {
    const msgEl = document.getElementById("message");
    if (msgEl) msgEl.innerText = text;
    console.log("[PVT message] " + text);
}

// --- Migrate old data if exists ---
function migrateOldData() {
    const oldData = localStorage.getItem("pvtData");
    if (oldData) {
        const savedData = JSON.parse(localStorage.getItem("pvtSaves") || "{}");
        savedData["Default"] = JSON.parse(oldData);  // Migrate to "Default"
        localStorage.setItem("pvtSaves", JSON.stringify(savedData));
        localStorage.removeItem("pvtData");  // Clean up old key
        showMessage("✓ Migrated old data to 'Default'");
    }
}

// --- SAVE ---
function saveValues() {
    try {
        migrateOldData();  // Ensure old data is migrated

        const name = prompt("Enter a name for this save (e.g., oil1):");
        if (!name || name.trim() === "") {
            showMessage("⚠ Save cancelled: No name provided.");
            return;
        }

        const oilForms = document.getElementById("oilForms");
        if (!oilForms) {
            showMessage("⚠ Can't find oilForms container.");
            return;
        }

        // Determine number of oil entries currently rendered
        const count = oilForms.children.length;
        const saveData = { oilCount: count, oils: [] };

        for (let i = 0; i < count; i++) {
            // If an input is missing, save empty string to keep indexes consistent
            const T = document.getElementById(`T${i}`)?.value ?? "";
            const Rs = document.getElementById(`Rs${i}`)?.value ?? "";
            const API = document.getElementById(`API${i}`)?.value ?? "";
            const yg = document.getElementById(`yg${i}`)?.value ?? "";
            const Bo_exp = document.getElementById(`Bo_exp${i}`)?.value ?? "";
            const unit = document.getElementById(`unit${i}`)?.value ?? "F";
            const Rs_unit = document.getElementById(`Rs_unit${i}`)?.value ?? "scf/STB";
            saveData.oils.push({ T, Rs, API, yg, Bo_exp, unit, Rs_unit });
        }

        const savedData = JSON.parse(localStorage.getItem("pvtSaves") || "{}");
        savedData[name.trim()] = saveData;
        localStorage.setItem("pvtSaves", JSON.stringify(savedData));
        showMessage("✓ Saved as '" + name.trim() + "'!");
    } catch (err) {
        console.error("Save error:", err);
        showMessage("⚠ Save failed (check console).");
    }
}

// --- LOAD ---
function loadValues() {
    try {
        migrateOldData();  // Ensure old data is migrated

        const savedData = JSON.parse(localStorage.getItem("pvtSaves") || "{}");
        const keys = Object.keys(savedData);

        if (keys.length === 0) {
            showMessage("⚠ No saved data found.");
            return;
        }

        // Populate the dropdown
        const select = document.getElementById("loadSelect");
        select.innerHTML = "";
        keys.forEach(key => {
            const option = document.createElement("option");
            option.value = key;
            option.text = key;
            select.appendChild(option);
        });

        // Show the load options
        document.getElementById("loadOptions").style.display = "block";
        showMessage("Select a set to load or delete.");
    } catch (err) {
        console.error("Load error:", err);
        showMessage("⚠ Load failed (check console).");
    }
}

// --- LOAD SELECTED ---
function loadSelected() {
    try {
        const selected = document.getElementById("loadSelect").value;
        const savedData = JSON.parse(localStorage.getItem("pvtSaves") || "{}");
        const data = savedData[selected];

        if (!data) {
            showMessage("⚠ Selected save not found.");
            return;
        }

        // Ensure oilCount input exists
        const oilCountInput = document.getElementById("oilCount");
        if (!oilCountInput) {
            showMessage("⚠ Can't find oilCount input.");
            return;
        }

        // Restore oilCount and re-render forms
        oilCountInput.value = data.oilCount ?? data.oils.length ?? 0;
        updateOilForms();  // Must exist in your code

        // Populate fields (guard in case some inputs are missing)
        for (let i = 0; i < (data.oils?.length ?? 0); i++) {
            const row = data.oils[i] || {};
            const tEl = document.getElementById(`T${i}`);
            const rsEl = document.getElementById(`Rs${i}`);
            const apiEl = document.getElementById(`API${i}`);
            const ygEl = document.getElementById(`yg${i}`);
            const boEl = document.getElementById(`Bo_exp${i}`);
            const unitEl = document.getElementById(`unit${i}`);
            const rsUnitEl = document.getElementById(`Rs_unit${i}`);

            if (tEl) tEl.value = row.T ?? "";
            if (rsEl) rsEl.value = row.Rs ?? "";
            if (apiEl) apiEl.value = row.API ?? "";
            if (ygEl) ygEl.value = row.yg ?? "";
            if (boEl) boEl.value = row.Bo_exp ?? "";
            if (unitEl) unitEl.value = row.unit ?? "F";
            if (rsUnitEl) rsUnitEl.value = row.Rs_unit ?? "scf/STB";
        }

        // Hide the load options
        document.getElementById("loadOptions").style.display = "none";
        showMessage("✓ Loaded '" + selected + "' successfully!");
    } catch (err) {
        console.error("Load selected error:", err);
        showMessage("⚠ Load failed (check console).");
    }
}

// --- DELETE SELECTED (new function) ---
function deleteSelected() {
    try {
        const selected = document.getElementById("loadSelect").value;
        const savedData = JSON.parse(localStorage.getItem("pvtSaves") || "{}");

        if (!savedData[selected]) {
            showMessage("⚠ Selected save not found.");
            return;
        }

        // Confirm deletion
        if (!confirm(`Are you sure you want to delete the save '${selected}'?`)) {
            return;
        }

        delete savedData[selected];
        localStorage.setItem("pvtSaves", JSON.stringify(savedData));

        // Refresh the dropdown
        const keys = Object.keys(savedData);
        const select = document.getElementById("loadSelect");
        select.innerHTML = "";
        if (keys.length === 0) {
            // No more saves, hide options
            document.getElementById("loadOptions").style.display = "none";
            showMessage("✓ Deleted '" + selected + "'. No more saves.");
        } else {
            keys.forEach(key => {
                const option = document.createElement("option");
                option.value = key;
                option.text = key;
                select.appendChild(option);
            });
            showMessage("✓ Deleted '" + selected + "'. Select another or close.");
        }
    } catch (err) {
        console.error("Delete error:", err);
        showMessage("⚠ Delete failed (check console).");
    }
}

// --- RESET ---
function resetValues() {
    try {
        // Clear existing inputs
        const oilForms = document.getElementById("oilForms");
        if (oilForms) {
            const count = oilForms.children.length;
            for (let i = 0; i < count; i++) {
                const ids = [`T${i}`, `Rs${i}`, `API${i}`, `yg${i}`, `Bo_exp${i}`, `Rs_unit${i}`];
                ids.forEach(id => {
                    const el = document.getElementById(id);
                    if (el) el.value = id === `Rs_unit${i}` ? "scf/STB" : "";
                });
                const unitEl = document.getElementById(`unit${i}`);
                if (unitEl) unitEl.value = "F";
            }
        }

        // Also clear oilCount input
        const oilCountInput = document.getElementById("oilCount");
        if (oilCountInput) oilCountInput.value = "";

        document.getElementById("resultsTable").innerHTML = "";
        document.getElementById("aaeResult").innerHTML = "";
        document.getElementById("resultsSection").style.display = "none";
        document.getElementById("oilCount").value = 1;
        updateOilForms();

        // Hide the load options after reset
        document.getElementById("loadOptions").style.display = "none";

        showMessage("✓ All data cleared!");
    } catch (err) {
        console.error("Reset error:", err);
        showMessage("⚠ Reset failed (check console).");
    }
}


// --- Wait until DOM ready ---
document.addEventListener("DOMContentLoaded", function () {
    // Safe-get helper
    function safeGet(id) {
        return document.getElementById(id);
    }

    // --- Attach event listeners (only if the buttons exist) ---
    const saveBtn = safeGet("saveBtn");
    const loadBtn = safeGet("loadBtn");
    const resetBtn = safeGet("reset");
    const loadSelectedBtn = safeGet("loadSelected");
    const deleteSelectedBtn = safeGet("deleteSelected");

    if (saveBtn) saveBtn.addEventListener("click", saveValues);
    else console.warn("saveBtn not found");

    if (loadBtn) loadBtn.addEventListener("click", loadValues);
    else console.warn("loadBtn not found");

    if (loadSelectedBtn) loadSelectedBtn.addEventListener("click", loadSelected);
    else console.warn("loadSelected button not found");

    if (deleteSelectedBtn) deleteSelectedBtn.addEventListener("click", deleteSelected);
    else console.warn("deleteSelected button not found");

    if (resetBtn) resetBtn.addEventListener("click", resetValues);
    else console.warn("reset button not found");
});

// Toggle info panel
function toggleInfo() {
    const body = document.querySelector('.info-panel .panel-body');
    body.classList.toggle('collapsed');
}



document.getElementById("downloadPDF").addEventListener("click", function () {
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF();

    pdf.setFontSize(18);
    pdf.text("Bo Calculation Results", 14, 20);

    // Get table HTML
    const table = document.querySelector(".results-table");

    if (!table) {
        alert("No results to export!");
        return;
    }

    pdf.autoTable({
        html: ".results-table",
        startY: 30,
        theme: "grid",
        styles: {
            fontSize: 10,
        }
    });

    // Add AAE value
    const aae = document.querySelector(".aae-value")?.innerText || "";
    pdf.text(`Average Absolute Error (AAE): ${aae}`, 14, pdf.lastAutoTable.finalY + 15);

    pdf.save("Bo_Results.pdf");
});
