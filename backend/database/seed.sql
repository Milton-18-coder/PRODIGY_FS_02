-- StrataHR Sample Seed Data
-- Note: For password hashes, run `npm run db:init` in backend/ which hashes passwords with bcrypt dynamically.
-- Default demo login (after running `npm run db:init`):
--   Super Admin: admin@stratahr.io / Admin@1234
--   HR Admin:    elena.vance@stratahr.io / HrAdmin@1234

USE `strata_hr_db`;

INSERT IGNORE INTO `departments` (`id`, `name`, `code`, `description`, `manager_name`, `location`, `annual_budget`, `accent_color`) VALUES
(1, 'Engineering', 'ENG', 'Core platform architecture, cloud infrastructure, and full-stack product engineering.', 'Aarav Sharma', 'Bengaluru - Tower B, Floor 4', 1850000.00, '#2563EB'),
(2, 'Product & Design', 'PRD', 'Product strategy, UX research, interaction design, and design systems.', 'Aria Montgomery', 'Bengaluru - Tower B, Floor 3', 780000.00, '#0EA5E9'),
(3, 'People & Culture', 'PPL', 'Talent acquisition, employee experience, compensation, and compliance.', 'Elena Vance', 'Mumbai - BKC, Floor 7', 520000.00, '#6366F1'),
(4, 'Revenue & Growth', 'REV', 'Enterprise sales, solutions consulting, and customer partnerships.', 'Devon Brooks', 'Gurugram - CyberHub, Floor 8', 1120000.00, '#0284C7'),
(5, 'Finance & Legal', 'FIN', 'Corporate financial planning, payroll governance, risk, and legal counsel.', 'Priya Nair', 'Mumbai - BKC, Floor 12', 640000.00, '#1D4ED8'),
(6, 'Data & AI', 'DAI', 'Applied machine learning, business intelligence, and data platform engineering.', 'Rohan Deshmukh', 'Hyderabad - HITEC City', 960000.00, '#38BDF8');

