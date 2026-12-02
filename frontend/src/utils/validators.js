const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^[+]?[\d\s().-]{7,24}$/;

export function validateEmployeeForm(values) {
  const errors = {};

  if (!values.full_name?.trim() || values.full_name.trim().length < 2) {
    errors.full_name = 'Full name must be at least 2 characters.';
  }

  if (!values.email?.trim() || !EMAIL_REGEX.test(values.email.trim())) {
    errors.email = 'Please enter a valid work email address.';
  }

  if (!values.phone?.trim() || !PHONE_REGEX.test(values.phone.trim())) {
    errors.phone = 'Enter a valid phone number (7–24 characters).';
  }

  if (!values.gender) {
    errors.gender = 'Please select a gender.';
  }

  if (!values.date_of_birth) {
    errors.date_of_birth = 'Date of birth is required.';
  } else {
    const dob = new Date(`${values.date_of_birth}T00:00:00`);
    const cutoff = new Date();
    cutoff.setFullYear(cutoff.getFullYear() - 16);
    if (dob > cutoff) {
      errors.date_of_birth = 'Employee must be at least 16 years old.';
    }
  }

  if (!values.department_id) {
    errors.department_id = 'Please select a department.';
  }

  if (!values.designation?.trim() || values.designation.trim().length < 2) {
    errors.designation = 'Designation is required.';
  }

  if (!values.joining_date) {
    errors.joining_date = 'Joining date is required.';
  }

  if (!values.employment_type) {
    errors.employment_type = 'Please select an employment type.';
  }

  const salaryNum = Number(values.salary);
  if (!values.salary || !Number.isFinite(salaryNum) || salaryNum <= 0) {
    errors.salary = 'Enter a valid positive annual salary.';
  }

  if (!values.address?.trim() || values.address.trim().length < 5) {
    errors.address = 'Please enter a complete street/city address.';
  }

  return errors;
}

export function validateDepartmentForm(values) {
  const errors = {};
  if (!values.name?.trim() || values.name.trim().length < 2) {
    errors.name = 'Department name is required (min 2 characters).';
  }
  if (!values.code?.trim() || !/^[A-Za-z0-9_-]{2,20}$/.test(values.code.trim())) {
    errors.code = 'Code must be 2–20 alphanumeric, hyphen, or underscore characters.';
  }
  if (values.annual_budget !== '' && values.annual_budget !== undefined) {
    const b = Number(values.annual_budget);
    if (!Number.isFinite(b) || b < 0) {
      errors.annual_budget = 'Budget must be a non-negative number.';
    }
  }
  return errors;
}
