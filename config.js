// Adresses du site de Sombreval : c'est le seul fichier à modifier.
window.SOMBREVAL = {
  // serveur du jeu, sans barre à la fin ; deviendra https://jouer.sombreval.fr
  jeu: 'https://sombreval.whitestone-dde9c2a4.germanywestcentral.azurecontainerapps.io',
  // fiche de l'appli sur Google Play ; tant que c'est vide, la page affiche « Bientôt sur Google Play »
  playStore: '',
  // adresse de contact montrée en bas de page et sur la page de confidentialité ; vide = rien
  contact: '',
};
// essais sur ce PC seulement : ?jeu=http://localhost:8099 (jamais en ligne, sinon n'importe qui pourrait détourner le lien)
if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) (function (u) { if (u) window.SOMBREVAL.jeu = u; })(new URLSearchParams(location.search).get('jeu'));
