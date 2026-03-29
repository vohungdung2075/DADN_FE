const loginForm = document.getElementById("loginForm");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const rememberMeCheckbox = document.getElementById("rememberMe");
const usernameError = document.getElementById("usernameError");
const passwordError = document.getElementById("passwordError");
const loginError = document.getElementById("loginError");

// Mock credentials
const DEMO_CREDENTIALS = {
	username: "admin",
	email: "admin@yolohome.com",
	password: "password123",
};

// Check if user is already logged in
function checkAuthStatus() {
	const authToken = localStorage.getItem("authToken");
	if (authToken) {
		redirectToDashboard();
	}
}

// Validate form inputs
function validateForm() {
	let isValid = true;
	usernameError.textContent = "";
	passwordError.textContent = "";
	loginError.textContent = "";

	const username = usernameInput.value.trim();
	const password = passwordInput.value;

	if (!username) {
		usernameError.textContent = "Username or email is required";
		isValid = false;
	}

	if (!password) {
		passwordError.textContent = "Password is required";
		isValid = false;
	}

	if (password && password.length < 6) {
		passwordError.textContent = "Password must be at least 6 characters";
		isValid = false;
	}

	return isValid;
}

// Handle login
async function handleLogin(event) {
	event.preventDefault();

	if (!validateForm()) {
		return;
	}

	const username = usernameInput.value.trim().toLowerCase();
	const password = passwordInput.value;
	const rememberMe = rememberMeCheckbox.checked;

	try {
		// Simulate API call delay
		await new Promise((resolve) => setTimeout(resolve, 500));

		// Mock authentication
		const isValidUsername =
			username === DEMO_CREDENTIALS.username ||
			username === DEMO_CREDENTIALS.email;

		if (isValidUsername && password === DEMO_CREDENTIALS.password) {
			// Generate mock token
			const authToken =
				"token_" +
				Date.now() +
				"_" +
				Math.random().toString(36).substr(2, 9);
			localStorage.setItem("authToken", authToken);
			localStorage.setItem("username", DEMO_CREDENTIALS.username);

			if (rememberMe) {
				localStorage.setItem("rememberMe", "true");
			}

			// Log action
			console.log(
				"Login successful for user:",
				DEMO_CREDENTIALS.username,
			);
			redirectToDashboard();
		} else {
			loginError.textContent = "Invalid username or password";
			console.log("Login failed: Invalid credentials");
		}
	} catch (error) {
		loginError.textContent = "An error occurred. Please try again.";
		console.error("[Login] error:", error);
	}
}

// Redirect to dashboard
function redirectToDashboard() {
	window.location.href = "./index.html";
}

// Event listeners
if (loginForm) {
	loginForm.addEventListener("submit", handleLogin);
}

// Check if user is already logged in on page load
checkAuthStatus();
