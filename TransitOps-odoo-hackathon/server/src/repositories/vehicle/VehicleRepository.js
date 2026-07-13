/**
 * repositories/vehicle/VehicleRepository.js
 */

import { query } from '../../config/database.js';
import { parsePagination } from '../../utils/pagination.js';

export class VehicleRepository {
  async findAll({ page, limit, status, vehicleType, fuelType, search }) {
    const { offset } = parsePagination({ page, limit });
    const conditions = ['v.deleted_at IS NULL'];
    const params = [];

    if (status) { conditions.push('v.status = ?'); params.push(status); }
    if (vehicleType) { conditions.push('v.vehicle_type = ?'); params.push(vehicleType); }
    if (fuelType) { conditions.push('v.fuel_type = ?'); params.push(fuelType); }
    if (search) {
      conditions.push('(v.registration_number LIKE ? OR v.make LIKE ? OR v.model LIKE ?)');
      const s = `%${search}%`;
      params.push(s, s, s);
    }

    const where = `WHERE ${conditions.join(' AND ')}`;
    const [{ total }] = await query(`SELECT COUNT(*) AS total FROM vehicles v ${where}`, params);

    const vehicles = await query(
      `SELECT v.id, v.registration_number, v.make, v.model, v.year, v.color,
              v.vehicle_type, v.fuel_type, v.status, v.odometer_km,
              v.insurance_expiry, v.fitness_expiry, v.puc_expiry, v.rc_expiry,
              v.image_url, v.created_at
       FROM vehicles v ${where}
       ORDER BY v.created_at DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit, 10), parseInt(offset, 10)],
    );

    return { vehicles, total };
  }

  async findById(id) {
    const [v] = await query(
      `SELECT v.*, 
              CONCAT(u1.first_name, ' ', u1.last_name) AS created_by_name,
              CONCAT(u2.first_name, ' ', u2.last_name) AS updated_by_name
       FROM vehicles v
       LEFT JOIN users u1 ON u1.id = v.created_by
       LEFT JOIN users u2 ON u2.id = v.updated_by
       WHERE v.id = ? AND v.deleted_at IS NULL LIMIT 1`,
      [id],
    );
    return v || null;
  }

  async findByRegistration(registrationNumber) {
    const [v] = await query(
      `SELECT id, registration_number FROM vehicles WHERE registration_number = ? AND deleted_at IS NULL LIMIT 1`,
      [registrationNumber],
    );
    return v || null;
  }

  async create(data) {
    const result = await query(
      `INSERT INTO vehicles
        (registration_number, make, model, year, color, vehicle_type, fuel_type,
         engine_number, chassis_number, seating_capacity, payload_capacity_kg,
         odometer_km, fuel_tank_capacity, purchase_date, purchase_price,
         insurance_expiry, fitness_expiry, puc_expiry, rc_expiry, permit_expiry,
         status, notes, created_by, updated_by)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        data.registrationNumber, data.make, data.model, data.year,
        data.color || null, data.vehicleType, data.fuelType,
        data.engineNumber || null, data.chassisNumber || null,
        data.seatingCapacity || null, data.payloadCapacityKg || null,
        data.odometerKm || 0, data.fuelTankCapacity || null,
        data.purchaseDate || null, data.purchasePrice || null,
        data.insuranceExpiry || null, data.fitnessExpiry || null,
        data.pucExpiry || null, data.rcExpiry || null, data.permitExpiry || null,
        data.status || 'available', data.notes || null,
        data.createdBy, data.createdBy,
      ],
    );
    return result.insertId;
  }

  async update(id, data) {
    await query(
      `UPDATE vehicles SET
         make              = COALESCE(?, make),
         model             = COALESCE(?, model),
         color             = COALESCE(?, color),
         vehicle_type      = COALESCE(?, vehicle_type),
         fuel_type         = COALESCE(?, fuel_type),
         odometer_km       = COALESCE(?, odometer_km),
         status            = COALESCE(?, status),
         insurance_expiry  = COALESCE(?, insurance_expiry),
         fitness_expiry    = COALESCE(?, fitness_expiry),
         puc_expiry        = COALESCE(?, puc_expiry),
         rc_expiry         = COALESCE(?, rc_expiry),
         permit_expiry     = COALESCE(?, permit_expiry),
         notes             = COALESCE(?, notes),
         updated_by        = ?,
         updated_at        = NOW()
       WHERE id = ? AND deleted_at IS NULL`,
      [data.make, data.model, data.color, data.vehicleType, data.fuelType,
       data.odometerKm, data.status, data.insuranceExpiry, data.fitnessExpiry,
       data.pucExpiry, data.rcExpiry, data.permitExpiry, data.notes,
       data.updatedBy, id],
    );
  }

  async softDelete(id, deletedBy) {
    await query(
      `UPDATE vehicles SET deleted_at = NOW(), updated_by = ? WHERE id = ? AND deleted_at IS NULL`,
      [deletedBy, id],
    );
  }

  async updateStatus(id, status, updatedBy) {
    await query(
      `UPDATE vehicles SET status = ?, updated_by = ?, updated_at = NOW() WHERE id = ?`,
      [status, updatedBy, id],
    );
  }

  async updateOdometer(id, odometerKm) {
    await query(
      `UPDATE vehicles SET odometer_km = ? WHERE id = ?`,
      [odometerKm, id],
    );
  }

  // Documents
  async addDocument(doc) {
    const result = await query(
      `INSERT INTO vehicle_documents
        (vehicle_id, document_type, document_name, file_path, file_size, mime_type, issue_date, expiry_date, notes, created_by, updated_by)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
      [doc.vehicleId, doc.documentType, doc.documentName, doc.filePath,
       doc.fileSize || null, doc.mimeType || null,
       doc.issueDate || null, doc.expiryDate || null,
       doc.notes || null, doc.createdBy, doc.createdBy],
    );
    return result.insertId;
  }

  async getDocuments(vehicleId) {
    return query(
      `SELECT id, document_type, document_name, file_path, file_size, mime_type,
              issue_date, expiry_date, notes, created_at
       FROM vehicle_documents
       WHERE vehicle_id = ? AND deleted_at IS NULL
       ORDER BY created_at DESC`,
      [vehicleId],
    );
  }

  async updateImageUrl(id, imageUrl, updatedBy) {
    await query(
      `UPDATE vehicles SET image_url = ?, updated_by = ?, updated_at = NOW() WHERE id = ?`,
      [imageUrl, updatedBy, id],
    );
  }

  async hasActiveAssignment(vehicleId) {
    const [row] = await query(
      `SELECT id FROM vehicle_assignments WHERE vehicle_id = ? AND status = 'active' LIMIT 1`,
      [vehicleId],
    );
    return !!row;
  }

  // Expiry alerts: vehicles with docs expiring within N days
  async getExpiringDocuments(days = 30) {
    return query(
      `SELECT v.registration_number, v.id AS vehicle_id,
              vd.document_type, vd.expiry_date,
              DATEDIFF(vd.expiry_date, CURDATE()) AS days_remaining
       FROM vehicle_documents vd
       INNER JOIN vehicles v ON v.id = vd.vehicle_id
       WHERE vd.deleted_at IS NULL
         AND v.deleted_at IS NULL
         AND vd.expiry_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL ? DAY)
       ORDER BY vd.expiry_date ASC`,
      [days],
    );
  }
}

export default new VehicleRepository();
