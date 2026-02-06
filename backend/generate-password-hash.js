#!/usr/bin/env node

/**
 * Script pour générer des hashes bcrypt pour les mots de passe
 * Usage: node generate-password-hash.js [password]
 */

const bcrypt = require('bcrypt');

const SALT_ROUNDS = 10;

async function generateHash(password) {
  try {
    const hash = await bcrypt.hash(password, SALT_ROUNDS);
    console.log(`\n*** Hash bcrypt généré ***`);
    console.log(`Mot de passe : ${password}`);
    console.log(`Hash : ${hash}`);
    console.log(`\nUtilisez ce hash dans votre SQL :`);
    console.log(`UPDATE users SET password_hash = '${hash}' WHERE email = 'your@email.com';`);
    console.log('');
  } catch (error) {
    console.error('Erreur lors de la génération du hash:', error);
    process.exit(1);
  }
}

// Générer des hashes pour les mots de passe de test courants
async function generateTestHashes() {
  console.log('\n***********************************************************');
  console.log('|     Génération des hashes bcrypt pour les mots de passe     |');
  console.log('***********************************************************');
  
  const passwords = [
    'password123',
    'admin123',
    'medecin123',
    'patient123'
  ];

  for (const pwd of passwords) {
    await generateHash(pwd);
  }

  console.log('\n=== SQL de mise à jour pour fix-users-passwords.sql ===\n');
  
  const password123Hash = await bcrypt.hash('password123', SALT_ROUNDS);
  
  console.log(`-- Hash pour "password123" (à utiliser pour tous les comptes de test)`);
  console.log(`UPDATE users SET password_hash = '${password123Hash}' WHERE email IN (`);
  console.log(`    SELECT email FROM medecins UNION SELECT email FROM patients`);
  console.log(`);\n`);
  
  const admin123Hash = await bcrypt.hash('admin123', SALT_ROUNDS);
  console.log(`-- Hash pour le compte admin`);
  console.log(`UPDATE users SET password_hash = '${admin123Hash}' WHERE email = 'admin@medirdv.com';\n`);
}

// Si un mot de passe est passé en argument, le hasher
const password = process.argv[2];

if (password) {
  generateHash(password);
} else {
  generateTestHashes();
}
