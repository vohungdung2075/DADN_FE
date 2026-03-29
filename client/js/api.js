const mockStore = {
	temperature: 31.2,
	humidity: 57.4,
	lightLevel: 420,
	fanState: "OFF",
	lightState: "OFF",
	doorState: "CLOSED",
	antiTheftState: "OFF",
	updatedAt: new Date().toISOString(),
	history: {
		temperature: [],
	},
	actionLogs: [],
};

const subscribers = [];

function randomDrift(value, min, max, delta) {
	const next = value + (Math.random() * 2 - 1) * delta;
	return Number(Math.min(max, Math.max(min, next)).toFixed(1));
}

function addActionLog(message) {
	const now = new Date().toISOString();
	mockStore.actionLogs.unshift({ time: now, message });

	if (mockStore.actionLogs.length > 20) {
		mockStore.actionLogs.pop();
	}
}

function seedHistory() {
	const now = Date.now();
	for (let i = 24; i >= 1; i -= 1) {
		const time = new Date(now - i * 60 * 1000).toISOString();
		const temperature = randomDrift(mockStore.temperature, 28, 35, 0.8);

		mockStore.history.temperature.push({ value: temperature, time });
	}

	const latestTemp = mockStore.history.temperature.at(-1);
	mockStore.temperature = latestTemp.value;
	mockStore.updatedAt = latestTemp.time;
}

function pushSensorTick() {
	const now = new Date().toISOString();
	mockStore.temperature = randomDrift(mockStore.temperature, 28, 35, 0.45);
	mockStore.humidity = randomDrift(mockStore.humidity, 45, 70, 0.95);
	mockStore.lightLevel = Math.round(
		randomDrift(mockStore.lightLevel, 180, 850, 65),
	);
	mockStore.updatedAt = now;

	mockStore.history.temperature.push({
		value: mockStore.temperature,
		time: now,
	});

	if (mockStore.history.temperature.length > 150) {
		mockStore.history.temperature.shift();
	}

	subscribers.forEach((callback) => {
		callback({
			type: "snapshot",
			temperature: mockStore.temperature,
			humidity: mockStore.humidity,
			lightLevel: mockStore.lightLevel,
			time: now,
		});
	});
}

seedHistory();
setInterval(pushSensorTick, 5000);

async function fetchLatestSensors() {
	return {
		success: true,
		data: {
			temperature: mockStore.temperature,
			humidity: mockStore.humidity,
			lightLevel: mockStore.lightLevel,
			updatedAt: mockStore.updatedAt,
		},
	};
}

async function fetchSensorHistory(type = "temperature", limit = 20) {
	const rows = mockStore.history[type] || [];
	const safeLimit = Math.max(1, Number(limit) || 20);

	return {
		success: true,
		data: rows.slice(-safeLimit).reverse(),
	};
}

async function sendDeviceCommand(device, command) {
	const normalizedDevice = String(device).toLowerCase();
	const normalizedCommand = String(command).toUpperCase();

	if (normalizedDevice === "fan") {
		if (!["ON", "OFF"].includes(normalizedCommand)) {
			return { success: false, message: "Unsupported command" };
		}

		mockStore.fanState = normalizedCommand;
		console.log(`Da gui lenh len MQTT: FAN_${normalizedCommand}`);
		addActionLog(`Fan set to ${normalizedCommand}`);
		return { success: true, message: "Mock command applied" };
	}

	if (normalizedDevice === "light") {
		if (!["ON", "OFF"].includes(normalizedCommand)) {
			return { success: false, message: "Unsupported command" };
		}

		mockStore.lightState = normalizedCommand;
		console.log(`Da gui lenh len MQTT: LIGHT_${normalizedCommand}`);
		addActionLog(`Light set to ${normalizedCommand}`);
		return { success: true, message: "Mock command applied" };
	}

	if (normalizedDevice === "door") {
		if (!["OPEN", "CLOSED"].includes(normalizedCommand)) {
			return { success: false, message: "Unsupported command" };
		}

		mockStore.doorState = normalizedCommand;
		console.log(`Da gui lenh len MQTT: DOOR_${normalizedCommand}`);
		addActionLog(`Door set to ${normalizedCommand}`);
		return { success: true, message: "Mock command applied" };
	}

	if (normalizedDevice === "anti-theft") {
		if (!["ON", "OFF"].includes(normalizedCommand)) {
			return { success: false, message: "Unsupported command" };
		}

		mockStore.antiTheftState = normalizedCommand;
		console.log(`Da gui lenh len MQTT: ANTI_THEFT_${normalizedCommand}`);
		addActionLog(`Anti-Theft mode set to ${normalizedCommand}`);
		return { success: true, message: "Mock command applied" };
	}

	return { success: false, message: "Unsupported device" };
}

async function fetchDeviceState() {
	return {
		success: true,
		data: {
			fanState: mockStore.fanState,
			lightState: mockStore.lightState,
			doorState: mockStore.doorState,
			antiTheftState: mockStore.antiTheftState,
		},
	};
}

async function fetchActivityLogs(limit = 8) {
	const safeLimit = Math.max(1, Number(limit) || 8);
	return {
		success: true,
		data: mockStore.actionLogs.slice(0, safeLimit),
	};
}

function subscribeSensorUpdates(callback) {
	subscribers.push(callback);

	return () => {
		const index = subscribers.indexOf(callback);
		if (index >= 0) {
			subscribers.splice(index, 1);
		}
	};
}
