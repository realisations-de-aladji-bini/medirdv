import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '../config/database';
import { LoginRequest, RegisterRequest, AuthResponse, JWTPayload } from '../models/user.model';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRES_IN = '1h';
const REFRESH_TOKEN_EXPIRES_IN = '7d';

// Générer un access token
const generateAccessToken = (payload: JWTPayload): string => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

// Générer un refresh token
const generateRefreshToken = (payload: JWTPayload): string => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRES_IN });
};

// Login
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password }: LoginRequest = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email et mot de passe requis' });
    }

    // Récupérer l'utilisateur avec son rôle
    const userResult = await pool.query(
      `SELECT u.*, r.nom as role_nom
       FROM users u
       JOIN roles r ON u.role_id = r.id
       WHERE u.email = $1 AND u.is_active = true`,
      [email]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({ error: 'Identifiants invalides' });
    }

    const user = userResult.rows[0];

    // Vérifier le mot de passe
    if (!user.password_hash) {
      return res.status(401).json({ error: 'Veuillez utiliser OAuth pour vous connecter' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Identifiants invalides' });
    }

    // Récupérer l'ID patient ou médecin
    let patientId = null;
    let medecinId = null;

    if (user.role_nom === 'patient') {
      const patientLink = await pool.query(
        'SELECT patient_id FROM user_patients WHERE user_id = $1',
        [user.id]
      );
      if (patientLink.rows.length > 0) {
        patientId = patientLink.rows[0].patient_id;
      }
    } else if (user.role_nom === 'medecin') {
      const medecinLink = await pool.query(
        'SELECT medecin_id FROM user_medecins WHERE user_id = $1',
        [user.id]
      );
      if (medecinLink.rows.length > 0) {
        medecinId = medecinLink.rows[0].medecin_id;
      }
    }

    // Créer les tokens
    const tokenPayload: JWTPayload = {
      userId: user.id,
      email: user.email,
      role: user.role_nom,
      patientId,
      medecinId,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    // Sauvegarder le refresh token
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    
    await pool.query(
      'INSERT INTO sessions (user_id, refresh_token, expires_at) VALUES ($1, $2, $3)',
      [user.id, refreshToken, expiresAt]
    );

    // Mettre à jour last_login
    await pool.query(
      'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = $1',
      [user.id]
    );

    const response: AuthResponse = {
      user: {
        id: user.id,
        email: user.email,
        role: user.role_nom,
        patient_id: patientId,
        medecin_id: medecinId,
      },
      accessToken,
      refreshToken,
    };

    res.json(response);
  } catch (error) {
    console.error('Erreur login:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Register
export const register = async (req: Request, res: Response) => {
  try {
    const { email, password, nom, prenom, role, telephone, date_naissance, specialite }: RegisterRequest = req.body;

    if (!email || !password || !nom || !prenom || !role) {
      return res.status(400).json({ error: 'Tous les champs obligatoires doivent être remplis' });
    }

    if (!['patient', 'medecin'].includes(role)) {
      return res.status(400).json({ error: 'Rôle invalide' });
    }

    // Vérifier si l'email existe déjà
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({ error: 'Un compte avec cet email existe déjà' });
    }

    // Hasher le mot de passe
    const passwordHash = await bcrypt.hash(password, 10);

    // Récupérer l'ID du rôle
    const roleResult = await pool.query(
      'SELECT id FROM roles WHERE nom = $1',
      [role]
    );

    if (roleResult.rows.length === 0) {
      return res.status(400).json({ error: 'Rôle non trouvé' });
    }

    const roleId = roleResult.rows[0].id;

    // Créer l'utilisateur
    const userResult = await pool.query(
      `INSERT INTO users (email, password_hash, role_id, oauth_provider)
       VALUES ($1, $2, $3, 'local')
       RETURNING id, email, role_id`,
      [email, passwordHash, roleId]
    );

    const newUser = userResult.rows[0];

    // Créer le patient ou médecin associé
    if (role === 'patient') {
      const patientResult = await pool.query(
        `INSERT INTO patients (nom, prenom, email, telephone, date_naissance)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id`,
        [nom, prenom, email, telephone, date_naissance || null]
      );

      const patientId = patientResult.rows[0].id;

      // Lier user et patient
      await pool.query(
        'INSERT INTO user_patients (user_id, patient_id) VALUES ($1, $2)',
        [newUser.id, patientId]
      );

      const response: AuthResponse = {
        user: {
          id: newUser.id,
          email: newUser.email,
          role,
          patient_id: patientId,
        },
        accessToken: generateAccessToken({
          userId: newUser.id,
          email: newUser.email,
          role,
          patientId,
        }),
        refreshToken: generateRefreshToken({
          userId: newUser.id,
          email: newUser.email,
          role,
          patientId,
        }),
      };

      res.status(201).json(response);
    } else if (role === 'medecin') {
      const medecinResult = await pool.query(
        `INSERT INTO medecins (nom, prenom, email, specialite)
         VALUES ($1, $2, $3, $4)
         RETURNING id`,
        [nom, prenom, email, specialite || null]
      );

      const medecinId = medecinResult.rows[0].id;

      // Lier user et médecin
      await pool.query(
        'INSERT INTO user_medecins (user_id, medecin_id) VALUES ($1, $2)',
        [newUser.id, medecinId]
      );

      const response: AuthResponse = {
        user: {
          id: newUser.id,
          email: newUser.email,
          role,
          medecin_id: medecinId,
        },
        accessToken: generateAccessToken({
          userId: newUser.id,
          email: newUser.email,
          role,
          medecinId,
        }),
        refreshToken: generateRefreshToken({
          userId: newUser.id,
          email: newUser.email,
          role,
          medecinId,
        }),
      };

      res.status(201).json(response);
    }
  } catch (error) {
    console.error('Erreur register:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Refresh token
export const refreshToken = async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ error: 'Refresh token requis' });
    }

    // Vérifier le refresh token
    const decoded = jwt.verify(refreshToken, JWT_SECRET) as JWTPayload;

    // Vérifier si le token existe en base
    const sessionResult = await pool.query(
      'SELECT * FROM sessions WHERE refresh_token = $1 AND user_id = $2 AND expires_at > CURRENT_TIMESTAMP',
      [refreshToken, decoded.userId]
    );

    if (sessionResult.rows.length === 0) {
      return res.status(401).json({ error: 'Refresh token invalide ou expiré' });
    }

    // Générer un nouveau access token
    const newAccessToken = generateAccessToken({
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role,
      patientId: decoded.patientId,
      medecinId: decoded.medecinId,
    });

    res.json({ accessToken: newAccessToken });
  } catch (error) {
    console.error('Erreur refreshToken:', error);
    res.status(401).json({ error: 'Token invalide' });
  }
};

// Logout
export const logout = async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;

    if (refreshToken) {
      // Supprimer le refresh token
      await pool.query(
        'DELETE FROM sessions WHERE refresh_token = $1',
        [refreshToken]
      );
    }

    res.json({ message: 'Déconnexion réussie' });
  } catch (error) {
    console.error('Erreur logout:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Get current user profile
export const getProfile = async (req: Request, res: Response) => {
  try {
    // req.user est ajouté par le middleware d'authentification
    const userId = (req as any).user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Non authentifié' });
    }

    const userResult = await pool.query(
      `SELECT u.id, u.email, u.is_active, u.last_login, r.nom as role
       FROM users u
       JOIN roles r ON u.role_id = r.id
       WHERE u.id = $1`,
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }

    const user = userResult.rows[0];
    let profile: any = { ...user };

    // Récupérer les infos patient ou médecin
    if (user.role === 'patient') {
      const patientResult = await pool.query(
        `SELECT p.* FROM patients p
         JOIN user_patients up ON p.id = up.patient_id
         WHERE up.user_id = $1`,
        [userId]
      );
      if (patientResult.rows.length > 0) {
        profile.patient = patientResult.rows[0];
      }
    } else if (user.role === 'medecin') {
      const medecinResult = await pool.query(
        `SELECT m.* FROM medecins m
         JOIN user_medecins um ON m.id = um.medecin_id
         WHERE um.user_id = $1`,
        [userId]
      );
      if (medecinResult.rows.length > 0) {
        profile.medecin = medecinResult.rows[0];
      }
    }

    res.json(profile);
  } catch (error) {
    console.error('Erreur getProfile:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};
