export interface EncryptedPayload {
  algorithm: 'AES-GCM';
  kdf: 'PBKDF2-SHA256';
  iterations: number;
  salt: string;
  iv: string;
  ciphertext: string;
}

export interface PasswordHashRecord {
  passwordHash: string;
  passwordSalt: string;
  kdfAlgorithm: 'PBKDF2-SHA256';
  kdfIterations: number;
}

export interface VaultKeySlot {
  usernameHash: string;
  wrapSalt: string;
  iterations: number;
  wrapIv: string;
  wrappedDek: string;
}

interface Ktenc02Header {
  v: 2;
  iv: string;
  slots: VaultKeySlot[];
}

const PBKDF2_ITERATIONS = 150_000;
const SALT_BYTES = 16;
const IV_BYTES = 12;
const DEK_BYTES = 32;
const PASSWORD_HASH_BITS = 256;
const VAULT_MAGIC = new Uint8Array([0x4b, 0x54, 0x45, 0x4e, 0x43, 0x30, 0x31, 0x00]); // "KTENC01\0"
const VAULT_V2_MAGIC = new Uint8Array([0x4b, 0x54, 0x45, 0x4e, 0x43, 0x30, 0x32, 0x00]); // "KTENC02\0"
const VAULT_HEADER_BYTES = VAULT_MAGIC.length + 4 + SALT_BYTES + IV_BYTES; // 40 bytes

/**
 * Client-side Web Crypto API utility (AES-GCM + PBKDF2).
 * Contains zero hardcoded secrets; passphrases must be supplied at runtime.
 */
export class EncryptionService {
  private readonly encoder = new TextEncoder();
  private readonly decoder = new TextDecoder();

  /**
   * Check whether the browser supports Web Crypto subtle operations.
   */
  public isSupported(): boolean {
    return (
      typeof globalThis.crypto !== 'undefined' &&
      typeof globalThis.crypto.subtle !== 'undefined'
    );
  }

  /**
   * Encrypt UTF-8 plaintext with a runtime-supplied passphrase.
   */
  public async encrypt(
    plaintext: string,
    passphrase: string
  ): Promise<EncryptedPayload> {
    this.assertSupported();
    if (!passphrase) {
      throw new Error('Passphrase is required for encryption.');
    }

    const salt = globalThis.crypto.getRandomValues(new Uint8Array(SALT_BYTES));
    const iv = globalThis.crypto.getRandomValues(new Uint8Array(IV_BYTES));
    const key = await this.deriveKey(passphrase, salt, ['encrypt']);

    const encrypted = await globalThis.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      this.encoder.encode(plaintext)
    );