INSERT IGNORE INTO `employees`
(`employee_id`, `full_name`, `email`, `phone`, `gender`, `date_of_birth`, `profile_photo`, `department_id`, `designation`, `joining_date`, `employment_type`, `salary`, `address`, `status`) VALUES
('EMP-1001', 'Aarav Sharma', 'aarav.sharma@stratahr.io', '+91 98450 21001', 'Male', '1989-04-12', NULL, 1, 'VP of Engineering', '2025-07-15', 'Full-Time', 195000.00, '402 Palm Grove Residency, 12th Main, Indiranagar, Bengaluru, Karnataka 560038', 'Active'),
('EMP-1002', 'Aria Montgomery', 'aria.montgomery@stratahr.io', '+91 98450 21002', 'Female', '1992-08-23', NULL, 2, 'Head of Product Design', '2025-08-04', 'Full-Time', 158000.00, '18 Lavelle Road, Shanthala Nagar, Ashok Nagar, Bengaluru, Karnataka 560001', 'Active'),
('EMP-1003', 'Rohan Deshmukh', 'rohan.deshmukh@stratahr.io', '+91 98490 40903', 'Male', '1990-11-05', NULL, 6, 'Principal Data Scientist', '2025-09-10', 'Full-Time', 176000.00, 'Plot 24, Jubilee Hills Road No. 36, Hyderabad, Telangana 500033', 'Active'),
('EMP-1004', 'Priya Nair', 'priya.nair@stratahr.io', '+91 98201 88204', 'Female', '1987-02-19', NULL, 5, 'Director of Finance', '2025-10-01', 'Full-Time', 164000.00, '704 Sea Breeze Towers, Pali Hill, Bandra West, Mumbai, Maharashtra 400050', 'Active'),
('EMP-1005', 'Devon Brooks', 'devon.brooks@stratahr.io', '+91 98112 33405', 'Male', '1991-06-30', NULL, 4, 'Enterprise Account Director', '2025-11-12', 'Full-Time', 148000.00, 'B-12 DLF Phase 5, Golf Course Road, Gurugram, Haryana 122009', 'Active'),
('EMP-1006', 'Ananya Iyer', 'ananya.iyer@stratahr.io', '+91 98451 77106', 'Female', '1995-03-14', NULL, 1, 'Senior Full-Stack Engineer', '2025-12-08', 'Full-Time', 146000.00, '56, 4th Block, Koramangala 80 Feet Road, Bengaluru, Karnataka 560034', 'Active'),
('EMP-1007', 'Noah Takahashi', 'noah.takahashi@stratahr.io', '+91 98452 66107', 'Male', '1994-09-27', NULL, 1, 'Staff Cloud Architect', '2026-01-19', 'Full-Time', 168000.00, '309 Prestige Meridian, MG Road, Bengaluru, Karnataka 560001', 'Active'),
('EMP-1008', 'Camille Laurent', 'camille.laurent@stratahr.io', '+91 98860 11908', 'Female', '1996-01-08', NULL, 2, 'Senior UX Researcher', '2026-02-11', 'Full-Time', 124000.00, '14 Cunningham Road, Vasanth Nagar, Bengaluru, Karnataka 560052', 'Active'),
('EMP-1009', 'Vikram Malhotra', 'vikram.malhotra@stratahr.io', '+91 98204 55009', 'Male', '1993-12-17', NULL, 5, 'Senior Financial Analyst', '2026-03-03', 'Full-Time', 112000.00, '1102 Hiranandani Gardens, Powai, Mumbai, Maharashtra 400076', 'Inactive'),
('EMP-1010', 'Zara Patel', 'zara.patel@stratahr.io', '+91 98205 44210', 'Female', '1997-05-21', NULL, 3, 'Talent Acquisition Lead', '2026-04-14', 'Full-Time', 108000.00, '42 Worli Sea Face, Near Bindumadhav Chowk, Mumbai, Maharashtra 400018', 'Active'),
('EMP-1011', 'Siddharth Verma', 'siddharth.verma@stratahr.io', '+91 98491 83111', 'Male', '1998-07-09', NULL, 6, 'Machine Learning Engineer', '2026-05-20', 'Full-Time', 142000.00, '805 Aparna Sarovar, Nallagandla, Serilingampally, Hyderabad, Telangana 500019', 'Active'),
('EMP-1012', 'Hannah Kim', 'hannah.kim@stratahr.io', '+91 98453 29412', 'Female', '1999-10-11', NULL, 1, 'Frontend Engineer', '2026-06-15', 'Full-Time', 126000.00, '27 HSR Layout Sector 2, 19th Main Road, Bengaluru, Karnataka 560102', 'Active'),
('EMP-1013', 'Oliver Bennett', 'oliver.bennett@stratahr.io', '+91 98114 90313', 'Male', '1994-04-02', NULL, 4, 'Solutions Consultant', '2026-07-22', 'Contract', 98000.00, 'C-48 Greater Kailash Part 1, New Delhi, Delhi 110048', 'Inactive'),
('EMP-1014', 'Maya Robinson', 'maya.robinson@stratahr.io', '+91 98207 19214', 'Non-Binary', '1996-11-28', NULL, 3, 'People Operations Partner', '2026-08-18', 'Part-Time', 76000.00, '19 Koregaon Park Lane 7, Pune, Maharashtra 411001', 'Active'),
('EMP-1015', 'Aditya Kulkarni', 'aditya.kulkarni@stratahr.io', '+91 98492 77415', 'Male', '2001-02-15', NULL, 6, 'Analytics Engineering Intern', '2026-09-21', 'Intern', 54000.00, '302 Banjara Hills Road No. 12, Hyderabad, Telangana 500034', 'Active'),
('EMP-1016', 'Nadia Haddad', 'nadia.haddad@stratahr.io', '+91 98400 38116', 'Female', '1993-06-05', NULL, 2, 'Design Systems Architect', '2026-10-28', 'Full-Time', 139000.00, '22 Boat Club Road, RA Puram, Chennai, Tamil Nadu 600028', 'Active');
