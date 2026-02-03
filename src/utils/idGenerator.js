/**
 * ID Generator Utility for Medical ERP System
 * Generates custom styled IDs for different user types
 */

class IdGenerator {
 constructor() {
 this.prefixes = {
 patient: 'PAT',
 doctor: 'DOC',
 lab_staff: 'LAB',
 receptionist: 'REC',
 booking: 'BK',
 clinic: 'CLI',
 prescription: 'PRX',
 test: 'TST'
 };
 }

 /**
 * Generate timestamp-based suffix
 * @returns {string} 6-digit timestamp + 3-digit random
 */
 generateSuffix() {
 const timestamp = Date.now().toString().slice(-6);
 const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
 return `${timestamp}${random}`;
 }

 /**
 * Generate sequential number with padding
 * @param {number} sequence - Sequential number
 * @param {number} padding - Number of digits (default: 4)
 * @returns {string} Padded sequential number
 */
 generateSequential(sequence, padding = 4) {
 return sequence.toString().padStart(padding, '0');
 }

 /**
 * Generate Patient ID
 * Format: PAT + YYYYMM + 4-digit sequence
 * Example: PAT202412001
 */
 generatePatientId(sequence = null) {
 const yearMonth = new Date().toISOString().slice(0, 7).replace('-', '');
 const seq = sequence ? this.generateSequential(sequence) : this.generateSuffix().slice(-4);
 return `${this.prefixes.patient}${yearMonth}${seq}`;
 }

 /**
 * Generate Doctor ID
 * Format: DOC + Department Code + 3-digit sequence
 * Example: DOCGEN001, DOCCAR002, DOCPED003
 */
 generateDoctorId(specialization, sequence = null) {
 const deptCodes = {
 'General Medicine': 'GEN',
 'Cardiology': 'CAR',
 'Pediatrics': 'PED',
 'Gynecology': 'GYN',
 'Orthopedics': 'ORT',
 'Dermatology': 'DER',
 'Neurology': 'NEU',
 'Psychiatry': 'PSY'
 };

 const deptCode = deptCodes[specialization] || 'GEN';
 const seq = sequence ? this.generateSequential(sequence, 3) : this.generateSuffix().slice(-3);
 return `${this.prefixes.doctor}${deptCode}${seq}`;
 }

 /**
 * Generate Lab Staff ID
 * Format: LAB + Specialization Code + 3-digit sequence
 * Example: LABPAT001, LABMIC002, LABBIO003
 */
 generateLabStaffId(specialization, sequence = null) {
 const labCodes = {
 'Clinical Pathology': 'PAT',
 'Microbiology': 'MIC',
 'Biochemistry': 'BIO',
 'Hematology': 'HEM',
 'Radiology': 'RAD',
 'Immunology': 'IMM'
 };

 const labCode = labCodes[specialization] || 'GEN';
 const seq = sequence ? this.generateSequential(sequence, 3) : this.generateSuffix().slice(-3);
 return `${this.prefixes.lab_staff}${labCode}${seq}`;
 }

 /**
 * Generate Receptionist ID
 * Format: REC + Shift Code + 3-digit sequence
 * Example: RECMOR001, RECEVE002, RECFUL003
 */
 generateReceptionistId(shift, sequence = null) {
 const shiftCodes = {
 'Morning': 'MOR',
 'Evening': 'EVE',
 'Night': 'NIG',
 'Full Day': 'FUL'
 };

 const shiftCode = shift ? shiftCodes[shift.split(' ')[0]] || 'GEN' : 'GEN';
 const seq = sequence ? this.generateSequential(sequence, 3) : this.generateSuffix().slice(-3);
 return `${this.prefixes.receptionist}${shiftCode}${seq}`;
 }

 /**
 * Generate Booking ID
 * Format: BK + YYYYMMDD + 4-digit sequence
 * Example: BK202412150001
 */
 generateBookingId(sequence = null) {
 const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
 const seq = sequence ? this.generateSequential(sequence) : this.generateSuffix().slice(-4);
 return `${this.prefixes.booking}${date}${seq}`;
 }

