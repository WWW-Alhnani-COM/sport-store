# PostgreSQL backups in this repository

The sport-store database is backed up daily by GitHub Actions. No third-party
backup-storage service is used. The encrypted backup files are written to the
database-backups branch, not to main.

## One-time setup

In GitHub, open **Settings → Secrets and variables → Actions → New repository secret**
and add:

- NEON_DATABASE_URL: the connection string for the Neon sport_store database.
- BACKUP_ENCRYPTION_KEY: a long, unique passphrase used only to encrypt backups.

Generate a strong passphrase locally, for example:

~~~bash
openssl rand -base64 48
~~~

Save it in a password manager. Do not commit it, paste it into source code, or send it
in chat. The encryption key is required to restore every backup.

Because this repository is currently public, only encrypted backup files are stored
in the backup branch. The database URL and encryption key must remain GitHub Actions
secrets. Anyone without the encryption key cannot read the dump.

## Schedule and retention

- Runs daily at 03:00 UTC, and can also be started manually from **Actions → PostgreSQL repository backup → Run workflow**.
- Uses PostgreSQL 17 pg_dump custom format with compression.
- Encrypts the dump with AES-256-CBC and PBKDF2 (600,000 iterations).
- Verifies decryption and the PostgreSQL archive directory before publishing.
- Keeps the latest seven encrypted snapshots in database-backups.
- Rejects an individual encrypted file larger than 95 MB to avoid GitHub's 100 MB file limit.

The backup branch is force-updated with a fresh root commit on each run. This limits
the branch's visible history, but GitHub may retain unreachable objects temporarily;
this is not a cryptographic deletion guarantee.

## Restore a backup

Download the desired .dump.enc file from the database-backups branch. Keep its
matching .sha256 file and verify the checksum:

~~~bash
sha256sum -c sport-store-YYYYMMDDTHHMMSSZ.dump.enc.sha256
~~~

Decrypt it using the same BACKUP_ENCRYPTION_KEY:

~~~bash
openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 \
  -in sport-store-YYYYMMDDTHHMMSSZ.dump.enc \
  -out sport-store.dump \
  -pass env:BACKUP_ENCRYPTION_KEY
~~~

Set TARGET_DATABASE_URL to the connection string of the destination PostgreSQL
database, then restore:

~~~bash
pg_restore --verbose --clean --if-exists --no-owner --no-acl \
  --dbname="$TARGET_DATABASE_URL" sport-store.dump
~~~

For a new empty database, --clean --if-exists is optional. Review the target
database before restoring because --clean removes existing objects with matching
names. The dump contains database schema and data, but not Neon project settings,
roles outside the dump, or application secrets.

## Important limitations

- GitHub repository storage is not a substitute for an independent disaster-recovery
  location. If the repository or its backup branch is deleted, these backups may be
  lost with it.
- This workflow cannot start until both repository secrets are configured.
- A scheduled workflow is not proof of a successful backup; check the latest run in
  the Actions tab and verify that the backup branch contains a recent encrypted file.
