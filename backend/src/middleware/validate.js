const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^[+]?[\d\s().-]{7,24}$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const VALID_GENDERS = new Set(['Male', 'Female', 'Non-Binary', 'Prefer not to say']);
const VALID_EMPLOYMENT_TYPES = new Set(['Full-Time', 'Part-Time', 'Contract', 'Intern']);
const VALID_STATUSES = new Set(['Active', 'Inactive']);
const VALID_ROLES = new Set(['super_admin', 'hr_admin', 'admin']);

function isValidIsoDate(value) {
  if (typeof value !== 'string' || !DATE_REGEX.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

function sanitizeString(value) {
  if (value === undefined || value === null) return '';
  return String(value).trim();
}

function validateEmployeePayload(body, { isPartial = false } = {}) {
  const errors = {};
  const cleaned = {};

  const checkRequired = (field, label) => {
    const val = sanitizeString(body[field]);
    if (!val && (!isPartial || body[field] !== undefined)) {
      errors[field] = `${label} is required.`;
      return null;
    }
    return val;
  };

  if (!isPartial || body.full_name !== undefined) {
    const fullName = checkRequired('full_name', 'Full name');
    if (fullName !== null) {
      if (fullName.length < 2 || fullName.length > 120) {
        errors.full_name = 'Full name must be between 2 and 120 characters.';
      } else {
        cleaned.full_name = fullName;
      }
    }
  }

  if (!isPartial || body.email !== undefined) {
    const email = checkRequired('email', 'Email address');
    if (email !== null) {
      const normalized = email.toLowerCase();
      if (!EMAIL_REGEX.test(normalized) || normalized.length > 150) {
        errors.email = 'Please enter a valid email address.';
      } else {
        cleaned.email = normalized;
      }
    }
  }

  if (!isPartial || body.phone !== undefined) {
    const phone = checkRequired('phone', 'Phone number');
    if (phone !== null) {
      if (!PHONE_REGEX.test(phone)) {
        errors.phone = 'Please enter a valid phone number (7-24 digits/symbols).';
      } else {
        cleaned.phone = phone;
      }
    }
  }

  if (!isPartial || body.gender !== undefined) {
    const gender = checkRequired('gender', 'Gender');
    if (gender !== null) {
      if (!VALID_GENDERS.has(gender)) {
        errors.gender = 'Please select a valid gender option.';
      } else {
        cleaned.gender = gender;
      }
    }
  }

  if (!isPartial || body.date_of_birth !== undefined) {
    const dob = checkRequired('date_of_birth', 'Date of birth');
    if (dob !== null) {
      if (!isValidIsoDate(dob)) {
        errors.date_of_birth = 'Please provide a valid date of birth (YYYY-MM-DD).';
      } else {
        const dobDate = new Date(`${dob}T00:00:00Z`);
        const today = new Date();
        const ageCutoff = new Date(
          Date.UTC(today.getUTCFullYear() - 16, today.getUTCMonth(), today.getUTCDate())
        );
        if (dobDate > ageCutoff) {
          errors.date_of_birth = 'Employee must be at least 16 years old.';
        } else {
          cleaned.date_of_birth = dob;
        }
      }
    }
  }

  if (!isPartial || body.department_id !== undefined) {
    const rawDept = body.department_id;
    if ((rawDept === undefined || rawDept === null || rawDept === '') && !isPartial) {
      errors.department_id = 'Department is required.';
    } else if (rawDept !== undefined && rawDept !== '') {
      const deptId = Number(rawDept);
      if (!Number.isInteger(deptId) || deptId <= 0) {
        errors.department_id = 'Please select a valid department.';
      } else {
        cleaned.department_id = deptId;
      }
    }
  }

  if (!isPartial || body.designation !== undefined) {
    const designation = checkRequired('designation', 'Designation');
    if (designation !== null) {
      if (designation.length < 2 || designation.length > 100) {
        errors.designation = 'Designation must be between 2 and 100 characters.';
      } else {
        cleaned.designation = designation;
      }
    }
  }

  if (!isPartial || body.joining_date !== undefined) {
    const joiningDate = checkRequired('joining_date', 'Joining date');
    if (joiningDate !== null) {
      if (!isValidIsoDate(joiningDate)) {
        errors.joining_date = 'Please provide a valid joining date (YYYY-MM-DD).';
      } else {
        cleaned.joining_date = joiningDate;
      }
    }
  }

  if (!isPartial || body.employment_type !== undefined) {
    const empType = checkRequired('employment_type', 'Employment type');
    if (empType !== null) {
      if (!VALID_EMPLOYMENT_TYPES.has(empType)) {
        errors.employment_type = 'Please select a valid employment type.';
      } else {
        cleaned.employment_type = empType;
      }
    }
  }

  if (!isPartial || body.salary !== undefined) {
    const rawSalary = body.salary;
    if ((rawSalary === undefined || rawSalary === null || rawSalary === '') && !isPartial) {
      errors.salary = 'Salary is required.';
    } else if (rawSalary !== undefined && rawSalary !== '') {
      const salary = Number(rawSalary);
      if (!Number.isFinite(salary) || salary <= 0 || salary > 100000000) {
        errors.salary = 'Salary must be a positive number.';
      } else {
        cleaned.salary = Number(salary.toFixed(2));
      }
    }
  }

  if (!isPartial || body.address !== undefined) {
    const address = checkRequired('address', 'Address');
    if (address !== null) {
      if (address.length < 5 || address.length > 1000) {
        errors.address = 'Address must be between 5 and 1000 characters.';
      } else {
        cleaned.address = address;
      }
    }
  }

  if (body.status !== undefined && body.status !== '') {
    const status = sanitizeString(body.status);
    if (!VALID_STATUSES.has(status)) {
      errors.status = 'Status must be Active or Inactive.';
    } else {
      cleaned.status = status;
    }
  } else if (!isPartial) {
    cleaned.status = 'Active';
  }

  if (body.profile_photo !== undefined && typeof body.profile_photo === 'string') {
    const photoUrl = body.profile_photo.trim();
    if (photoUrl.length > 500) {
      errors.profile_photo = 'Profile photo URL is too long.';
    } else {
      cleaned.profile_photo = photoUrl || null;
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: cleaned,
  };
}

function validateDepartmentPayload(body) {
  const errors = {};
  const cleaned = {};

  const name = sanitizeString(body.name);
  if (!name) {
    errors.name = 'Department name is required.';
  } else if (name.length < 2 || name.length > 100) {
    errors.name = 'Department name must be between 2 and 100 characters.';
  } else {
    cleaned.name = name;
  }

  const code = sanitizeString(body.code).toUpperCase();
  if (!code) {
    errors.code = 'Department code is required.';
  } else if (!/^[A-Z0-9_-]{2,20}$/.test(code)) {
    errors.code = 'Code must be 2-20 uppercase letters, numbers, hyphens, or underscores.';
  } else {
    cleaned.code = code;
  }

  const description = sanitizeString(body.description);
  cleaned.description = description || null;

  const managerName = sanitizeString(body.manager_name);
  if (managerName.length > 120) {
    errors.manager_name = 'Manager name must not exceed 120 characters.';
  } else {
    cleaned.manager_name = managerName || null;
  }

  const location = sanitizeString(body.location) || 'Headquarters';
  if (location.length > 120) {
    errors.location = 'Location must not exceed 120 characters.';
  } else {
    cleaned.location = location;
  }

  const rawBudget = body.annual_budget;
  if (rawBudget !== undefined && rawBudget !== null && rawBudget !== '') {
    const budget = Number(rawBudget);
    if (!Number.isFinite(budget) || budget < 0) {
      errors.annual_budget = 'Annual budget must be a non-negative number.';
    } else {
      cleaned.annual_budget = Number(budget.toFixed(2));
    }
  } else {
    cleaned.annual_budget = 0;
  }

  const accentColor = sanitizeString(body.accent_color) || '#2563EB';
  if (!/^#[0-9A-Fa-f]{6}$/.test(accentColor)) {
    errors.accent_color = 'Accent color must be a valid 6-digit hex code.';
  } else {
    cleaned.accent_color = accentColor;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: cleaned,
  };
}

function validateLoginPayload(body) {
  const errors = {};
  const email = sanitizeString(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: { email, password },
  };
}

function validateAdminCreatePayload(body) {
  const errors = {};
  const name = sanitizeString(body.name);
  const email = sanitizeString(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';
  const role = sanitizeString(body.role) || 'hr_admin';
  const jobTitle = sanitizeString(body.job_title) || 'HR Administrator';

  if (!name || name.length < 2 || name.length > 100) {
    errors.name = 'Name must be between 2 and 100 characters.';
  }
  if (!email || !EMAIL_REGEX.test(email)) {
    errors.email = 'Valid email address is required.';
  }
  if (!password || password.length < 8) {
    errors.password = 'Password must be at least 8 characters long.';
  }
  if (!VALID_ROLES.has(role)) {
    errors.role = 'Invalid administrator role.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: { name, email, password, role, job_title: jobTitle },
  };
}

module.exports = {
  EMAIL_REGEX,
  PHONE_REGEX,
  VALID_GENDERS,
  VALID_EMPLOYMENT_TYPES,
  VALID_STATUSES,
  VALID_ROLES,
  isValidIsoDate,
  sanitizeString,
  validateEmployeePayload,
  validateDepartmentPayload,
  validateLoginPayload,
  validateAdminCreatePayload,
};
