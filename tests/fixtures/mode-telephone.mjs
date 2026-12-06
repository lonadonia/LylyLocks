// Données de test : seul le mode de rendez-vous change.
import base from '../../src/donnees-lylylocks.js';

export default { ...base, reservation: { ...base.reservation, mode: 'canal', canal: { type: 'telephone', destination: '+33 6 00 00 00 02' } } };
