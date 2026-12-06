// Données de test : seul le mode de rendez-vous change.
import base from '../../src/donnees-lylylocks.js';

export default { ...base, reservation: { ...base.reservation, mode: 'canal', canal: { type: 'email', destination: 'rdv@lylylocks.example' } } };
