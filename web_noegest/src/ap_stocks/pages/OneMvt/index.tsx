//src/ap_stocks/pages/OneMvt/index.tsx
import React, {useCallback, useEffect } from "react";
import * as s from "./index.css.ts";
import { useError } from "../../../hooks/useError";
import { useFiltres } from "../../hooks/contextFiltres/useFiltres";
import { useMouvement, useMvtPatch, useArticle } from "../../hooks/contextMouvement/useMouvement";
import { apiUrl } from "../../../constants/api.Constants";
import { MVT0, type MvtsRetour, type Mouvement } from "../../types/mouvement";
import { type Article } from "../../types/article";

import { lstMvtFields } from "../../constants/lstMvtFields";
import { useParams } from "react-router-dom";
import { OneMvtForm } from "../../components/OneMvtForm.tsx";
import { OneMvtBoutons} from "../../components/OneMvtBoutons.tsx";
import {getFlagsMouvement} from "../../utils/calculs.tsx";
import {dateToISO, stringToDate} from "../../../utils/dates.tsx";
import type { MvtFiltres } from "../../types/mvtFiltres.ts";
import { GetPageOrigine } from "../../constants/origines.ts";

// Crée une Mise en cache pour cette page
const movementCache = new Map<string, Mouvement>();

function mvtToPatch(mvt:Mouvement): Mouvement {
  // Transpose le mouvement reçu de l'api en mvtPatch de travail
  const {nb_colis, par_colis, ...leReste} = mvt;
  // Enrichissement en vue de l'affichage et du retour pour validation
  return {
    nb_colis: nb_colis??1,
    // par_colis n'étant pas stocké, il est recalculé
    par_colis: leReste.qte_mouvement / (nb_colis??1),
    ...leReste,
    // ajout de l'article.id pour l'avoir sous la main en direct
  };
}

