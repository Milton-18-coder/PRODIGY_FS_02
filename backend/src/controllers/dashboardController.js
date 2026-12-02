const { pool } = require('../config/db');

function buildLast12Months(rows) {
  const map = new Map();
  for (const r of rows) {
    map.set(r.month_key, Number(r.hires) || 0);
  }

  const now = new Date();
  const months = [];
  for (let i = 11; i >= 0; i -= 1) {
    const dt = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const key = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}`;
    const label = dt.toLocaleString('en-US', { month: 'short', year: '2-digit', timeZone: 'UTC' });
    months.push({
      month: key,
      label,
      hires: map.get(key) || 0,
    });
  }
  return months;
}

async function getDashboardStats(_req, res, next) {
  try {
    const [[summary]] = await pool.execute(`
      SELECT
        COUNT(*) AS total_employees,
        SUM(CASE WHEN status = 'Active' THEN 1 ELSE 0 END) AS active_employees,
        SUM(CASE WHEN status = 'Inactive' THEN 1 ELSE 0 END) AS inactive_employees,
        COALESCE(SUM(CASE WHEN status = 'Active' THEN salary ELSE 0 END), 0) AS active_payroll,
        COALESCE(AVG(salary), 0) AS average_salary
      FROM employees
    `);

    const [[deptSummary]] = await pool.execute(
      'SELECT COUNT(*) AS total_departments FROM departments'
    );

    const [departmentDistribution] = await pool.execute(`
      SELECT
        d.id,
        d.name,
        d.code,
        d.accent_color,
        COUNT(e.id) AS count,
        SUM(CASE WHEN e.status = 'Active' THEN 1 ELSE 0 END) AS active_count
      FROM departments d
      LEFT JOIN employees e ON e.department_id = d.id
      GROUP BY d.id
      ORDER BY count DESC, d.name ASC
    `);

    const [monthlyHireRows] = await pool.execute(`
      SELECT
        DATE_FORMAT(joining_date, '%Y-%m') AS month_key,
        COUNT(*) AS hires
      FROM employees
      WHERE joining_date >= DATE_SUB(DATE_FORMAT(CURDATE(), '%Y-%m-01'), INTERVAL 11 MONTH)
      GROUP BY month_key
      ORDER BY month_key ASC
    `);

    const [[baselineRow]] = await pool.execute(`
      SELECT COUNT(*) AS baseline_count
      FROM employees
      WHERE joining_date < DATE_SUB(DATE_FORMAT(CURDATE(), '%Y-%m-01'), INTERVAL 11 MONTH)
    `);

    const monthlySeries = buildLast12Months(monthlyHireRows);
    let runningTotal = Number(baselineRow.baseline_count) || 0;
    const growthChart = monthlySeries.map((item) => {
      runningTotal += item.hires;
      return {
        ...item,
        total: runningTotal,
      };
    });

    const [recentEmployees] = await pool.execute(`
      SELECT
        e.id, e.employee_id, e.full_name, e.email, e.profile_photo,
        e.designation, e.joining_date, e.employment_type, e.status,
        d.name AS department_name, d.code AS department_code, d.accent_color AS department_color
      FROM employees e
      INNER JOIN departments d ON d.id = e.department_id
      ORDER BY e.created_at DESC, e.id DESC
      LIMIT 6
    `);

    const [recentActivities] = await pool.execute(`
      SELECT id, admin_name, action, entity_type, entity_id, entity_label, description, created_at
      FROM activity_logs
      ORDER BY created_at DESC, id DESC
      LIMIT 8
    `);

    const totalEmployees = Number(summary.total_employees) || 0;

    return res.json({
      success: true,
      data: {
        kpis: {
          total_employees: totalEmployees,
          active_employees: Number(summary.active_employees) || 0,
          inactive_employees: Number(summary.inactive_employees) || 0,
          total_departments: Number(deptSummary.total_departments) || 0,
          active_payroll: Number(Number(summary.active_payroll || 0).toFixed(2)),
          average_salary: Number(Number(summary.average_salary || 0).toFixed(2)),
        },
        growth_chart: growthChart,
        department_distribution: departmentDistribution.map((d) => ({
          ...d,
          count: Number(d.count) || 0,
          active_count: Number(d.active_count) || 0,
          percentage:
            totalEmployees > 0
              ? Number((((Number(d.count) || 0) / totalEmployees) * 100).toFixed(1))
              : 0,
        })),
        recent_employees: recentEmployees,
        recent_activities: recentActivities,
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getDashboardStats };
