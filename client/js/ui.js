const tempEl = document.getElementById("temperatureValue");
const humidityEl = document.getElementById("humidityValue");
const lightLevelEl = document.getElementById("lightLevelValue");
const tempUpdatedEl = document.getElementById("tempUpdatedAt");
const humidityUpdatedEl = document.getElementById("humidityUpdatedAt");
const lightLevelUpdatedEl = document.getElementById("lightLevelUpdatedAt");
const fanStateEl = document.getElementById("fanState");
const lightStateTextEl = document.getElementById("lightStateText");
const lightOnBtn = document.getElementById("lightOnBtn");
const lightOffBtn = document.getElementById("lightOffBtn");
const doorStateEl = document.getElementById("doorState");
const doorOpenBtn = document.getElementById("doorOpenBtn");
const doorCloseBtn = document.getElementById("doorCloseBtn");
const antiTheftStateEl = document.getElementById("antiTheftState");
const antiTheftOnBtn = document.getElementById("antiTheftOnBtn");
const antiTheftOffBtn = document.getElementById("antiTheftOffBtn");
const lastUpdatedEl = document.getElementById("lastUpdated");
const fanOnBtn = document.getElementById("fanOnBtn");
const fanOffBtn = document.getElementById("fanOffBtn");
const fanUpdatedAtEl = document.getElementById("fanUpdatedAt");
const lightUpdatedAtEl = document.getElementById("lightUpdatedAt");
const doorUpdatedAtEl = document.getElementById("doorUpdatedAt");
const antiTheftUpdatedAtEl = document.getElementById("antiTheftUpdatedAt");
const activityLogEl = document.getElementById("activityLog");
const logoutBtn = document.getElementById("logoutBtn");

const chartCtx = document.getElementById("temperatureChart");
const temperatureChart =
	typeof window.Chart !== "undefined" && chartCtx
		? new Chart(chartCtx, {
				type: "line",
				data: {
					labels: [],
					datasets: [
						{
							label: "Temperature",
							data: [],
							borderColor: "#6750A4",
							backgroundColor: "rgba(103, 80, 164, 0.16)",
							fill: true,
							tension: 0.35,
							pointRadius: 3,
							pointHoverRadius: 5,
						},
					],
				},
				options: {
					plugins: {
						legend: {
							display: true,
							labels: {
								color: "#49454F",
								boxWidth: 14,
							},
						},
					},
					scales: {
						x: {
							grid: {
								color: "rgba(121, 116, 126, 0.16)",
							},
							ticks: {
								color: "#49454F",
							},
						},
						y: {
							grid: {
								color: "rgba(121, 116, 126, 0.16)",
							},
							ticks: {
								color: "#49454F",
							},
						},
					},
				},
			})
		: null;

function formatTime(isoTime) {
	if (!isoTime) {
		return "--";
	}

	return new Date(isoTime).toLocaleString();
}

function setFanState(state) {
	if (!fanStateEl) {
		return;
	}

	fanStateEl.textContent = state;
	fanStateEl.classList.remove(
		"fan-state-on",
		"fan-state-off",
		"fan-state-unknown",
	);

	if (state === "ON") {
		fanStateEl.classList.add("fan-state-on");
		return;
	}

	if (state === "OFF") {
		fanStateEl.classList.add("fan-state-off");
		return;
	}

	fanStateEl.classList.add("fan-state-unknown");
}

function setLightState(state) {
	if (!lightStateTextEl) {
		return;
	}

	const isOn = state === "ON";
	lightStateTextEl.textContent = isOn ? "ON" : "OFF";
	lightStateTextEl.classList.remove(
		"fan-state-on",
		"fan-state-off",
		"fan-state-unknown",
	);
	lightStateTextEl.classList.add(isOn ? "fan-state-on" : "fan-state-off");
}

function setDoorState(state) {
	if (!doorStateEl) {
		return;
	}

	doorStateEl.textContent = state;
	doorStateEl.classList.remove("fan-state-on", "fan-state-off");
	doorStateEl.classList.add(state === "OPEN" ? "fan-state-on" : "fan-state-off");
}

function setAntiTheftState(state) {
	if (!antiTheftStateEl) {
		return;
	}

	antiTheftStateEl.textContent = state;
	antiTheftStateEl.classList.remove("fan-state-on", "fan-state-off");
	antiTheftStateEl.classList.add(state === "ON" ? "fan-state-on" : "fan-state-off");
}

function renderActivityLogs(items) {
	if (!activityLogEl) {
		return;
	}

	if (!items || items.length === 0) {
		activityLogEl.innerHTML = '<li class="meta-text">No activity yet</li>';
		return;
	}

	activityLogEl.innerHTML = items
		.map((item) => {
			const time = new Date(item.time).toLocaleTimeString();
			return `<li>${time} - ${item.message}</li>`;
		})
		.join("");
}

async function refreshActivityLogs() {
	try {
		const result = await fetchActivityLogs(8);
		if (result.success) {
			renderActivityLogs(result.data);
		}
	} catch (error) {
		console.error("[UI] refreshActivityLogs error:", error);
	}
}

