-- =====================================================================
-- TransitOps Smart Transport Operations Platform
-- Operational Queries & Business Intelligence Dashboard
-- =====================================================================

USE transitops;

-- 1. Active Dashboard Summary Metrics
-- Active Vehicles, Available, In Shop, Active Trips, Pending/Draft Trips, Drivers On Duty
SELECT 
    (SELECT COUNT(*) FROM vehicles WHERE status = 'Available') AS available_vehicles_count,
    (SELECT COUNT(*) FROM vehicles WHERE status = 'In Shop') AS maintenance_vehicles_count,
    (SELECT COUNT(*) FROM vehicles WHERE status = 'Retired') AS retired_vehicles_count,
    (SELECT COUNT(*) FROM trips WHERE status IN ('Dispatched', 'On Trip')) AS active_trips_count,
    (SELECT COUNT(*) FROM trips WHERE status IN ('Draft', 'Pending')) AS pending_trips_count,
    (SELECT COUNT(*) FROM drivers WHERE status = 'Active') AS active_drivers_count,
    (SELECT COUNT(*) FROM drivers WHERE status = 'Suspended') AS suspended_drivers_count,
    (SELECT COUNT(*) FROM drivers WHERE status = 'Off Duty') AS off_duty_drivers_count;

-- 2. Fleet Utilization Rate (%)
-- Utilization = (Vehicles on Active Trips / Total Active/Available Vehicles) * 100
SELECT 
    COUNT(DISTINCT case when t.status in ('Dispatched', 'On Trip') then t.vehicle_id end) AS vehicles_on_trip,
    COUNT(DISTINCT v.id) AS total_active_vehicles,
    ROUND(
        (COUNT(DISTINCT case when t.status in ('Dispatched', 'On Trip') then t.vehicle_id end) / 
         NULLIF(COUNT(DISTINCT case when v.status != 'Retired' then v.id end), 0)) * 100, 
        2
    ) AS fleet_utilization_percentage
FROM vehicles v
LEFT JOIN trips t ON v.id = t.vehicle_id;

-- 3. Live Trips Board
-- Displays live trip status, driver details, vehicle, and current ETA
SELECT 
    t.trip_code,
    v.model_name AS vehicle_name,
    v.registration_no AS vehicle_reg,
    d.name AS driver_name,
    t.source,
    t.destination,
    t.cargo_weight_kg,
    t.status AS trip_status,
    t.eta
FROM trips t
JOIN vehicles v ON t.vehicle_id = v.id
JOIN drivers d ON t.driver_id = d.id
WHERE t.status NOT IN ('Completed', 'Cancelled')
ORDER BY t.status DESC, t.created_at ASC;

-- 4. Vehicle Return on Investment (ROI) Report
-- Querying the ROI View (computed dynamically)
SELECT 
    registration_no,
    model_name,
    acquisition_cost,
    total_revenue,
    total_operational_cost,
    roi_percentage
FROM v_vehicle_roi
ORDER BY roi_percentage DESC;

-- 5. Vehicle Fuel Efficiency (km/l) Report
-- Querying the Fuel Efficiency View (computed dynamically)
SELECT 
    registration_no,
    model_name,
    total_distance_traveled,
    total_liters_consumed,
    km_per_liter
FROM v_fuel_efficiency
ORDER BY km_per_liter DESC;

-- 6. Top 5 Costliest Vehicles (Operational Cost Breakdown)
SELECT 
    registration_no,
    model_name,
    total_fuel_cost,
    total_maintenance_cost,
    total_other_expenses,
    total_operational_cost
FROM v_vehicle_operational_costs
ORDER BY total_operational_cost DESC
LIMIT 5;

-- 7. Monthly Revenue and Operating Margins
SELECT 
    month,
    trips_completed,
    gross_revenue,
    -- Total operational expenses in the database during this period
    (
        SELECT COALESCE(SUM(cost), 0) FROM expenses 
        WHERE DATE_FORMAT(expense_date, '%Y-%m') = temp.month
    ) AS total_expenses,
    -- Net margin
    (gross_revenue - (
        SELECT COALESCE(SUM(cost), 0) FROM expenses 
        WHERE DATE_FORMAT(expense_date, '%Y-%m') = temp.month
    )) AS net_operating_profit
FROM (
    SELECT 
        DATE_FORMAT(completed_at, '%Y-%m') AS month,
        COUNT(id) AS trips_completed,
        SUM(revenue) AS gross_revenue
    FROM trips
    WHERE status = 'Completed'
    GROUP BY DATE_FORMAT(completed_at, '%Y-%m')
) temp
ORDER BY month DESC;
