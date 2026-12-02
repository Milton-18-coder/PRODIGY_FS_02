const { pool } = require('../config/db');

async function getAnalyticsReport(_req, res, next) {
  try {
    const [[overview]] = await pool.execute(`
      SELECT
        COUNT(*) AS total_employees,
        SUM(CASE WHEN status = 'Active' THEN 1 ELSE 0 END) AS active_employees,
        SUM(CASE WHEN status = 'Inactive' THEN 1 ELSE 0 END) AS inactive_employees,
        COALESCE(SUM(salary), 0) AS total_payroll,
        COALESCE(AVG(salary), 0) AS average_salary,
        COALESCE(MIN(salary), 0) AS min_salary,
        COALESCE(MAX(salary), 0) AS max_salary
      FROM employees
    `);

    const [departmentAnalytics] = await pool.execute(`
      SELECT
        d.id, d.name, d.code, d.manager_name, d.location, d.annual_budget, d.accent_color,
        COUNT(e.id) AS total_count,
        SUM(CASE WHEN e.status = 'Active' THEN 1 ELSE 0 END) AS active_count,
        COALESCE(SUM(e.salary), 0) AS total_payroll,
        COALESCE(AVG(e.salary), 0) AS avg_salary,
        COALESCE(MIN(e.salary), 0) AS min_salary,
        COALESCE(MAX(e.salary), 0) AS max_salary
      FROM departments d
      LEFT JOIN employees e ON e.department_id = d.id
      GROUP BY d.id
      ORDER BY total_payroll DESC, d.name ASC
    `);

    const [employmentTypeBreakdown] = await pool.execute(`
      SELECT employment_type AS label, COUNT(*) AS count
      FROM employees
      GROUP BY employment_type
      ORDER BY count DESC
    `);

    const [genderBreakdown] = await pool.execute(`
      SELECT gender AS label, COUNT(*) AS count
      FROM employees
      GROUP BY gender
      ORDER BY count DESC
    `);

    const [tenureBreakdown] = await pool.execute(`
      SELECT
        CASE
          WHEN TIMESTAMPDIFF(MONTH, joining_date, CURDATE()) < 3 THEN 'Under 3 Months'
          WHEN TIMESTAMPDIFF(MONTH, joining_date, CURDATE()) < 12 THEN '3 - 12 Months'
          WHEN TIMESTAMPDIFF(MONTH, joining_date, CURDATE()) < 24 THEN '1 - 2 Years'
          ELSE '2+ Years'
        END AS label,
        COUNT(*) AS count
      FROM employees
      GROUP BY label
      ORDER BY count DESC
    `);

    return res.json({
      success: true,
      data: {
        overview: {
          total_employees: Number(overview.total_employees) || 0,
          active_employees: Number(overview.active_employees) || 0,
          inactive_employees: Number(overview.inactive_employees) || 0,
          total_payroll: Number(Number(overview.total_payroll || 0).toFixed(2)),
          average_salary: Number(Number(overview.average_salary || 0).toFixed(2)),
          min_salary: Number(Number(overview.min_salary || 0).toFixed(2)),
          max_salary: Number(Number(overview.max_salary || 0).toFixed(2)),
        },
        department_analytics: departmentAnalytics.map((d) => ({
          ...d,
          total_count: Number(d.total_count) || 0,
          active_count: Number(d.active_count) || 0,
          annual_budget: Number(d.annual_budget || 0),
          total_payroll: Number(Number(d.total_payroll || 0).toFixed(2)),
          avg_salary: Number(Number(d.avg_salary || 0).toFixed(2)),
          min_salary: Number(Number(d.min_salary || 0).toFixed(2)),
          max_salary: Number(Number(d.max_salary || 0).toFixed(2)),
        })),
        employment_type_breakdown: employmentTypeBreakdown.map((r) => ({
          label: r.label,
          count: Number(r.count) || 0,
        })),
        gender_breakdown: genderBreakdown.map((r) => ({
          label: r.label,
          count: Number(r.count) || 0,
        })),
        tenure_breakdown: tenureBreakdown.map((r) => ({
          label: r.label,
          count: Number(r.count) || 0,
        })),
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getAnalyticsReport };
