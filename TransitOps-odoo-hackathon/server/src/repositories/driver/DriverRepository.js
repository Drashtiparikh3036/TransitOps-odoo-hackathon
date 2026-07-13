/**
 * repositories/driver/DriverRepository.js
 */

import { query } from '../../config/database.js';
import { parsePagination } from '../../utils/pagination.js';

export class DriverRepository {
  async findAll({ page, limit, status, search }) {
    const { offset } = parsePagination({ page, limit });
    const conditions = ['d.deleted_at IS NULL'];
    const params = [];

    if (status) { conditions.push('d.status = ?'); params.push(status); }
    if (search) {
      conditions.push('(d.first_name LIKE ? OR d.last_name LIKE ? OR d.phone LIKE ? OR d.license_number LIKE ?)');
      const s = `%${search}%`;
      params.push(s, s, s, s);
    }

    const where = `WHERE ${conditions.join(' AND ')}`;
    const [{ total }] = await query(`SELECT COUNT(*) AS total FROM drivers d ${where}`, params);

    const drivers = await query(
      `SELECT d.id, d.employee_code, d.first_name, d.last_name, d.phone, d.email,
              d.license_number, d.license_expiry, d.status, d.experience_years,
              d.joining_date, d.profile_photo, d.created_at
       FROM drivers d ${where}
       ORDER BY d.created_at DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit, 10), parseInt(offset, 10)],
    );

    return { drivers, total };
  }

  async findById(id) {
    const [d] = await query(
      `SELECT * FROM drivers WHERE id = ? AND deleted_at IS NULL LIMIT 1`, [id],
    );
    return d || null;
  }

  async findByLicense(licenseNumber) {
    const [d] = await query(
      `SELECT id FROM drivers WHERE license_number = ? AND deleted_at IS NULL LIMIT 1`,
      [licenseNumber],
    );
    return d || null;
  }

  async create(data) {
    const result = await query(
      `INSERT INTO drivers
        (employee_code, first_name, last_name, email, phone, alternate_phone,
         date_of_birth, gender, blood_group, address, city, state, pincode,
         license_number, license_type, license_expiry, badge_number,
         joining_date, experience_years, emergency_contact, emergency_phone,
         status, linked_user_id, notes, created_by, updated_by)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        data.employeeCode || null, data.firstName, data.lastName,
        data.email || null, data.phone, data.alternatePhone || null,
        data.dateOfBirth || null, data.gender || null, data.bloodGroup || null,
        data.address || null, data.city || null, data.state || null, data.pincode || null,
        data.licenseNumber, data.licenseType || null, data.licenseExpiry || null,
        data.badgeNumber || null, data.joiningDate || null, data.experienceYears || 0,
        data.emergencyContact || null, data.emergencyPhone || null,
        data.status || 'available', data.linkedUserId || null,
        data.notes || null, data.createdBy, data.createdBy,
      ],
    );
    return result.insertId;
  }

  async update(id, data) {
    await query(
      `UPDATE drivers SET
         first_name       = COALESCE(?, first_name),
         last_name        = COALESCE(?, last_name),
         email            = COALESCE(?, email),
         phone            = COALESCE(?, phone),
         alternate_phone  = COALESCE(?, alternate_phone),
         address          = COALESCE(?, address),
         city             = COALESCE(?, city),
         state            = COALESCE(?, state),
         license_expiry   = COALESCE(?, license_expiry),
         status           = COALESCE(?, status),
         experience_years = COALESCE(?, experience_years),
         emergency_contact= COALESCE(?, emergency_contact),
         emergency_phone  = COALESCE(?, emergency_phone),
         notes            = COALESCE(?, notes),
         updated_by       = ?,
         updated_at       = NOW()
       WHERE id = ? AND deleted_at IS NULL`,
      [data.firstName, data.lastName, data.email, data.phone, data.alternatePhone,
       data.address, data.city, data.state, data.licenseExpiry, data.status,
       data.experienceYears, data.emergencyContact, data.emergencyPhone,
       data.notes, data.updatedBy, id],
    );
  }

  async softDelete(id, deletedBy) {
    await query(
      `UPDATE drivers SET deleted_at = NOW(), updated_by = ? WHERE id = ? AND deleted_at IS NULL`,
      [deletedBy, id],
    );
  }

  async hasActiveAssignment(driverId) {
    const [row] = await query(
      `SELECT id FROM vehicle_assignments WHERE driver_id = ? AND status = 'active' LIMIT 1`,
      [driverId],
    );
    return !!row;
  }

  async addDocument(doc) {
    const result = await query(
      `INSERT INTO driver_documents
        (driver_id, document_type, document_name, file_path, file_size, mime_type, issue_date, expiry_date, notes, created_by, updated_by)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
      [doc.driverId, doc.documentType, doc.documentName, doc.filePath,
       doc.fileSize || null, doc.mimeType || null,
       doc.issueDate || null, doc.expiryDate || null, doc.notes || null,
       doc.createdBy, doc.createdBy],
    );
    return result.insertId;
  }

  async getDocuments(driverId) {
    return query(
      `SELECT id, document_type, document_name, file_path, file_size, mime_type,
              issue_date, expiry_date, notes, created_at
       FROM driver_documents WHERE driver_id = ? AND deleted_at IS NULL ORDER BY created_at DESC`,
      [driverId],
    );
  }

  async updateStatus(id, status, updatedBy) {
    await query(
      `UPDATE drivers SET status = ?, updated_by = ?, updated_at = NOW() WHERE id = ?`,
      [status, updatedBy, id],
    );
  }
}

export default new DriverRepository();