    return {
      algorithm: 'AES-GCM',
      kdf: 'PBKDF2-SHA256',
      iterations: PBKDF2_ITERATIONS,
      salt: this.toBase64(salt),
      iv: this.toBase64(iv),
      ciphertext: this.toBase64(new Uint8Array(encrypted)),
    };
  }

  /**
   * Decrypt an AES-GCM payload using a runtime-supplied passphrase.
   */
  public async decrypt(
    payload: EncryptedPayload,
    passphrase: string
  ): Promise<string> {
    this.assertSupported();
    if (!passphrase) {
      throw new Error('Passphrase is required for decryption.');
    }

    const salt = this.fromBase64(payload.salt);
    const iv = this.fromBase64(payload.iv);
    const ciphertext = this.fromBase64(payload.ciphertext);
    const key = await this.deriveKey(
      passphrase,
      salt,
      ['decrypt'],
      payload.iterations
    );

    const decrypted = await globalThis.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      ciphertext
    );

    return this.decoder.decode(decrypted);
  }

  /**
   * Encrypt raw binary bytes (such as a SQLite3 database) into the KTENC01 binary vault format.
   * Format: [8B magic "KTENC01\0"][4B uint32BE iterations][16B salt][12B iv][AES-GCM ciphertext+tag]
   */
  public async encryptBinaryVault(
    data: Uint8Array,
    passphrase: string,
    iterations: number = PBKDF2_ITERATIONS
  ): Promise<Uint8Array> {
    this.assertSupported();
    if (!passphrase) {
      throw new Error('Kunci enkripsi pangkalan data diperlukan.');
    }

    const salt = globalThis.crypto.getRandomValues(new Uint8Array(SALT_BYTES));
    const iv = globalThis.crypto.getRandomValues(new Uint8Array(IV_BYTES));
    const header = new Uint8Array(VAULT_HEADER_BYTES);
    header.set(VAULT_MAGIC, 0);
    new DataView(header.buffer).setUint32(VAULT_MAGIC.length, iterations, false);
    header.set(salt, VAULT_MAGIC.length + 4);
    header.set(iv, VAULT_MAGIC.length + 4 + SALT_BYTES);

    const key = await this.deriveKey(passphrase, salt, ['encrypt'], iterations);
    const plainBuffer = new Uint8Array(data).buffer;
    const encrypted = await globalThis.crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv,
        additionalData: header,
      },
      key,
      plainBuffer
    );

    const cipherBytes = new Uint8Array(encrypted);
    const vault = new Uint8Array(header.length + cipherBytes.length);
    vault.set(header, 0);
    vault.set(cipherBytes, header.length);
    return vault;
  }

  /**
   * Decrypt a KTENC01 binary vault back into raw SQLite3 bytes.
   */
  public async decryptBinaryVault(
    vault: Uint8Array,
    passphrase: string
  ): Promise<Uint8Array> {
    this.assertSupported();
    if (!passphrase) {
      throw new Error('Kunci dekripsi pangkalan data diperlukan.');
    }
    if (vault.length <= VAULT_HEADER_BYTES) {
      throw new Error('Format fail pangkalan data terenkripsi tidak sah.');
    }

    for (let i = 0; i < VAULT_MAGIC.length; i += 1) {
      if (vault[i] !== VAULT_MAGIC[i]) {
        throw new Error('Tandatangan fail terenkripsi tidak sah (bukan KTENC01).');
      }
    }

    const header = vault.slice(0, VAULT_HEADER_BYTES);
    const iterations = new DataView(header.buffer, header.byteOffset, header.byteLength).getUint32(
      VAULT_MAGIC.length,
      false
    );
    if (iterations < 10_000 || iterations > 5_000_000) {
      throw new Error('Bilangan iterasi KDF tidak sah.');
    }

    const salt = header.slice(VAULT_MAGIC.length + 4, VAULT_MAGIC.length + 4 + SALT_BYTES);
    const iv = header.slice(VAULT_MAGIC.length + 4 + SALT_BYTES, VAULT_HEADER_BYTES);
    const ciphertext = vault.slice(VAULT_HEADER_BYTES);

    const key = await this.deriveKey(passphrase, salt, ['decrypt'], iterations);
    const decrypted = await globalThis.crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv,
        additionalData: header,
      },
      key,
      ciphertext
    );

    return new Uint8Array(decrypted);
  }

  public async encryptBytesToBase64(
    data: Uint8Array,
    passphrase: string
  ): Promise<string> {
    const vault = await this.encryptBinaryVault(data, passphrase);
    return this.toBase64(vault);
  }

  public async decryptBase64ToBytes(
    base64Vault: string,
    passphrase: string
  ): Promise<Uint8Array> {
    const vault = this.fromBase64(base64Vault);
    return this.decryptBinaryVault(vault, passphrase);
  }

  public generateRandomDek(): Uint8Array {
    this.assertSupported();
    return globalThis.crypto.getRandomValues(new Uint8Array(DEK_BYTES));
  }

  public isV2Vault(vault: Uint8Array): boolean {
    if (vault.length < VAULT_V2_MAGIC.length + 4) {
      return false;
    }
    for (let i = 0; i < VAULT_V2_MAGIC.length; i += 1) {
      if (vault[i] !== VAULT_V2_MAGIC[i]) {
        return false;
      }
    }
    return true;
  }

  public async createKeySlotForAdmin(
    username: string,
    password: string,
    dek: Uint8Array,
    iterations: number = PBKDF2_ITERATIONS
  ): Promise<VaultKeySlot> {
    this.assertSupported();
    const wrapSaltBytes = globalThis.crypto.getRandomValues(new Uint8Array(SALT_BYTES));
    const wrapIvBytes = globalThis.crypto.getRandomValues(new Uint8Array(IV_BYTES));
    const wrapSalt = this.toHex(wrapSaltBytes);
    const wrapIv = this.toHex(wrapIvBytes);
    const usernameHash = await this.computeUsernameHash(username, wrapSalt);

    const kek = await this.deriveKey(password, wrapSaltBytes, ['encrypt'], iterations);
    const wrappedBuffer = await globalThis.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv: wrapIvBytes },
      kek,
      new Uint8Array(dek).buffer
    );

    return {
      usernameHash,
      wrapSalt,
      iterations,
      wrapIv,
      wrappedDek: this.toBase64(new Uint8Array(wrappedBuffer)),
    };
  }

  public async encryptKeyringVault(
    data: Uint8Array,
    dek: Uint8Array,
    slots: VaultKeySlot[]
  ): Promise<Uint8Array> {
    this.assertSupported();
    if (slots.length === 0) {
      throw new Error('Sekurang-kurangnya satu slot admin diperlukan.');
    }

    const dataIv = globalThis.crypto.getRandomValues(new Uint8Array(IV_BYTES));
    const headerPayload: Ktenc02Header = {
      v: 2,
      iv: this.toBase64(dataIv),
      slots,
    };
    const headerJsonBytes = this.encoder.encode(JSON.stringify(headerPayload));
    const prefix = new Uint8Array(VAULT_V2_MAGIC.length + 4 + headerJsonBytes.length);
    prefix.set(VAULT_V2_MAGIC, 0);
    new DataView(prefix.buffer).setUint32(VAULT_V2_MAGIC.length, headerJsonBytes.length, false);
    prefix.set(headerJsonBytes, VAULT_V2_MAGIC.length + 4);

    const dekKey = await globalThis.crypto.subtle.importKey(
      'raw',
      new Uint8Array(dek).buffer,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt']
    );

    const encrypted = await globalThis.crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv: dataIv,
        additionalData: prefix,
      },
      dekKey,
      new Uint8Array(data).buffer
    );

    const cipherBytes = new Uint8Array(encrypted);
    const vault = new Uint8Array(prefix.length + cipherBytes.length);
    vault.set(prefix, 0);
    vault.set(cipherBytes, prefix.length);
    return vault;
  }

  public async decryptKeyringVaultWithCredentials(
    vault: Uint8Array,
    username: string,
    password: string
  ): Promise<{ sqliteBytes: Uint8Array; dek: Uint8Array }> {
    this.assertSupported();
    if (!this.isV2Vault(vault)) {
      throw new Error('Format fail vault bukan KTENC02.');
    }

    const headerLen = new DataView(vault.buffer, vault.byteOffset, vault.byteLength).getUint32(
      VAULT_V2_MAGIC.length,
      false
    );
    const prefixLen = VAULT_V2_MAGIC.length + 4 + headerLen;
    if (headerLen <= 0 || prefixLen >= vault.length) {
      throw new Error('Header vault KTENC02 tidak sah.');
    }

    const prefix = vault.slice(0, prefixLen);
    const headerJson = this.decoder.decode(
      vault.slice(VAULT_V2_MAGIC.length + 4, prefixLen)
    );
    const parsed = JSON.parse(headerJson) as Ktenc02Header;
    if (!parsed || parsed.v !== 2 || !Array.isArray(parsed.slots)) {
      throw new Error('Struktur header KTENC02 tidak sah.');
    }

    for (const slot of parsed.slots) {
      const expectedHash = await this.computeUsernameHash(username, slot.wrapSalt);
      if (expectedHash !== slot.usernameHash) {
        continue;
      }

      try {
        const wrapSalt = this.fromHex(slot.wrapSalt);
        const wrapIv = this.fromHex(slot.wrapIv);
        const wrappedDek = this.fromBase64(slot.wrappedDek);
        const kek = await this.deriveKey(
          password,
          wrapSalt,
          ['decrypt'],
          slot.iterations || PBKDF2_ITERATIONS
        );
        const dekBuffer = await globalThis.crypto.subtle.decrypt(
          { name: 'AES-GCM', iv: wrapIv },
          kek,
          wrappedDek
        );
        const dek = new Uint8Array(dekBuffer);

        const dekKey = await globalThis.crypto.subtle.importKey(
          'raw',
          new Uint8Array(dek).buffer,
          { name: 'AES-GCM', length: 256 },
          false,
          ['decrypt']
        );
        const dataIv = this.fromBase64(parsed.iv);
        const ciphertext = vault.slice(prefixLen);
        const plainBuffer = await globalThis.crypto.subtle.decrypt(
          {
            name: 'AES-GCM',
            iv: dataIv,
            additionalData: prefix,
          },
          dekKey,
          ciphertext
        );

        return {
          sqliteBytes: new Uint8Array(plainBuffer),
          dek,
        };
      } catch {
        // Continue checking remaining slots if any
      }
    }

    throw new Error('Nama pengguna atau kata laluan tidak sah.');
  }

  public async computeUsernameHash(username: string, saltHex: string): Promise<string> {
    return this.sha256Hex(`${saltHex}:${username.trim().toLowerCase()}`);
  }

  /**
   * Hash an admin password with PBKDF2-SHA256 and a per-user random salt.
   */
  public async hashPassword(
    password: string,
    iterations: number = PBKDF2_ITERATIONS
  ): Promise<PasswordHashRecord> {
    this.assertSupported();
    if (!password) {
      throw new Error('Kata laluan tidak boleh kosong.');
    }

    const salt = globalThis.crypto.getRandomValues(new Uint8Array(SALT_BYTES));
    const hashBytes = await this.derivePasswordBits(password, salt, iterations);

    return {
      passwordHash: this.toHex(hashBytes),
      passwordSalt: this.toHex(salt),
      kdfAlgorithm: 'PBKDF2-SHA256',
      kdfIterations: iterations,
    };
  }

  /**
   * Verify a plaintext password against a stored PBKDF2-SHA256 hash & salt.
   */
  public async verifyPassword(
    password: string,
    expectedHashHex: string,
    saltHex: string,
    iterations: number = PBKDF2_ITERATIONS
  ): Promise<boolean> {
    this.assertSupported();
    if (!password || !expectedHashHex || !saltHex) {
      return false;
    }
    const salt = this.fromHex(saltHex);
    const expected = this.fromHex(expectedHashHex);
    if (salt.length === 0 || expected.length === 0) {
      return false;
    }

    const actual = await this.derivePasswordBits(password, salt, iterations);
    return this.constantTimeEqual(actual, expected);
  }

  /**
   * Compute a SHA-256 hex digest for integrity checks.
   */
  public async sha256Hex(input: string): Promise<string> {
    this.assertSupported();
    const digest = await globalThis.crypto.subtle.digest(
      'SHA-256',
      this.encoder.encode(input)
    );
    return this.toHex(new Uint8Array(digest));
  }

  private async derivePasswordBits(
    password: string,
    salt: Uint8Array<ArrayBuffer>,
    iterations: number
  ): Promise<Uint8Array> {
    const keyMaterial = await globalThis.crypto.subtle.importKey(
      'raw',
      this.encoder.encode(password),
      'PBKDF2',
      false,
      ['deriveBits']
    );

    const bits = await globalThis.crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt,
        iterations,
        hash: 'SHA-256',
      },
      keyMaterial,
      PASSWORD_HASH_BITS
    );

    return new Uint8Array(bits);
  }

  private async deriveKey(
    passphrase: string,
    salt: BufferSource,
    usages: KeyUsage[],
    iterations: number = PBKDF2_ITERATIONS
  ): Promise<CryptoKey> {
    const keyMaterial = await globalThis.crypto.subtle.importKey(
      'raw',
      this.encoder.encode(passphrase),
      'PBKDF2',
      false,
      ['deriveKey']
    );

    return globalThis.crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt,
        iterations,
        hash: 'SHA-256',
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      usages
    );
  }

  private assertSupported(): void {
    if (!this.isSupported()) {
      throw new Error('Web Crypto API is not available in this environment.');
    }
  }

  private constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
    if (a.length !== b.length) {
      return false;
    }
    let diff = 0;
    for (let i = 0; i < a.length; i += 1) {
      diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
    }
    return diff === 0;
  }

  private toHex(bytes: Uint8Array): string {
    return Array.from(bytes)
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }

  private fromHex(hex: string): Uint8Array<ArrayBuffer> {
    if (hex.length % 2 !== 0 || !/^[0-9a-fA-F]*$/.test(hex)) {
      return new Uint8Array(new ArrayBuffer(0));
    }
    const buffer = new ArrayBuffer(hex.length / 2);
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    }
    return bytes;
  }

  private toBase64(bytes: Uint8Array): string {
    const chunkSize = 0x8000;
    const chunks: string[] = [];
    for (let i = 0; i < bytes.length; i += chunkSize) {
      const slice = bytes.subarray(i, i + chunkSize);
      chunks.push(String.fromCharCode(...slice));
    }
    return btoa(chunks.join(''));
  }

  private fromBase64(base64: string): Uint8Array<ArrayBuffer> {
    const binary = atob(base64);
    const buffer = new ArrayBuffer(binary.length);
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }
}
