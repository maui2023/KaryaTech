import { EncryptionService, type EncryptedPayload } from '../core/EncryptionService';
import {
  type AudienceSubmission,
  type GoogleSheetIntegration,
  type GuidelineItem,
  type KaryaTechDatabaseState,
  type ParticipantSubmission,
  type SiteInfo,
} from '../models/RecordModel';
import {
  SqliteService,
} from '../services/SqliteService';
import { HomeView, type AdminSection } from '../views/HomeView';

/**
 * Primary application controller coordinating SqliteService data and HomeView templates.
 */
export class HomeController {
  private readonly sqliteService: SqliteService;
  private readonly encryptionService: EncryptionService;
  private readonly view: HomeView;

  constructor(
    sqliteService: SqliteService,
    encryptionService: EncryptionService,
    view: HomeView
  ) {
    this.sqliteService = sqliteService;
    this.encryptionService = encryptionService;
    this.view = view;
  }

  /**
   * Render the KaryaTech landing page.
   */
  public async index(): Promise<void> {
    const [metadata, records, siteInfo] = await Promise.all([
      this.sqliteService.getMetadata(),
      this.sqliteService.getAllRecords(),
      this.sqliteService.getSiteInfo(),
    ]);
    this.view.renderLanding(metadata, records, siteInfo);
  }

  /**
   * Render the KaryaTech guidelines & terms page.
   */
  public async guidelines(): Promise<void> {
    const [metadata, guidelines] = await Promise.all([
      this.sqliteService.getMetadata(),
      this.sqliteService.getGuidelines(),
    ]);
    this.view.renderGuidelines(metadata, guidelines);
  }

  /**
   * Render the participant (presenter) registration form.
   */
  public async participantForm(): Promise<void> {
    const metadata = await this.sqliteService.getMetadata();
    this.view.renderParticipantForm(
      metadata,
      async (input: Omit<ParticipantSubmission, 'id' | 'created_at'>) => {
        await this.sqliteService.addParticipant(input);
      }
    );
  }

  /**
   * Render the audience (fan) registration form.
   */
  public async audienceForm(): Promise<void> {
    const metadata = await this.sqliteService.getMetadata();
    this.view.renderAudienceForm(
      metadata,
      async (input: Omit<AudienceSubmission, 'id' | 'created_at'>) => {
        await this.sqliteService.addAudience(input);
      }
    );
  }

  /**
   * Render the hidden /admin dashboard (gated by encrypted SQLite3 vault + DB admins table).
   */
  public async admin(sectionParam: string = 'dashboard'): Promise<void> {
    const validSections: ReadonlySet<string> = new Set([
      'dashboard',
      'users',
      'site-info',
      'term',
      'admins',
      'settings',
    ]);
    const activeSection: AdminSection = validSections.has(sectionParam)
      ? (sectionParam as AdminSection)
      : 'dashboard';

    const metadata = await this.sqliteService.getMetadata();
    const currentAdmin = this.sqliteService.getCurrentAdmin();

    if (!this.sqliteService.isAdminUnlocked() || !currentAdmin) {
      const availability = await this.sqliteService.checkVaultAvailability();
      this.view.renderAdminLogin(metadata, availability, {
        onUnlockLogin: async (params: {
          username: string;
          password: string;
        }) => {
          const result = await this.sqliteService.unlockAndAuthenticate(params);
          if (result.ok) {
            await this.admin(activeSection);
          }
          return result;
        },
        onInitializeVault: async (params: {
          username: string;
          password: string;
        }) => {
          const result = await this.sqliteService.initializeNewEncryptedVault(params);
          if (result.ok) {
            await this.admin(activeSection);
          }
          return result;
        },
      });
      return;
    }

    const dbState = await this.sqliteService.getDatabaseState();

    this.view.renderAdmin(metadata, dbState, currentAdmin, activeSection, {
      onLogout: () => {
        this.sqliteService.lockVault();
        void this.admin('dashboard');
      },
      onSaveSiteInfo: async (info: SiteInfo) => {
        await this.sqliteService.updateSiteInfo(info);
      },
      onSaveGuideline: async (
        item: Omit<GuidelineItem, 'id' | 'updated_at'> & { id?: number }
      ) => {
        await this.sqliteService.saveGuideline(item);
        await this.admin(activeSection);
      },
      onDeleteGuideline: async (id: number) => {
        await this.sqliteService.deleteGuideline(id);
        await this.admin(activeSection);
      },
      onDeleteParticipant: async (id: number) => {
        await this.sqliteService.deleteParticipant(id);
        await this.admin(activeSection);
      },
      onDeleteAudience: async (id: number) => {
        await this.sqliteService.deleteAudience(id);
        await this.admin(activeSection);
      },
      onCreateAdmin: async (input: {
        username: string;
        display_name: string;
        password: string;
        role: 'superadmin' | 'admin';
      }) => {
        await this.sqliteService.createAdminUser(input);
        await this.admin('admins');
      },
      onResetAdminPassword: async (id: number, newPassword: string) => {
        await this.sqliteService.updateAdminPassword(id, newPassword);
        await this.admin('admins');
      },
      onToggleAdminActive: async (id: number) => {
        await this.sqliteService.toggleAdminActive(id);
        await this.admin('admins');
      },
      onDeleteAdmin: async (id: number) => {
        await this.sqliteService.deleteAdminUser(id);
        await this.admin('admins');
      },
      onDownloadEncryptedVault: async (passphrase?: string) => {
        return this.sqliteService.exportEncryptedVaultBytes(passphrase);
      },
      onImportEncryptedVault: async (vaultBytes: Uint8Array, passphrase: string) => {
        await this.sqliteService.importEncryptedVaultBytes(vaultBytes, passphrase);
        await this.admin(activeSection);
      },
      onChangeDbPassphrase: async (currentPassphrase: string, newPassphrase: string) => {
        await this.sqliteService.changeDatabasePassphrase(currentPassphrase, newPassphrase);
      },
      onExportEncrypted: async (passphrase: string) => {
        const state = await this.sqliteService.getDatabaseState();
        const safeBackup = {
          siteInfo: state.siteInfo,
          guidelines: state.guidelines,
          participants: state.participants,
          audience: state.audience,
        };
        const encrypted = await this.encryptionService.encrypt(
          JSON.stringify(safeBackup),
          passphrase
        );
        return JSON.stringify(encrypted, null, 2);
      },
      onImportEncrypted: async (rawPayload: string, passphrase: string) => {
        const parsed = JSON.parse(rawPayload) as EncryptedPayload;
        const decrypted = await this.encryptionService.decrypt(
          parsed,
          passphrase
        );
        const state = JSON.parse(decrypted) as KaryaTechDatabaseState;
        await this.sqliteService.restoreDatabaseState(state);
        await this.admin(activeSection);
      },
      onSaveGoogleSheetIntegration: async (
        next: Omit<GoogleSheetIntegration, 'last_synced_at'>
      ) => {
        await this.sqliteService.saveGoogleSheetIntegration(next);
      },
      onSyncGoogleSheets: async () => {
        const result = await this.sqliteService.syncFromGoogleSheets();
        return result;
      },
      onClearLocalVault: async () => {
        await this.sqliteService.clearLocalEncryptedVault();
        await this.admin('dashboard');
      },
    });
  }

