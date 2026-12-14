// src/ap_stocks/components/StMenu/OneMvtForm.tsx
import * as s from "../pages/OneMvt/index.css.ts";
import { Form } from "react-router-dom";
import { useEffect, useMemo, useState, type SyntheticEvent } from "react";
import { useMvtPatch } from "../hooks/contextMouvement/useMouvement.tsx";
import type { MvtFormField } from "../types/mvtFormFields.ts";
import type { Mouvement } from "../types/mouvement.ts";
import { Xinput } from "../../ui/Xinput";
import { SpanCell } from "../../ui/SpanCell";
import { getCellValue } from "../../utils/getCellValue.tsx";
import FieldArticle, { changementArticle } from "./FieldArticle.tsx";
import FieldFournisseur from "./FieldFournisseur.tsx";
import FieldService from "./FieldService.tsx";
import { standardize, fmtLabel } from "../../utils/string.ts";
import { calculsMvt } from "../utils/calculs.tsx";
import { trueNumber } from "../../utils/number.ts";

// Affichage du formulaire pour la gestion d'un enregistrement mouvement

interface Props {
  fields: MvtFormField[];
  updateField: <K extends keyof Mouvement>(
    field: K,
    value?: Mouvement[K] | null
  ) => void;
  onSubmit: (e: SyntheticEvent<HTMLFormElement>) => Promise<void>;
  idForm: string;
}

export function OneMvtForm({fields,updateField,...props}:Props) {
  const [saisieQte, setSaisieQte] = useState("");
  const { mvtPatch, setMvtPatch, formKey } = useMvtPatch();

  const sens = mvtPatch.sens ?? 1;

  // 1. Recalcul automatique de qte_mouvement si nb_colis et fn_colis sont renseignés
  useEffect(() => {
    const nbColis = Number(mvtPatch.nb_colis ?? 0);
    const parColis = Number(mvtPatch.par_colis ?? 0);

    if (nbColis > 0 && parColis > 0) {
      const qteCalculee = nbColis * parColis * sens;
      if (mvtPatch.qte_mouvement !== qteCalculee) {
        updateField("qte_mouvement", qteCalculee);
      }
    }
  }, [mvtPatch.nb_colis, mvtPatch.par_colis, sens, mvtPatch.qte_mouvement, updateField]);

  // 2. Synchronisation de l'affichage signé pour la quantité
  useEffect(() => {
    const raw = String(mvtPatch.qte_mouvement ?? "");
    setSaisieQte(raw === "" ? "" : String(trueNumber(raw) * sens));
  }, [mvtPatch.qte_mouvement, sens]);

  const handleQteChange = (rawVal: string) => {
    setSaisieQte(rawVal);
    const qte = trueNumber(rawVal);
    if (qte !== 0) {
      updateField("qte_mouvement", qte * sens);
    }
  };

  // 3. Préparation des champs
  const champs = useMemo(() => {
    return fields.map((fld) => {
      const stdLabel = standardize(fld.label);
      const rawCellVal = getCellValue(mvtPatch, fld, calculsMvt);

      return {
        ...fld,
        stdLabel,
        label: fmtLabel(fld.label),
        value: rawCellVal,
      };
    });
  }, [fields, mvtPatch]);

  const renderChamp = (fld: (typeof champs)[number]) => {
    // Champs métier dédiés
    if (fld.type === "article") {
      return (
        <FieldArticle
          nomArt={mvtPatch.article?.nom}
          updateField={async (artItem) => {
            if (typeof artItem?.id === "number") {
              const patch = await changementArticle(artItem);
              setMvtPatch(patch);
            }
          }}
          required={fld.required}
        />
      );
    }

    if (fld.type === "fournisseur") {
      return (
        <FieldFournisseur
          id={Number(mvtPatch.fournisseur?.id?? 0)}
          updateField={(fourn) =>
            updateField("fournisseur", fourn ? fourn : null)
          }
          required={fld.required}
        />
      );
    }

    if (fld.type === "service") {
      return (
        <FieldService
          id={mvtPatch.service}
          updateField={(serv) => updateField("service", serv)}
        />
      );
    }

    if (fld.fieldName === "qte_mouvement" || fld.label === "Qte") {
      return (
        <Xinput
          value={saisieQte}
          label={fld.label}
          required={fld.required}
          disabled={fld.disabled}
          onChange={(evt) => handleQteChange(evt.target.value)}
        />
      );
    }

    // Champ imbriqué ou champ désactivé
    if (fld.subFieldName || fld.disabled) {
      const inputType =
        fld.type === "number" ? "number" : fld.type === "date" ? "date" : "text";
      const displayVal = fld.subFieldName
        // avec subFieldName
        ? mvtPatch[`${fld.fieldName}.${fld.subFieldName}` as keyof Mouvement]
          ?? fld.value
        // sans subFieldName mais disabled
        : fld.fieldName
          ? mvtPatch[fld.fieldName] ?? fld.value
          : fld.value;

      return (
        <Xinput
          type={inputType}
          value={String(displayVal ?? "")}
          label={fld.label}
          disabled={fld.disabled}
          required={fld.required}
        />
      );
    }

    // Champ standard modifiable
    if (fld.fieldName) {
      const currentVal = mvtPatch[fld.fieldName];
      const inputType =
        fld.type === "number" ? "number" : fld.type === "date" ? "date" : "text";

      return (
        <Xinput
          type={inputType}
          value={String(currentVal ?? "")}
          label={fld.label}
          showReset={true}
          required={fld.required}
          onChange={(evt: React.ChangeEvent<HTMLInputElement>) => {
            const rawVal = evt.target.value;
            const nextValue =
              fld.type === "number"
                ? rawVal === ""
                  ? ""
                  : Number(rawVal)
                : rawVal;
            updateField(fld.fieldName!, nextValue as Mouvement[keyof Mouvement]);
          }}
        />
      );
    }

    // Cellule d'affichage simple (SpanCell)
    return (
      <SpanCell
        value={fld.value??0}
        justify={fld.justify}
        nbDecimals={fld.nbDecimals??0}
        width={fld.width}
      />
    );
  };

  return (
    <div className={s.wrapForm}>
      <Form id={props.idForm} key={formKey} onSubmit={props.onSubmit}>
        <div className={s.formStyle}>
          { champs.map((fld) => (
            <div key={`fld-${mvtPatch.id}-${fld.stdLabel}`}>
              {renderChamp(fld)}
            </div>
          ))}
        </div>
      </Form>
    </div>
  );
}