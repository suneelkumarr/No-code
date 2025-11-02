import crypto from 'crypto';
import { Pool } from 'pg';

export class EncryptionService {
  private pool: Pool;
  private algorithm = 'aes-256-gcm';
  private keyLength = 32;
  private ivLength = 16;
  private tagLength = 16;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  /**
   * Generate a new encryption key
   */
  generateKey(keyType: string): string {
    switch (keyType) {
      case 'aes256':
        return crypto.randomBytes(this.keyLength).toString('hex');
      case 'rsa4096':
        return crypto.generateKeyPairSync('rsa', {
          modulusLength: 4096,
          publicKeyEncoding: {
            type: 'spki',
            format: 'pem'
          },
          privateKeyEncoding: {
            type: 'pkcs8',
            format: 'pem'
          }
        }).privateKey;
      case 'ed25519':
        return crypto.generateKeyPairSync('ed25519').privateKey;
      default:
        return crypto.randomBytes(this.keyLength).toString('hex');
    }
  }

  /**
   * Encrypt data using AES-256-GCM
   */
  encrypt(plaintext: string, key?: string): string {
    const encryptionKey = key || this.getDefaultKey();
    const iv = crypto.randomBytes(this.ivLength);
    const cipher = crypto.createCipher(this.algorithm, encryptionKey, iv);
    
    let encrypted = cipher.update(plaintext, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const tag = cipher.getAuthTag();
    
    return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted}`;
  }

  /**
   * Decrypt data using AES-256-GCM
   */
  decrypt(ciphertext: string, key?: string): string {
    const encryptionKey = key || this.getDefaultKey();
    const parts = ciphertext.split(':');
    
    if (parts.length !== 3) {
      throw new Error('Invalid ciphertext format');
    }

    const iv = Buffer.from(parts[0], 'hex');
    const tag = Buffer.from(parts[1], 'hex');
    const encrypted = parts[2];

    const decipher = crypto.createDecipher(this.algorithm, encryptionKey, iv);
    decipher.setAuthTag(tag);

    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
  }

  /**
   * Hash password using bcrypt with salt
   */
  async hashPassword(password: string): Promise<string> {
    const saltRounds = 12;
    const bcrypt = require('bcrypt');
    return await bcrypt.hash(password, saltRounds);
  }

  /**
   * Verify password against hash
   */
  async verifyPassword(password: string, hash: string): Promise<boolean> {
    const bcrypt = require('bcrypt');
    return await bcrypt.compare(password, hash);
  }

  /**
   * Generate secure random token
   */
  generateSecureToken(length: number = 32): string {
    return crypto.randomBytes(length).toString('hex');
  }

  /**
   * Create HMAC signature
   */
  createHMAC(data: string, secret: string): string {
    return crypto.createHmac('sha256', secret).update(data).digest('hex');
  }

  /**
   * Verify HMAC signature
   */
  verifyHMAC(data: string, signature: string, secret: string): boolean {
    const expectedSignature = this.createHMAC(data, secret);
    return crypto.timingSafeEqual(
      Buffer.from(signature, 'hex'),
      Buffer.from(expectedSignature, 'hex')
    );
  }

  /**
   * Encrypt file content
   */
  async encryptFile(content: Buffer, key?: string): Promise<Buffer> {
    const encryptionKey = key || this.getDefaultKey();
    const iv = crypto.randomBytes(this.ivLength);
    const cipher = crypto.createCipher(this.algorithm, encryptionKey, iv);
    
    let encrypted = Buffer.concat([cipher.update(content), cipher.final()]);
    const tag = cipher.getAuthTag();
    
    return Buffer.concat([iv, tag, encrypted]);
  }

  /**
   * Decrypt file content
   */
  async decryptFile(encryptedContent: Buffer, key?: string): Promise<Buffer> {
    const encryptionKey = key || this.getDefaultKey();
    
    const iv = encryptedContent.slice(0, this.ivLength);
    const tag = encryptedContent.slice(this.ivLength, this.ivLength + this.tagLength);
    const encrypted = encryptedContent.slice(this.ivLength + this.tagLength);

    const decipher = crypto.createDecipher(this.algorithm, encryptionKey, iv);
    decipher.setAuthTag(tag);

    return Buffer.concat([decipher.update(encrypted), decipher.final()]);
  }

  /**
   * Generate key derivation for password-based encryption
   */
  deriveKey(password: string, salt: string): string {
    return crypto.pbkdf2Sync(password, salt, 100000, 32, 'sha256').toString('hex');
  }

  /**
   * Generate salt for password-based encryption
   */
  generateSalt(): string {
    return crypto.randomBytes(16).toString('hex');
  }

  /**
   * Encrypt database field
   */
  async encryptDatabaseField(tableName: string, columnName: string, value: string, recordId: string): Promise<void> {
    const encryptedValue = this.encrypt(value);
    
    const query = `
      UPDATE ${tableName} 
      SET ${columnName} = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
    `;

    await this.pool.query(query, [encryptedValue, recordId]);
  }

  /**
   * Decrypt database field
   */
  async decryptDatabaseField(tableName: string, columnName: string, recordId: string): Promise<string | null> {
    const query = `
      SELECT ${columnName} FROM ${tableName} WHERE id = $1
    `;

    const result = await this.pool.query(query, [recordId]);
    
    if (result.rows.length === 0) {
      return null;
    }

    const encryptedValue = result.rows[0][columnName];
    
    if (!encryptedValue) {
      return null;
    }

    return this.decrypt(encryptedValue);
  }

  /**
   * Generate encryption key for specific purpose
   */
  async generatePurposeKey(organizationId: string, purpose: string): Promise<string> {
    // Check if key already exists
    const existingKeyQuery = `
      SELECT key_data FROM encryption_keys 
      WHERE organization_id = $1 AND key_purpose = $2 AND is_active = true
      ORDER BY key_version DESC LIMIT 1
    `;

    const existingResult = await this.pool.query(existingKeyQuery, [organizationId, purpose]);
    
    if (existingResult.rows.length > 0) {
      return this.decrypt(existingResult.rows[0].key_data);
    }

    // Generate new key
    const keyData = this.generateKey('aes256');
    const encryptedKeyData = this.encrypt(keyData);

    const insertQuery = `
      INSERT INTO encryption_keys (
        organization_id, key_name, key_type, key_purpose, key_data, key_version, is_active
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;

    await this.pool.query(insertQuery, [
      organizationId,
      `${purpose}_key_${Date.now()}`,
      'aes256',
      purpose,
      encryptedKeyData,
      1,
      true
    ]);

    return keyData;
  }

  /**
   * Rotate encryption key
   */
  async rotateKey(organizationId: string, purpose: string): Promise<void> {
    const currentKeyQuery = `
      SELECT * FROM encryption_keys 
      WHERE organization_id = $1 AND key_purpose = $2 AND is_active = true
      ORDER BY key_version DESC LIMIT 1
    `;

    const currentResult = await this.pool.query(currentKeyQuery, [organizationId, purpose]);
    
    if (currentResult.rows.length === 0) {
      throw new Error('No active encryption key found for purpose');
    }

    const currentKey = currentResult.rows[0];
    const newKeyVersion = currentKey.key_version + 1;
    const newKeyData = this.generateKey('aes256');
    const encryptedNewKeyData = this.encrypt(newKeyData);

    // Deactivate current key
    await this.pool.query(
      'UPDATE encryption_keys SET is_active = false WHERE id = $1',
      [currentKey.id]
    );

    // Create new key
    await this.pool.query(`
      INSERT INTO encryption_keys (
        organization_id, key_name, key_type, key_purpose, key_data, 
        key_version, is_active, rotation_required, last_rotated
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    `, [
      organizationId,
      `${purpose}_key_${Date.now()}`,
      'aes256',
      purpose,
      encryptedNewKeyData,
      newKeyVersion,
      true,
      false,
      new Date()
    ]);
  }

  /**
   * Get default encryption key
   */
  private getDefaultKey(): string {
    // In production, this should come from environment variables or secure key management
    const defaultKey = process.env.DEFAULT_ENCRYPTION_KEY;
    if (!defaultKey) {
      throw new Error('Default encryption key not configured');
    }
    return defaultKey;
  }

  /**
   * Validate encryption key strength
   */
  validateKeyStrength(key: string, keyType: string): { isValid: boolean; issues: string[] } {
    const issues: string[] = [];

    switch (keyType) {
      case 'aes256':
        if (key.length !== 64) { // 32 bytes = 64 hex characters
          issues.push('AES-256 key must be exactly 64 hexadecimal characters');
        }
        if (!/^[a-f0-9]+$/i.test(key)) {
          issues.push('AES-256 key must contain only hexadecimal characters');
        }
        break;
      case 'rsa4096':
        if (!key.includes('-----BEGIN PRIVATE KEY-----')) {
          issues.push('RSA private key must be in PEM format');
        }
        break;
      case 'ed25519':
        if (!key.includes('-----BEGIN PRIVATE KEY-----')) {
          issues.push('Ed25519 key must be in PEM format');
        }
        break;
    }

    return {
      isValid: issues.length === 0,
      issues
    };
  }

  /**
   * Generate secure random password
   */
  generateSecurePassword(length: number = 16): string {
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const numbers = '0123456789';
    const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';
    
    const allChars = lowercase + uppercase + numbers + symbols;
    
    let password = '';
    
    // Ensure at least one character from each category
    password += lowercase[crypto.randomInt(lowercase.length)];
    password += uppercase[crypto.randomInt(uppercase.length)];
    password += numbers[crypto.randomInt(numbers.length)];
    password += symbols[crypto.randomInt(symbols.length)];
    
    // Fill the rest randomly
    for (let i = 4; i < length; i++) {
      password += allChars[crypto.randomInt(allChars.length)];
    }
    
    // Shuffle the password
    return password.split('').sort(() => crypto.randomInt(3) - 1).join('');
  }

  /**
   * Create digital signature
   */
  async createDigitalSignature(data: string, privateKey: string): Promise<string> {
    const sign = crypto.createSign('RSA-SHA256');
    sign.update(data);
    sign.end();
    return sign.sign(privateKey, 'base64');
  }

  /**
   * Verify digital signature
   */
  async verifyDigitalSignature(data: string, signature: string, publicKey: string): Promise<boolean> {
    const verify = crypto.createVerify('RSA-SHA256');
    verify.update(data);
    verify.end();
    return verify.verify(publicKey, signature, 'base64');
  }

  /**
   * Generate certificate signing request (CSR)
   */
  generateCSR(commonName: string, organization: string, email: string): { csr: string; privateKey: string } {
    const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', {
      modulusLength: 2048,
      publicKeyEncoding: {
        type: 'spki',
        format: 'pem'
      },
      privateKeyEncoding: {
        type: 'pkcs8',
        format: 'pem'
      }
    });

    const csr = crypto.createCSR({
      publicKey: publicKey,
      subject: {
        commonName,
        organizationName: organization,
        emailAddress: email
      }
    });

    return { csr, privateKey };
  }

  /**
   * Encrypt data for specific recipient using their public key
   */
  async encryptForRecipient(data: string, recipientPublicKey: string): Promise<string> {
    const buffer = Buffer.from(data, 'utf8');
    const encrypted = crypto.publicEncrypt(recipientPublicKey, buffer);
    return encrypted.toString('base64');
  }

  /**
   * Decrypt data using private key
   */
  async decryptFromRecipient(encryptedData: string, privateKey: string): Promise<string> {
    const buffer = Buffer.from(encryptedData, 'base64');
    const decrypted = crypto.privateDecrypt(privateKey, buffer);
    return decrypted.toString('utf8');
  }
}