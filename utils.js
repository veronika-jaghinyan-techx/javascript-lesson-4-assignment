export const errorMessages = {
	REQUIRED: "This field is required.",
	INVALID_EMAIL: "Enter a valid e-mail address.",
	INVALID_PHONE: "Enter a valid phone number.",
};

export function isValidEmail(email) {
	const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

	return emailRegex.test(email);
}

export function isValidPhone(value) {
	const phoneRegex = /^[0-9]*$/;

	return phoneRegex.test(value);
}

export function transformData(formData) {
	const data = {};

	for (const [key, value] of formData.entries()) {
		if (data[key]) {
			if (Array.isArray(data[key])) {
				data[key].push(value);
			} else {
				data[key] = [data[key], value];
			}
		} else {
			data[key] = value;
		}
	}

	const transformed = {
		fullName: {
			firstName: data.firstName,
			lastName: data.lastName,
		},
		address: {
			street1: data.street1,
			street2: data.street2,
			city: data.city,
			state: data.state,
			zip: data.zip,
		},
		contact: {
			phone: data.phone,
			email: data.email,
		},
		referral: {
			referral: data.referral,
			otherReferral: data.otherReferral,
		},
		feedback: data.feedback,
		suggestions: data.suggestions,
		recommend: data.recommend,
		referrer: [
			{
				fullName: data.referrerFullName1,
				address: data.referrerAddress1,
				contactNumber: data.referrerContactNumber1,
			},
			{
				fullName: data.referrerFullName2,
				address: data.referrerAddress2,
				contactNumber: data.referrerContactNumber2,
			},
		],
	};

	return transformed;
}
