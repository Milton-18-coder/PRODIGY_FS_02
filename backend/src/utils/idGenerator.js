/**
 * Generates the next sequential Employee ID in format EMP-1001, EMP-1002, etc.
 * Runs inside an active transaction or against the pool.
 */
async function generateNextEmployeeId(executor) {
  const [rows] = await executor.execute(
    `SELECT employee_id
     FROM employees
     WHERE employee_id REGEXP '^EMP-[0-9]+$'
     ORDER BY CAST(SUBSTRING(employee_id, 5) AS UNSIGNED) DESC
     LIMIT 1`
  );

  if (!rows.length) {
    return 'EMP-1001';
  }

  const lastCode = rows[0].employee_id;
  const numericPart = parseInt(lastCode.replace('EMP-', ''), 10);
  const nextNumber = Number.isFinite(numericPart) ? Math.max(numericPart + 1, 1001) : 1001;
  return `EMP-${nextNumber}`;
}

module.exports = { generateNextEmployeeId };