export default function OneMvt() {
  // Lanceur de forms d'affichage mvtPatch et sa gestion
  const { setError } = useError();
  const { filtres, setFiltres } = useFiltres();
  const flags: [keyof Mouvement, Mouvement[keyof Mouvement]][] = getFlagsMouvement();
  const { mouvement, setMouvement} = useMouvement(); //original
  const { mvtPatch, setMvtPatch } = useMvtPatch(); // envoi modif
  const { setArticle, clearArticle } = useArticle();

  /* Contrôle la cohérence du contexte filtres avec le mouvement reçu,
    puis modifie filtre en conséquence.
  Vérifie le jour et l'origine qui ont pu reprendre des valeurs défaut
    lors d'un appel direct à un mouvement existant sans passer par les filtres.
  */
  useEffect(() => {
    console.log("useEffect mouvement :", mouvement);
    if (
      mouvement.id != 0
      && (
        filtres.jour?.getTime() !== stringToDate(mouvement.jour)?.getTime()
        || (filtres.origine !== mouvement.origine)
      )
    ) {
      const newFiltres = (): MvtFiltres => {
        const {jour, pageOrigine, origine, article, ...reste} = filtres;
        return {
          jour: stringToDate(mouvement.jour) ?? jour,
          pageOrigine: GetPageOrigine(mouvement.origine),
          origine: mouvement.origine,
          ...reste
        }
      }
      setFiltres(newFiltres())
    }
  }, [mouvement]);

  //const [formKey] = useState(0); // pour identifier chaque field dans form
  const { id: queryId } = useParams<{ id?: string }>();
  const isCreationMode = !queryId;

  const queryParams = new URLSearchParams();
  if (queryId) {
    queryParams.append("id", queryId);
  }
  const url = `${apiUrl.STMOUVEMENT_URL}?${queryParams.toString()}`;
  const urlPatch = `${url}-patch`

  const fields = lstMvtFields[filtres?.pageOrigine || "sorties"];

  // Traitement final mise en cache
  useEffect(() => {
    if (!mvtPatch || mvtPatch.id === 0) return;
    movementCache.set(url,mouvement);
    movementCache.set(urlPatch,mvtPatch);
    console.log("set cache: ",url)
  }, [mvtPatch]);

  // Initialise le mouvement à gérer, par fetch si modif ou MVT0 si creation
  useEffect(() => {
    console.log("useEffect url :", url);
    if (isCreationMode) {
      setMouvement(MVT0);
      setMvtPatch(MVT0);
      return;
    }

    // Vérifie si on a déjà les données en cache pour cette URL
    if (movementCache && movementCache.has(url)) {
      const cachedData = movementCache.get(url)!
      if (String(cachedData.id) == queryId) {
        const cachedPatch = movementCache.get(urlPatch)!;
        if (cachedPatch) {
          return
        } else {
        setMouvement(cachedData);
        setMvtPatch(cachedPatch);
        }
        return
      }
    }
    movementCache.clear();

    let isCurrent = true; // Pour éviter les mises à jour d'état si le composant se démonte
    console.log("Fetch de l'API pour l'id :", queryId);
    const executeFetch = async () => {
      try {
        const response = await fetch(url);

        if (!response.ok) {
          if (isCurrent) setError("Échec api mouvement: no response.");
          clearArticle();
          return; // Ajout d'un return pour éviter de continuer en cas d'erreur
        }
        const mvts: MvtsRetour = await response.json();
        const oneMvt = mvts.results[0];
        if (!oneMvt) {
          clearArticle();
          if (isCurrent) setError("Mouvement introuvable.");
          return;
        }
        const patch: Mouvement = mvtToPatch(oneMvt);
        if (oneMvt?.article) { // Mémoïse l'article du mouvement lu
          setArticle(oneMvt.article)
        }

        if (isCurrent) {
          // 2. Stocker dans le cache avant d'appliquer
          setMouvement(patch);
          setMvtPatch(patch);
        }

      } catch (error) {
        if (isCurrent) {
          console.error("Erreur lors du fetch :", error);
          setError(
            [
              "Échec d'appel à l'API des mouvement.",
              error instanceof Error ? error.message : String(error),
            ]
              .filter(Boolean)
              .join(" - ")
          );
        }
      }
    };
    void executeFetch();

    return () => {
      isCurrent = false;
    };
  }, [url, setError]);

  // Applique le filtre par patch sur le mouvement en cours
  useEffect(() => {
    setMvtPatch((prev) => {
      // On vérifie avec la valeur la plus récente (prev), au lieu de mvtPatch ancien
      if (
        prev.origine === filtres.origine &&
        prev.jour === String(filtres.jour)
      ) {
        return prev; // Aucun changement nécessaire, on retourne l'état actuel tel quel
      }
      return filtresInPatch(prev);
    });
  }, [filtres]);

  // Modif d'un champ dans le mouvement patch en préparation
  const updateField = useCallback(
    <K extends keyof NonNullable<Mouvement>>(
      field: K,
      value?: NonNullable<Mouvement>[K] | null
    ) => {
      setMvtPatch((prev) => {
        const isQteMouvement = field === "qte_mouvement";

        // Calcul des modifications de l'article si le champ correspond

        const updatedArticle = isQteMouvement && prev.article
          ? {
            ...prev.article,
            qte_stock: mouvement.article?.qte_stock??0
              + Number(value)
              - mouvement.qte_mouvement,
          } as Article
          : prev.article;

        return {
          ...prev,
          [field]: value,
          article: prev.article ? {
            ...updatedArticle,
          } : undefined,
        } as Mouvement;
      });
    },
    [urlPatch]
  );

  // Importe le changement de filtre dans le mvtPatch
  function filtresInPatch(patch: Mouvement): Mouvement {
    const { fournisseur, ...leReste } = patch

    // Ecrasement de l'ancien fournisseur du mouvement par le retour du filtre
    const fourn = filtres?.pageOrigine === "entrees"
      ? ((filtres?.fournisseur && filtres.fournisseur.id != 0)?
        filtres.fournisseur // priorité au filtre si existe
        : mouvement.fournisseur)
      : mouvement.fournisseur;

    return {
      ...leReste,
      jour: dateToISO(filtres.jour),
      origine: filtres.origine,
      sens: (filtres.pageOrigine == "sorties")? -1 : 1,
      fournisseur: fourn
    }
  }

 /* function resetPatch() {
    setMvtPatch(mouvement);
    setFormKey((prevKey) => prevKey + 1);
  }
*/

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    console.log(" HandleSubmit launch", mvtPatch.ordi);
    try {
      let updatedPatch = { ...mvtPatch };
      flags.forEach((modif) => {
        const [key, value] = modif;
        // Met à jour l'objet local pour la requête API sans attente
        updatedPatch[key] = value as never;
        updateField(key, value); // Notifie les autres composants via le useCallback
      });

      const movementId = mvtPatch.id;

      const submitUrl = isCreationMode
        ? apiUrl.STMOUVEMENT_URL
        : `${apiUrl.STMOUVEMENT_URL}/${movementId}/`;

      const method = isCreationMode ? "POST" : "PATCH";

      console.log(" Envoi de la requête patch:", updatedPatch);
      const payload = {
        ...mouvement,
        article: mouvement.article?.id ?? mouvement.article,
        fournisseur: mouvement.fournisseur?.id ?? mouvement.fournisseur ?? null,
      };
      const response = await fetch(submitUrl, {
        method: method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        setError(`Échec api mouvement: ${isCreationMode ? "création" : "modification"} non enregistrée.`);
        return;
      }
    } catch (error) {
      console.error("Erreur lors de la sauvegarde :", error);
      setError(
        [
          "Échec d'enregistrement du mouvement.",
          error instanceof Error ? error.message : String(error),
        ]
          .filter(Boolean)
          .join(" - ")
      );
    }
  }

  // Affichage du formulaire
  return (
    <div>
    <section className={s.wrapper}>
      <div className="container">
        <h2>Saisie d'un mouvement</h2>
        <p>Les données appelées après validation seront
          filtrées selon les choix affichés</p>
      </div>

      <OneMvtForm fields={fields}
                  updateField={updateField}
                  onSubmit={handleSubmit}
                  idForm="oneMvtForm"
      />
      <OneMvtBoutons form="oneMvtForm" />

    </section>
    </div>
  );
}
