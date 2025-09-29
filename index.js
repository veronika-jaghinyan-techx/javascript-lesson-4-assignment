import {
	errorMessages,
	isValidEmail,
	isValidPhone,
	transformData,
} from "./utils.js";

document.addEventListener("DOMContentLoaded", () => {
	const submitForm = document.getElementById("submitForm");
	const referralSelect = document.getElementById("referralSelect");
	const otherReferralField = document.getElementById("otherReferralField");
	const modal = document.getElementById("successModal");
	const inputs = document.querySelectorAll(
		"fieldset input[required], fieldset select[required], fieldset textarea[required], fieldset input[id='email']"
	);

	function toggleModal(isVisible) {
		modal.classList.toggle("d-flex", isVisible);
		modal.classList.toggle("d-none", !isVisible);

		document.body.style.overflow = isVisible ? "hidden" : "";
	}

	function validateFieldset(fieldset) {
		const inputToValidate = fieldset.querySelector("input, select, textarea");

		if (!inputToValidate) {
			fieldset.classList.remove("error-bg", "success-bg");
			return true;
		}

		const inputValue = inputToValidate.value.trim();
		const { id: fieldsetId } = fieldset;
		const isRequired =
			inputToValidate.hasAttribute("required") &&
			fieldsetId !== "otherReferralField";

		const validationRules = {
			// Basic required check for all required fields
			required: () => isRequired && inputValue === "",

			// Group-based requirement (full name, address groups)
			fullNameField: () =>
				fieldsetId === "fullNameField" && checkGroupRequirement(fieldset),
			addressField: () =>
				fieldsetId === "addressField" && checkGroupRequirement(fieldset),

			// Conditional requirement ('other' field)
			otherReferralField: () =>
				fieldsetId === "otherReferralField" &&
				referralSelect.value === "other" &&
				inputValue === "",

			// Format validation (only if value is present)
			emailField: () =>
				fieldsetId === "emailField" &&
				inputValue !== "" &&
				!isValidEmail(inputValue),
			phoneField: () =>
				fieldsetId === "phoneField" &&
				inputValue !== "" &&
				!isValidPhone(inputValue),
		};

		let isValid = true;
		let errorMessage = errorMessages.REQUIRED;

		for (const key in validationRules) {
			if (validationRules[key]()) {
				isValid = false;
				if (key === "emailField") {
					errorMessage = errorMessages.INVALID_EMAIL;
				} else if (key === "phoneField") {
					errorMessage = errorMessages.INVALID_PHONE;
				}
				break;
			}
		}

		return applyValidationStyles(fieldset, isValid, errorMessage);
	}

	function checkGroupRequirement(fieldset) {
		const inputs = fieldset.querySelectorAll("[required]");
		return !Array.from(inputs).every((input) => input.value.trim() !== "");
	}

	function applyValidationStyles(fieldset, isValid, errorMessage) {
		const errorMsgElement = fieldset.querySelector(".error-msg");
		const inputsInGroup = fieldset.querySelectorAll("input, select, textarea");
		const { id: fieldsetId } = fieldset;

		fieldset.classList.remove("error-bg", "success-bg");
		inputsInGroup.forEach((input) => input.classList.remove("error-border"));

		if (!isValid) {
			fieldset.classList.add("error-bg");

			inputsInGroup.forEach((input) => {
				const isFormatError =
					fieldsetId === "emailField" || fieldsetId === "phoneField";
				const isEmpty = input.value.trim() === "";
				const isNotStreet2 = input.id !== "street2";

				if ((isEmpty || isFormatError) && isNotStreet2) {
					input.classList.add("error-border");
				}
			});

			if (errorMsgElement) {
				errorMsgElement.textContent = errorMessage;
				errorMsgElement.hidden = false;
			}

			return false;
		} else {
			const hasValue =
				fieldset.querySelector("input, select, textarea").value.trim() !== "";
			const isGroupField =
				fieldsetId === "fullNameField" || fieldsetId === "addressField";

			if (hasValue || isGroupField) {
				fieldset.classList.add("success-bg");
			}

			if (errorMsgElement) {
				errorMsgElement.hidden = true;
				errorMsgElement.textContent = "";
			}

			return true;
		}
	}

	function handleSubmit(e) {
		e.preventDefault();

		let isFormValid = true;
		const fieldsets = document.querySelectorAll("fieldset[id]");

		fieldsets.forEach((fieldset) => {
			if (fieldset.querySelector(".error-msg") && !validateFieldset(fieldset)) {
				isFormValid = false;
			}
		});

		if (isFormValid) {
			const formData = new FormData(submitForm);
			const data = transformData(formData);

			localStorage.setItem("customerDetails", JSON.stringify(data));
			console.log("customerDetails", data);

			toggleModal(true);
			submitForm.reset();

			otherReferralField.hidden = true;

			document
				.querySelectorAll(".success-bg")
				.forEach((el) => el.classList.remove("success-bg"));
			document.body.scrollIntoView({ behavior: "smooth", block: "start" });
		} else {
			const firstErrorElement = document.querySelector(".error-bg");

			if (firstErrorElement) {
				firstErrorElement.scrollIntoView({
					behavior: "smooth",
					block: "center",
				});
			}
		}
	}

	// Trigger the Referral select change to show the 'Other' input when 'Other' option is selected.
	referralSelect.addEventListener("change", () => {
		if (referralSelect.value === "other") {
			otherReferralField.hidden = false;
		} else {
			otherReferralField.hidden = true;
		}
	});

	modal.addEventListener("click", (e) => {
		if (e.target === modal) {
			toggleModal(false);
		}
	});

	// Validate the parent fieldset whenever a required input, select, or textarea changes
	inputs.forEach((input) => {
		input.addEventListener("change", () => {
			const fieldset = input.closest("fieldset");
			validateFieldset(fieldset);
		});
	});
	submitForm.addEventListener("submit", handleSubmit);
});
