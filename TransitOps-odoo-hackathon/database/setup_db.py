import os
import sys

# Self-contained helper to parse and load .env file
def load_env(path=".env"):
    if os.path.exists(path):
        with open(path, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith("#"):
                    try:
                        key, val = line.split("=", 1)
                        os.environ[key.strip()] = val.strip()
                    except ValueError:
                        pass

# Load environmental variables
load_env()

# Try importing dependencies
try:
    import pymysql
except ImportError:
    print("Error: 'pymysql' package is not installed. Please install it using: py -m pip install pymysql")
    sys.exit(1)

def parse_and_execute_sql(conn, filepath):
    print(f"Executing script: {filepath}...")
    with open(filepath, "r", encoding="utf-8") as f:
        content = f.read()

    statements = []
    current_stmt = []
    delimiter = ";"

    for line in content.splitlines():
        stripped = line.strip()
        if not stripped:
            continue
        # Skip SQL comment lines
        if stripped.startswith("--"):
            continue
        
        # Look for delimiter changes
        if stripped.upper().startswith("DELIMITER"):
            parts = stripped.split()
            if len(parts) > 1:
                delimiter = parts[1]
            continue
        
        current_stmt.append(line)
        
        # Statement is finished if the line ends with current delimiter
        if stripped.endswith(delimiter):
            stmt_str = "\n".join(current_stmt).strip()
            # Trim delimiter from query
            if stmt_str.endswith(delimiter):
                stmt_str = stmt_str[:-len(delimiter)].strip()
            if stmt_str:
                statements.append(stmt_str)
            current_stmt = []

    cursor = conn.cursor()
    for i, stmt in enumerate(statements, 1):
        try:
            cursor.execute(stmt)
        except Exception as e:
            print(f"\n[FAIL] Error in query statement {i}:")
            print("-" * 50)
            print(stmt)
            print("-" * 50)
            print(f"Error description: {e}\n")
            cursor.close()
            raise e
            
    cursor.close()
    print(f"Successfully executed {len(statements)} statements from {filepath}.\n")

def run_tests(conn):
    cursor = conn.cursor(pymysql.cursors.DictCursor)
    print("=" * 60)
    print("      STARTING TRANSITOPS DATABASE CONSTRAINT VERIFICATIONS")
    print("=" * 60)
    
    passed_tests = 0
    total_tests = 7

    # Test Case 1: Cargo capacity violation
    print("\nTest Case 1: Cargo capacity limit validation")
    print("   Attempting to dispatch 700 kg cargo on VAN-05 (max capacity 500 kg)...")
    try:
        cursor.execute("""
            INSERT INTO trips (trip_code, source, destination, vehicle_id, driver_id, cargo_weight_kg, planned_distance_km, status)
            VALUES ('T-CAP-EXCEED', 'Depot A', 'Hub B', 1, 1, 700, 10.00, 'Dispatched');
        """)
        print("   [FAIL] FAIL: Cargo capacity check was bypassed (record inserted).")
    except pymysql.MySQLError as e:
        if "Cargo weight exceeds vehicle capacity" in str(e):
            print(f"   [PASS] PASS: Capacity check works. Error returned: {e.args[1]}")
            passed_tests += 1
        else:
            print(f"   [FAIL] FAIL: Unexpected database error: {e}")

    # Test Case 2: Suspended driver status check
    print("\nTest Case 2: Suspended driver validation")
    print("   Attempting to assign driver John (status = 'Suspended') to a new dispatched trip...")
    try:
        cursor.execute("""
            INSERT INTO trips (trip_code, source, destination, vehicle_id, driver_id, cargo_weight_kg, planned_distance_km, status)
            VALUES ('T-SUSPENDED-DRV', 'Depot A', 'Hub B', 1, 2, 100, 10.00, 'Dispatched');
        """)
        print("   [FAIL] FAIL: Suspended driver check was bypassed (record inserted).")
    except pymysql.MySQLError as e:
        if "Driver is Suspended or Off Duty" in str(e):
            print(f"   [PASS] PASS: Suspended driver check works. Error returned: {e.args[1]}")
            passed_tests += 1
        else:
            print(f"   [FAIL] FAIL: Unexpected database error: {e}")

    # Test Case 3: Expired license check
    print("\nTest Case 3: Expired license driver validation")
    print("   Temporarily activating John but checking license expiration (expired March 2025)...")
    try:
        cursor.execute("UPDATE drivers SET status = 'Active' WHERE id = 2;")
        cursor.execute("""
            INSERT INTO trips (trip_code, source, destination, vehicle_id, driver_id, cargo_weight_kg, planned_distance_km, status)
            VALUES ('T-EXPIRED-LIC', 'Depot A', 'Hub B', 1, 2, 100, 10.00, 'Dispatched');
        """)
        print("   [FAIL] FAIL: Expired license check was bypassed (record inserted).")
    except pymysql.MySQLError as e:
        if "Driver driver license has expired" in str(e):
            print(f"   [PASS] PASS: Expired license check works. Error returned: {e.args[1]}")
            passed_tests += 1
        else:
            print(f"   [FAIL] FAIL: Unexpected database error: {e}")
    finally:
        # Restore John's status to Suspended
        cursor.execute("UPDATE drivers SET status = 'Suspended' WHERE id = 2;")

    # Test Case 4: Double Booking check
    print("\nTest Case 4: Vehicle and Driver double-booking validation")
    print("   Driver Alex is on active trip TR001. Attempting to assign Alex to another active trip...")
    try:
        cursor.execute("""
            INSERT INTO trips (trip_code, source, destination, vehicle_id, driver_id, cargo_weight_kg, planned_distance_km, status)
            VALUES ('T-DOUBLE-BOOK', 'Depot A', 'Hub B', 4, 1, 100, 10.00, 'Dispatched');
        """)
        print("   [FAIL] FAIL: Driver double booking check was bypassed (record inserted).")
    except pymysql.MySQLError as e:
        if "Driver is currently assigned to another active trip" in str(e):
            print(f"   [PASS] PASS: Double-booking check works. Error returned: {e.args[1]}")
            passed_tests += 1
        else:
            print(f"   [FAIL] FAIL: Unexpected database error: {e}")

    # Test Case 5: Maintenance Auto Status Sync
    print("\nTest Case 5: Maintenance Logs vehicle status synchronization")
    try:
        cursor.execute("SELECT status FROM vehicles WHERE id = 4;")
        orig_status = cursor.fetchone()['status']
        print(f"   Initial status of VAN-09 (ID 4): {orig_status}")
        
        # Log an active maintenance service
        print("   Logging active maintenance record for VAN-09...")
        cursor.execute("""
            INSERT INTO maintenance_logs (vehicle_id, service_type, cost, service_date, status)
            VALUES (4, 'Brake Calibration', 1200.00, CURDATE(), 'Active');
        """)
        maintenance_id = cursor.lastrowid
        
        cursor.execute("SELECT status FROM vehicles WHERE id = 4;")
        new_status = cursor.fetchone()['status']
        print(f"   Status after active maintenance logged: {new_status} (Expected: In Shop)")
        
        # Close the maintenance service
        print("   Closing the maintenance record...")
        cursor.execute("UPDATE maintenance_logs SET status = 'Closed' WHERE id = %s;", (maintenance_id,))
        cursor.execute("SELECT status FROM vehicles WHERE id = 4;")
        final_status = cursor.fetchone()['status']
        print(f"   Status after maintenance closed: {final_status} (Expected: Available)")
        
        if new_status == 'In Shop' and final_status == 'Available':
            print("   [PASS] PASS: Maintenance logs and vehicle statuses successfully synchronized.")
            passed_tests += 1
        else:
            print("   [FAIL] FAIL: Status did not change as expected.")
    except Exception as e:
        print(f"   [FAIL] FAIL: Maintenance status sync test threw exception: {e}")

    # Test Case 6: Trip Complete Syncs Odometer
    print("\nTest Case 6: Trip completion odometer update synchronization")
    try:
        # Create test environment
        cursor.execute("""
            INSERT INTO drivers (name, license_no, category, license_expiry, contact, status)
            VALUES ('Test Odo Driver', 'DL-TEST-ODO', 'LMV', '2030-01-01', '12345', 'Active');
        """)
        drv_id = cursor.lastrowid
        
        cursor.execute("""
            INSERT INTO vehicles (registration_no, model_name, type, capacity_kg, odometer, acquisition_cost, status)
            VALUES ('GJ01TESTODO', 'TEST-ODO-CAR', 'Van', 1000, 50000, 500000.00, 'Available');
        """)
        veh_id = cursor.lastrowid
        
        cursor.execute("""
            INSERT INTO trips (trip_code, source, destination, vehicle_id, driver_id, cargo_weight_kg, planned_distance_km, status)
            VALUES ('TRIP-TEST-ODO', 'Point A', 'Point B', %s, %s, 100, 150.00, 'Draft');
        """, (veh_id, drv_id))
        t_id = cursor.lastrowid
        
        print("   Updating trip status to Dispatched -> Completed with 155 km actual distance...")
        cursor.execute("UPDATE trips SET status = 'Dispatched' WHERE id = %s;", (t_id,))
        cursor.execute("UPDATE trips SET status = 'Completed', actual_distance_km = 155.00 WHERE id = %s;", (t_id,))
        
        cursor.execute("SELECT odometer FROM vehicles WHERE id = %s;", (veh_id,))
        new_odo = cursor.fetchone()['odometer']
        print(f"   Odometer updated from 50000 to: {new_odo} (Expected: 50155)")
        
        if new_odo == 50155:
            print("   [PASS] PASS: Odometer sync successfully verified.")
            passed_tests += 1
        else:
            print("   [FAIL] FAIL: Odometer was not updated correctly.")
            
        # Cleanup
        cursor.execute("DELETE FROM trips WHERE id = %s;", (t_id,))
        cursor.execute("DELETE FROM vehicles WHERE id = %s;", (veh_id,))
        cursor.execute("DELETE FROM drivers WHERE id = %s;", (drv_id,))
    except Exception as e:
        print(f"   [FAIL] FAIL: Trip completion test threw exception: {e}")

    # Test Case 7: Analytics View Calculations
    print("\nTest Case 7: Analytics database views computations")
    try:
        cursor.execute("SELECT km_per_liter FROM v_fuel_efficiency WHERE registration_no = 'GJ01AB9981';")
        kpl = cursor.fetchone()['km_per_liter']
        print(f"   TRUCK-11 Fuel Efficiency: {kpl} km/l")
        
        cursor.execute("SELECT roi_percentage FROM v_vehicle_roi WHERE registration_no = 'GJ01AB9981';")
        roi = cursor.fetchone()['roi_percentage']
        print(f"   TRUCK-11 ROI: {roi}%")
        
        if kpl > 0 and roi is not None:
            print("   [PASS] PASS: Analytics views computed rates and percentages dynamically.")
            passed_tests += 1
        else:
            print("   [FAIL] FAIL: Analytics view computed invalid or empty metrics.")
    except Exception as e:
        print(f"   [FAIL] FAIL: Analytics views validation threw exception: {e}")

    # Summary
    print("\n" + "=" * 60)
    print(f"      VERIFICATION RESULT: {passed_tests} / {total_tests} TESTS PASSED")
    print("=" * 60)
    cursor.close()

def main():
    host = os.getenv("DB_HOST", "localhost")
    port = int(os.getenv("DB_PORT", "3306"))
    user = os.getenv("DB_USER", "root")
    password = os.getenv("DB_PASSWORD", "")
    dbname = os.getenv("DB_NAME", "transitops")

    print(f"Connecting to MySQL server at {host}:{port} as user '{user}'...")
    try:
        conn = pymysql.connect(
            host=host,
            port=port,
            user=user,
            password=password,
            autocommit=True
        )
    except Exception as e:
        print(f"\n[FAIL] Connection failed! Please check your credentials in '.env'.")
        print(f"Error details: {e}")
        sys.exit(1)

    print("Connection established successfully.")
    
    # 1. Execute schema.sql
    try:
        parse_and_execute_sql(conn, "schema.sql")
    except Exception as e:
        print("[FAIL] Schema creation failed. Aborting database initialization.")
        conn.close()
        sys.exit(1)

    # Reconnect targeting the specific database
    conn.select_db(dbname)

    # 2. Execute seed.sql
    try:
        parse_and_execute_sql(conn, "seed.sql")
    except Exception as e:
        print("[FAIL] Data seeding failed. Aborting database initialization.")
        conn.close()
        sys.exit(1)

    # 3. Run Verification Suite
    try:
        run_tests(conn)
    except Exception as e:
        print(f"[FAIL] Verification suite encountered an unhandled error: {e}")
    finally:
        conn.close()

if __name__ == "__main__":
    main()
