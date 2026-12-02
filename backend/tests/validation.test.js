const test = require('node:test');
const assert = require('node:assert/strict');
const {
  validateEmployeePayload,
  validateDepartmentPayload,
  validateLoginPayload,
} = require('../src/middleware/validate');
const { buildCsv, escapeCsvCell } = require('../src/utils/csvExport');

test('validateEmployeePayload accepts complete valid employee data', () => {
  const result = validateEmployeePayload({
    full_name: 'Clara Dawson',
    email: 'Clara.Dawson@StrataHR.io',
    phone: '+1 (415) 555-0192',
    gender: 'Female',
    date_of_birth: '1994-05-12',
    department_id: 1,
    designation: 'Senior Software Engineer',
    joining_date: '2026-01-15',
    employment_type: 'Full-Time',
    salary: 145000,
    address: '100 Main St, San Francisco, CA',
    status: 'Active',
  });

  assert.equal(result.isValid, true);
  assert.equal(result.data.email, 'clara.dawson@stratahr.io');
  assert.equal(result.data.salary, 145000);
});

test('validateEmployeePayload rejects missing fields, invalid email, and underage DOB', () => {
  const result = validateEmployeePayload({
    full_name: 'A',
    email: 'not-an-email',
    phone: '123',
    gender: 'Unknown',
    date_of_birth: '2020-01-01',
    department_id: '',
    designation: '',
    joining_date: 'bad-date',
    employment_type: 'Freelance',
    salary: -500,
    address: 'hi',
  });

  assert.equal(result.isValid, false);
  assert.ok(result.errors.full_name);
  assert.ok(result.errors.email);
  assert.ok(result.errors.phone);
  assert.ok(result.errors.gender);
  assert.ok(result.errors.date_of_birth);
  assert.ok(result.errors.department_id);
  assert.ok(result.errors.designation);
  assert.ok(result.errors.joining_date);
  assert.ok(result.errors.employment_type);
  assert.ok(result.errors.salary);
  assert.ok(result.errors.address);
});

test('validateDepartmentPayload normalizes code and validates hex accent color', () => {
  const valid = validateDepartmentPayload({
    name: 'Security Operations',
    code: 'sec-ops',
    manager_name: 'Jordan Lee',
    location: 'Remote',
    annual_budget: 450000,
    accent_color: '#0EA5E9',
  });

  assert.equal(valid.isValid, true);
  assert.equal(valid.data.code, 'SEC-OPS');

  const invalid = validateDepartmentPayload({
    name: '',
    code: 'a',
    accent_color: 'blue',
  });

  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.code);
  assert.ok(invalid.errors.accent_color);
});

test('validateLoginPayload validates email and password presence', () => {
  const bad = validateLoginPayload({ email: 'bad', password: '' });
  assert.equal(bad.isValid, false);
  assert.ok(bad.errors.email);
  assert.ok(bad.errors.password);

  const ok = validateLoginPayload({ email: 'ADMIN@STRATAHR.IO', password: 'secret' });
  assert.equal(ok.isValid, true);
  assert.equal(ok.data.email, 'admin@stratahr.io');
});

test('CSV export neutralizes formula injection and escapes quotes', () => {
  assert.equal(escapeCsvCell('=CMD()'), `"'=CMD()"`);
  assert.equal(escapeCsvCell('Jane "Ace" Doe'), '"Jane ""Ace"" Doe"');

  const csv = buildCsv(
    [
      { key: 'id', label: 'ID' },
      { key: 'name', label: 'Name' },
    ],
    [{ id: 'EMP-1001', name: 'Marcus Chen' }]
  );
  assert.equal(csv, '"ID","Name"\r\n"EMP-1001","Marcus Chen"');
});