 /**
 * Generate Clinic ID
 * Format: CLI + City Code + 3-digit sequence
 * Example: CLIDEL001, CLIMUM002
 */
 generateClinicId(cityCode = 'GEN', sequence = null) {
 const seq = sequence ? this.generateSequential(sequence, 3) : this.generateSuffix().slice(-3);
 return `${this.prefixes.clinic}${cityCode.toUpperCase()}${seq}`;
 }

 /**
 * Generate Prescription ID
 * Format: PRX + YYYYMMDD + 4-digit sequence
 * Example: PRX202412150001
 */
 generatePrescriptionId(sequence = null) {
 const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
 const seq = sequence ? this.generateSequential(sequence) : this.generateSuffix().slice(-4);
 return `${this.prefixes.prescription}${date}${seq}`;
 }

 /**
 * Generate Test ID
 * Format: TST + Test Type + YYYYMMDD + 3-digit sequence
 * Example: TSTBLD20241215001, TSTURI20241215002
 */
 generateTestId(testType, sequence = null) {
 const testCodes = {
 'Blood Test': 'BLD',
 'Urine Test': 'URI',
 'X-Ray': 'XRY',
 'CT Scan': 'CTS',
 'MRI': 'MRI',
 'ECG': 'ECG',
 'Ultrasound': 'USG'
 };

 const testCode = testCodes[testType] || 'GEN';
 const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
 const seq = sequence ? this.generateSequential(sequence, 3) : this.generateSuffix().slice(-3);
 return `${this.prefixes.test}${testCode}${date}${seq}`;
 }

 /**
 * Generate ID based on user role
 * @param {string} role - User role (patient, doctor, lab_staff, receptionist)
 * @param {object} options - Additional options (specialization, shift, etc.)
 * @param {number} sequence - Sequential number
 * @returns {string} Generated ID
 */
 generateByRole(role, options = {}, sequence = null) {
 switch (role) {
 case 'patient':
 return this.generatePatientId(sequence);
 case 'doctor':
 return this.generateDoctorId(options.specialization, sequence);
 case 'lab_staff':
 return this.generateLabStaffId(options.specialization, sequence);
 case 'receptionist':
 return this.generateReceptionistId(options.shift, sequence);
 default:
 return `${role.toUpperCase()}${this.generateSuffix()}`;
 }
 }

 /**
 * Validate ID format
 * @param {string} id - ID to validate
 * @param {string} type - Expected type
 * @returns {boolean} Is valid
 */
 validateId(id, type) {
 const patterns = {
 patient: /^PAT\d{6}\d{4}$/,
 doctor: /^DOC[A-Z]{3}\d{3}$/,
 lab_staff: /^LAB[A-Z]{3}\d{3}$/,
 receptionist: /^REC[A-Z]{3}\d{3}$/,
 booking: /^BK\d{8}\d{4}$/,
 clinic: /^CLI[A-Z]{3}\d{3}$/,
 prescription: /^PRX\d{8}\d{4}$/,
 test: /^TST[A-Z]{3}\d{8}\d{3}$/
 };

 return patterns[type] ? patterns[type].test(id) : false;
 }

 /**
 * Parse ID to extract information
 * @param {string} id - ID to parse
 * @returns {object} Parsed information
 */
 parseId(id) {
 const prefix = id.substring(0, 3);
 const type = Object.keys(this.prefixes).find(key => this.prefixes[key] === prefix);

 if (!type) return { valid: false };

 const result = { valid: true, type, prefix };

 switch (type) {
 case 'patient':
 result.yearMonth = id.substring(3, 9);
 result.sequence = id.substring(9);
 break;
 case 'doctor':
 case 'lab_staff':
 case 'receptionist':
 result.code = id.substring(3, 6);
 result.sequence = id.substring(6);
 break;
 case 'booking':
 case 'prescription':
 result.date = id.substring(2, 10);
 result.sequence = id.substring(10);
 break;
 case 'test':
 result.testCode = id.substring(3, 6);
 result.date = id.substring(6, 14);
 result.sequence = id.substring(14);
 break;
 }

 return result;
 }
}

// Export singleton instance
const idGenerator = new IdGenerator();

module.exports = idGenerator;