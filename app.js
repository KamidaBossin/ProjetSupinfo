const inputImage = document.getElementById("image");
const texteHaut = document.getElementById("texte-haut");
const texteBas = document.getElementById("texte-bas");
const boutonTelecharger = document.getElementById("bouton-telecharger");
const boutonSauvegarder = document.getElementById("bouton-sauvegarder");
const boutonPartager = document.getElementById("bouton-partager");
const canvas = document.getElementById("canvas-meme");
const contexte = canvas.getContext("2d");
const blocGalerie = document.getElementById("galerie");

let imageChargee = null;
let imageOriginale = "";
let galerie = [];

try {
  galerie = JSON.parse(localStorage.getItem("galerieMemes")) || [];
  galerie = galerie.filter(meme => meme.imageOriginale && meme.imageMeme);
} catch (erreur) {
  galerie = [];
}

function activerBoutons() {
  boutonTelecharger.disabled = false;
  boutonSauvegarder.disabled = false;
  boutonPartager.disabled = false;
}

function chargerDansCanvas(source, meme = null) {
  const image = new Image();

  image.onload = function () {
    const ratio = Math.min(600 / image.width, 600 / image.height, 1);
    canvas.width = Math.round(image.width * ratio);
    canvas.height = Math.round(image.height * ratio);
    contexte.drawImage(image, 0, 0, canvas.width, canvas.height);

    imageChargee = image;
    imageOriginale = canvas.toDataURL("image/png");

    if (meme) {
      texteHaut.value = meme.texteHaut;
      texteBas.value = meme.texteBas;
    }

    activerBoutons();
    dessinerMeme();
    afficherGalerie();
  };

  image.src = source;
}

function chargerImage(event) {
  const fichier = event.target.files[0];
  if (!fichier) return;

  const lecteur = new FileReader();
  lecteur.onload = () => chargerDansCanvas(lecteur.result);
  lecteur.readAsDataURL(fichier);
}

function dessinerTexte(texte, y, position) {
  texte = texte.trim().toUpperCase();
  if (!texte) return;

  const taille = Math.max(28, canvas.width / 12);
  contexte.font = taille + "px Impact, Arial Black, sans-serif";
  contexte.textAlign = "center";
  contexte.textBaseline = position;
  contexte.lineWidth = Math.max(3, taille / 10);
  contexte.strokeStyle = "black";
  contexte.fillStyle = "white";
  contexte.strokeText(texte, canvas.width / 2, y);
  contexte.fillText(texte, canvas.width / 2, y);
}

function dessinerMeme() {
  contexte.clearRect(0, 0, canvas.width, canvas.height);

  if (!imageChargee) {
    contexte.fillStyle = "#e5e7eb";
    contexte.fillRect(0, 0, canvas.width, canvas.height);
    contexte.fillStyle = "#555";
    contexte.font = "22px Arial";
    contexte.textAlign = "center";
    contexte.fillText("Choisis une image", canvas.width / 2, canvas.height / 2);
    return;
  }

  contexte.drawImage(imageChargee, 0, 0, canvas.width, canvas.height);
  dessinerTexte(texteHaut.value, 20, "top");
  dessinerTexte(texteBas.value, canvas.height - 20, "bottom");
}

function telechargerMeme() {
  const lien = document.createElement("a");
  lien.download = "meme.png";
  lien.href = canvas.toDataURL("image/png");
  lien.click();
}

function sauvegarderMeme() {
  const meme = {
    imageOriginale,
    imageMeme: canvas.toDataURL("image/png"),
    texteHaut: texteHaut.value,
    texteBas: texteBas.value
  };

  galerie.unshift(meme);
  galerie = galerie.slice(0, 12);
  localStorage.setItem("galerieMemes", JSON.stringify(galerie));
  afficherGalerie();
}

function afficherGalerie() {
  if (galerie.length === 0) {
    blocGalerie.innerHTML = '<p class="message-galerie">Aucun mème sauvegardé pour le moment.</p>';
    return;
  }

  blocGalerie.innerHTML = galerie.map(function (meme, index) {
    return `<button type="button" class="meme-sauvegarde" data-index="${index}">
      <img src="${meme.imageMeme}" alt="Mème sauvegardé">
    </button>`;
  }).join("");
}

function selectionnerMeme(event) {
  const bouton = event.target.closest(".meme-sauvegarde");
  if (!bouton) return;

  const index = Number(bouton.dataset.index);
  chargerDansCanvas(galerie[index].imageOriginale, galerie[index]);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function partagerMeme() {
  if (!navigator.share) {
    alert("Le partage n'est pas disponible dans ce navigateur.");
    return;
  }

  canvas.toBlob(async function (blob) {
    const fichier = new File([blob], "meme.png", { type: "image/png" });
    try {
      await navigator.share({ title: "Mon mème", files: [fichier] });
    } catch (erreur) {
      alert("Partage annulé ou non supporté.");
    }
  }, "image/png");
}

inputImage.addEventListener("change", chargerImage);
texteHaut.addEventListener("input", dessinerMeme);
texteBas.addEventListener("input", dessinerMeme);
boutonTelecharger.addEventListener("click", telechargerMeme);
boutonSauvegarder.addEventListener("click", sauvegarderMeme);
boutonPartager.addEventListener("click", partagerMeme);
blocGalerie.addEventListener("click", selectionnerMeme);

afficherGalerie();
dessinerMeme();
