import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { JWTPayload } from '../models/user.model';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Extension de l'interface Request pour inclure user
declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
    }
  }
}

// Middleware pour vérifier le token JWT
export const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Format: "Bearer TOKEN"

    if (!token) {
      return res.status(401).json({ error: 'Token d\'authentification requis' });
    }

    jwt.verify(token, JWT_SECRET, (err, decoded) => {
      if (err) {
        return res.status(403).json({ error: 'Token invalide ou expiré' });
      }

      req.user = decoded as JWTPayload;
      next();
    });
  } catch (error) {
    console.error('Erreur authenticateToken:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Middleware pour vérifier le rôle de l'utilisateur
export const checkRole = (...allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Non authentifié' });
      }

      if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({ 
          error: 'Accès refusé',
          message: `Cette action nécessite l'un des rôles suivants : ${allowedRoles.join(', ')}` 
        });
      }

      next();
    } catch (error) {
      console.error('Erreur checkRole:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  };
};

// Middleware optionnel : extraire l'utilisateur du token s'il existe, mais ne pas bloquer
export const optionalAuth = (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (!err) {
          req.user = decoded as JWTPayload;
        }
      });
    }

    next();
  } catch (error) {
    // En cas d'erreur, on continue simplement sans user
    next();
  }
};

// Middleware pour vérifier que l'utilisateur accède à ses propres données
export const checkOwnership = (resourceType: 'patient' | 'medecin') => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Non authentifié' });
      }

      const resourceId = parseInt(req.params.id);
      
      if (resourceType === 'patient') {
        // Un patient ne peut accéder qu'à ses propres données
        if (req.user.role === 'patient' && req.user.patientId !== resourceId) {
          return res.status(403).json({ error: 'Accès refusé à ces données' });
        }
      } else if (resourceType === 'medecin') {
        // Un médecin ne peut modifier que ses propres données
        if (req.user.role === 'medecin' && req.user.medecinId !== resourceId) {
          return res.status(403).json({ error: 'Accès refusé à ces données' });
        }
      }

      next();
    } catch (error) {
      console.error('Erreur checkOwnership:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  };
};
