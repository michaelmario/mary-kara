import { getAuth } from 'firebase/auth';
import { getFirestore, doc, updateDoc } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import CryptoJS from 'crypto-js';

// Service pour la sécurité des données personnelles
export const DataSecurityService = {
  // Chiffrer les données sensibles
  encryptData(data: string, userKey: string): string {
    return CryptoJS.AES.encrypt(data, userKey).toString();
  },

  // Déchiffrer les données sensibles
  decryptData(encryptedData: string, userKey: string): string {
    const bytes = CryptoJS.AES.decrypt(encryptedData, userKey);
    return bytes.toString(CryptoJS.enc.Utf8);
  },

  // Anonymiser les données pour le stockage
  anonymizeData(data: any): any {
    // Créer une copie pour ne pas modifier l'original
    const anonymized = { ...data };
    
    // Supprimer ou masquer les informations sensibles
    if (anonymized.email) anonymized.email = this.maskEmail(anonymized.email);
    if (anonymized.phoneNumber) anonymized.phoneNumber = this.maskPhoneNumber(anonymized.phoneNumber);
    
    return anonymized;
  },

  // Masquer l'email (ex: j***@example.com)
  maskEmail(email: string): string {
    const [username, domain] = email.split('@');
    if (username.length <= 1) return email;
    return `${username.charAt(0)}${'*'.repeat(username.length - 1)}@${domain}`;
  },

  // Masquer le numéro de téléphone (ex: +33 6** ** ** 78)
  maskPhoneNumber(phone: string): string {
    if (phone.length <= 4) return phone;
    const visibleStart = phone.substring(0, 4);
    const visibleEnd = phone.substring(phone.length - 2);
    return `${visibleStart}${'*'.repeat(phone.length - 6)}${visibleEnd}`;
  },

  // Nettoyer les données lors de la suppression de compte
  async cleanupUserData(userId: string): Promise<void> {
    const db = getFirestore();
    
    // Marquer les données comme anonymisées plutôt que de les supprimer complètement
    // pour conserver l'intégrité des statistiques
    await updateDoc(doc(db, 'users', userId), {
      email: 'anonymized@user.com',
      displayName: 'Utilisateur supprimé',
      phoneNumber: null,
      photoURL: null,
      isAnonymized: true,
      anonymizedAt: new Date().toISOString()
    });
  }
};

export default DataSecurityService;