function updateLatestUI(data) {
	if (tempEl) {
		tempEl.textContent = data.temperature ?? "--";
	}

	if (humidityEl) {
		humidityEl.textContent = data.humidity ?? "--";
	}

	if (lightLevelEl) {
		lightLevelEl.textContent = data.lightLevel ?? "--";
	}

	if (lastUpdatedEl) {
		lastUpdatedEl.textContent = formatTime(data.updatedAt);
	}

	if (tempUpdatedEl) {
		tempUpdatedEl.textContent = formatTime(data.updatedAt);
	}

	if (humidityUpdatedEl) {
		humidityUpdatedEl.textContent = formatTime(data.updatedAt);
	}

	if (lightLevelUpdatedEl) {
		lightLevelUpdatedEl.textContent = formatTime(data.updatedAt);
	}
}

function appendChartPoint(temperature, isoTime) {
	if (!temperatureChart) {
		return;
	}

	temperatureChart.data.labels.push(new Date(isoTime).toLocaleTimeString());
	temperatureChart.data.datasets[0].data.push(temperature);

	if (temperatureChart.data.labels.length > 20) {
		temperatureChart.data.labels.shift();
		temperatureChart.data.datasets[0].data.shift();
	}

	temperatureChart.update();

	if (lastUpdatedEl) {
		lastUpdatedEl.textContent = formatTime(isoTime);
	}
}


async function loadInitialData() {
	try {
		const latest = await fetchLatestSensors();
		if (latest.success) {
			updateLatestUI(latest.data);
		}

		if (temperatureChart) {
			const history = await fetchSensorHistory("temperature", 20);
			if (history.success) {
				const tempPoints = history.data.slice().reverse();

				tempPoints.forEach((item) => {
					appendChartPoint(item.value, item.time);
				});
			}
		}

		await refreshActivityLogs();
	} catch (error) {
		console.error("[UI] loadInitialData error:", error);
	}
}

async function handleControl(device, command) {
	try {
		const result = await sendDeviceCommand(device, command);
		if (result.success) {
			if (device === "fan") {
				setFanState(command);
				if (fanUpdatedAtEl) {
					fanUpdatedAtEl.textContent = formatTime(
						new Date().toISOString(),
					);
				}
			}

			if (device === "light") {
				setLightState(command);
				if (lightUpdatedAtEl) {
					lightUpdatedAtEl.textContent = formatTime(
						new Date().toISOString(),
					);
				}
			}

			if (device === "door") {
				setDoorState(command);
				if (doorUpdatedAtEl) {
					doorUpdatedAtEl.textContent = formatTime(
						new Date().toISOString(),
					);
				}
			}

			if (device === "anti-theft") {
				setAntiTheftState(command);
				if (antiTheftUpdatedAtEl) {
					antiTheftUpdatedAtEl.textContent = formatTime(
						new Date().toISOString(),
					);
				}
			}

			await refreshActivityLogs();
		}
	} catch (error) {
		console.error("[UI] handleControl error:", error);
	}
}

if (fanOnBtn) {
	fanOnBtn.addEventListener("click", () => handleControl("fan", "ON"));
}

if (fanOffBtn) {
	fanOffBtn.addEventListener("click", () => handleControl("fan", "OFF"));
}

if (lightOnBtn) {
	lightOnBtn.addEventListener("click", () => handleControl("light", "ON"));
}

if (lightOffBtn) {
	lightOffBtn.addEventListener("click", () => handleControl("light", "OFF"));
}

if (doorOpenBtn) {
	doorOpenBtn.addEventListener("click", () => handleControl("door", "OPEN"));
}

if (doorCloseBtn) {
	doorCloseBtn.addEventListener("click", () => handleControl("door", "CLOSED"));
}

if (antiTheftOnBtn) {
	antiTheftOnBtn.addEventListener("click", () => handleControl("anti-theft", "ON"));
}

if (antiTheftOffBtn) {
	antiTheftOffBtn.addEventListener("click", () => handleControl("anti-theft", "OFF"));
}

setFanState("OFF");
setLightState("OFF");
setDoorState("CLOSED");
setAntiTheftState("OFF");
if (fanUpdatedAtEl) {
	fanUpdatedAtEl.textContent = "--";
}

if (lightUpdatedAtEl) {
	lightUpdatedAtEl.textContent = "--";
}

if (doorUpdatedAtEl) {
	doorUpdatedAtEl.textContent = "--";
}

if (antiTheftUpdatedAtEl) {
	antiTheftUpdatedAtEl.textContent = "--";
}

// Authentication check
function checkAuth() {
	const authToken = localStorage.getItem("authToken");
	if (!authToken) {
		window.location.href = "./login.html";
		return false;
	}
	return true;
}

// Logout handler
function handleLogout() {
	localStorage.removeItem("authToken");
	localStorage.removeItem("username");
	localStorage.removeItem("rememberMe");
	window.location.href = "./login.html";
}

if (logoutBtn) {
	logoutBtn.addEventListener("click", handleLogout);
}

// Check authentication on page load
if (!checkAuth()) {
	throw new Error("Not authenticated");
}

subscribeSensorUpdates((payload) => {
	if (payload.type === "snapshot") {
		if (tempEl) {
			tempEl.textContent = payload.temperature;
		}

		if (humidityEl) {
			humidityEl.textContent = payload.humidity;
		}

		if (lightLevelEl) {
			lightLevelEl.textContent = payload.lightLevel;
		}

		appendChartPoint(payload.temperature, payload.time);
		return;
	}
});

loadInitialData();
