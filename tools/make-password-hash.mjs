#!/usr/bin/env node
/**
 * Creates the cms-config.php file that holds the admin password hash.
 *
 *   node tools/make-password-hash.mjs "the new password" example.com.php
 *
 * (writes the file; without a file name it prints it instead)
 * Save the printed text OUTSIDE the web root as
 *   <folder above the web root>/cms-config/<web root folder name>.php
 * e.g. site in /home/user/example.com  ->  /home/user/cms-config/example.com.php
 *      site in /home/user/public_html  ->  /home/user/cms-config/public_html.php
 * Uses PBKDF2-SHA256 so no local PHP install is needed; the server verifies
 * it with hash_pbkdf2() (see public/api/_auth.php).
 */
import { pbkdf2Sync, randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";

const password = process.argv[2];
if (!password || password.length < 10) {
  console.error('Usage: node tools/make-password-hash.mjs "password (10+ characters)"');
  process.exit(1);
}

const iterations = 210000;
const salt = randomBytes(16);
const hash = pbkdf2Sync(password, salt, iterations, 32, "sha256");
const value = `pbkdf2$sha256$${iterations}$${salt.toString("base64")}$${hash.toString("base64")}`;

const php = `<?php
// Site admin password hash. Lives OUTSIDE the web root. Regenerate with tools/make-password-hash.mjs
return ['password_hash' => '${value}'];
`;

// With an output file name, write it directly as UTF-8. (PowerShell's `>` writes
// UTF-16, which PHP cannot read: the server then fails with a 500.)
const out = process.argv[3];
if (out) {
  writeFileSync(out, php, "utf8");
  console.log(`Wrote ${out} - upload it to cms-config/ (the folder above the site folder).`);
} else {
  process.stdout.write(php);
}