  /**
   * Render the MVC architecture & features overview page.
   */
  public async features(): Promise<void> {
    const metadata = await this.sqliteService.getMetadata();
    this.view.renderFeatures(metadata);
  }

  /**
   * Render the searchable sample records explorer.
   */
  public async records(initialQuery: string = ''): Promise<void> {
    const [metadata, records] = await Promise.all([
      this.sqliteService.getMetadata(),
      this.sqliteService.searchRecords(initialQuery),
    ]);

    const handleSearch = async (nextQuery: string): Promise<void> => {
      const filtered = await this.sqliteService.searchRecords(nextQuery);
      this.view.renderRecords(metadata, filtered, nextQuery, (q) => {
        void handleSearch(q);
      });
      const input = document.querySelector<HTMLInputElement>(
        '#record-search-input'
      );
      if (input) {
        input.focus();
        input.setSelectionRange(nextQuery.length, nextQuery.length);
      }
    };

    this.view.renderRecords(metadata, records, initialQuery, (q) => {
      void handleSearch(q);
    });
  }

  /**
   * Render a single record detail page.
   */
  public async showRecord(idParam: string): Promise<void> {
    const id = Number.parseInt(idParam, 10);
    const [metadata, record] = await Promise.all([
      this.sqliteService.getMetadata(),
      Number.isInteger(id) ? this.sqliteService.getRecordById(id) : Promise.resolve(null),
    ]);
    this.view.renderRecordDetail(metadata, record, idParam);
  }

  /**
   * Render the security & encrypted SQLite3 workflow page.
   */
  public async security(): Promise<void> {
    const metadata = await this.sqliteService.getMetadata();
    this.view.renderSecurity(metadata, this.encryptionService.isSupported(), {
      onEncryptTest: async (plaintext: string, passphrase: string) => {
        const encrypted = await this.encryptionService.encrypt(
          plaintext,
          passphrase
        );
        const decrypted = await this.encryptionService.decrypt(
          encrypted,
          passphrase
        );
        return JSON.stringify(
          {
            algorithm: encrypted.algorithm,
            kdf: encrypted.kdf,
            iv: encrypted.iv,
            ciphertextPreview: `${encrypted.ciphertext.slice(0, 32)}...`,
            decryptedMatch: decrypted === plaintext,
          },
          null,
          2
        );
      },
    });
  }

  /**
   * Render the 404 Not Found view.
   */
  public async notFound(path: string): Promise<void> {
    const metadata = await this.sqliteService.getMetadata();
    this.view.renderNotFound(metadata, path);
  }
}
