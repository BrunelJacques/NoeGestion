//src/ap_stocks/constants/lstMvtFields.ts
import type { MvtFormField } from "../types/mvtFormFields";
import type { PageOrigine } from "./origines";


// Liste des champs possibles selon la pageOrigine.

export const lstMvtFields: Record<PageOrigine, MvtFormField[]> = {
  "sorties": [
    { label: "Qte Stock", type: "number", fieldName: "article", subFieldName: "qte_stock",
      width: 45, justify: 'right', nbDecimals: 0, disabled:true },

    { label: "Service", type: "number", fieldName: "service",
      width:35, justify: 'right', noLstDisplay:true, required:true },

    { label: "Article", type: "article", fieldName: "article", subFieldName: "nom",
      width:165, justify: 'left', noLstDisplay:true, required:true},

    { label: "Nom Court", type: "text", fieldName: "article", subFieldName: "nom_court",
      width:145, justify: 'right', disabled:true},

    { label: "Qte", type: "number", fieldName: "qte_mouvement",
      width: 55, justify: 'right', nbDecimals: 2, required:true },

    { label: "PxUn", type: "number", fieldName: "prix_unit",
      width: 55, justify: 'right', nbDecimals: 3, required:true },
    { label: "Rat ions", type: "number", fieldName: "rations",
      width: 55, justify: 'right', nbDecimals: 0, required:true },

    { label: "Coût Un", type: "number", calcul: "coutUn",
      width: 55, justify: 'right', nbDecimals: 2, disabled:true },

    { label: "Coût Tot", type: "number", calcul: "coutTotal",

      width: 55, justify: 'right', nbDecimals: 0, disabled:true },

    { label: "Px Stock", type: "number", fieldName: "article", subFieldName: "prix_moyen",
      width: 55, justify: 'right', nbDecimals: 2, disabled:true },
  ],

  "entrees": [
    { label: "Qte Stock", type: "number", fieldName: "article", subFieldName: "qte_stock",
      width: 45, justify: 'right', nbDecimals: 0, disabled:true },

    { label: "Article", type: "article", fieldName: "article", subFieldName: "nom",
      width:165, justify: 'left', noLstDisplay:true,required:true},

    { label: "Nom Court", type: "text", fieldName: "article", subFieldName: "nom_court",
      width:145, justify: 'right', disabled:true},

    { label: "Fournisseur", type: "fournisseur", fieldName: "fournisseur",
      width:105, justify: 'left', required:true },

    { label: "Nb Colis", type: "number", fieldName: "nb_colis",
      width: 55, justify: 'right', nbDecimals: 0 },

    { label: "Par Colis", type: "number", calcul: "qteMouvement", fieldName: "par_colis",
      width: 55, justify: 'right', nbDecimals: 0, required:true, default:1  },

    { label: "Qte Fact", type: "number", fieldName: "qte_mouvement",
      width: 55, justify: 'right', nbDecimals: 2, disabled:true},

    { label: "PxUn", type: "number", fieldName: "prix_unit",
      width: 55, justify: 'right', nbDecimals: 3, required:true },

    { label: "Rations", type: "number", fieldName: "rations",
      width: 55, justify: 'right', nbDecimals: 0, noLstDisplay:true},

    { label: "Coût Un", type: "number", calcul: "coutUn",
      width: 55, justify: 'right', nbDecimals: 2, noLstDisplay:true, disabled:true},

    { label: "Coût Tot", type: "number", calcul: "coutTotal",
      width: 55, justify: 'right', nbDecimals: 2, disabled:true },

    { label: "Px Stock", type: "number", fieldName: "article", subFieldName: "prix_moyen",
      width: 55, justify: 'right', nbDecimals: 2, disabled:true, required:true },
    ],

  "article": [
    { label: "Date", type: "date", fieldName: "jour", width: 55 },
    { label: "Origine", type: "text", fieldName: "origine", width: 55 },

    { label: "Fournisseur", type: "fournisseur", fieldName: "fournisseur", width:105,
      justify: 'left' },

    { label: "Qte", type: "number", fieldName: "qte_mouvement", width: 55,
      justify: 'right', nbDecimals: 2 },

    { label: "PxUn", type: "number", fieldName: "prix_unit", width: 55,
      justify: 'right', nbDecimals: 3 },

    { label: "Rations", type: "number", fieldName: "rations", width: 55,
      justify: 'right', nbDecimals: 0 },

    { label: "CoûtUn", type: "number", calcul: "null", width: 55,
      justify: 'right', nbDecimals: 2 },

    { label: "CoûtTot", type: "number", calcul: "null", width: 55,
      justify: 'right', nbDecimals: 2 },

    { label: "QteStock", type: "number", calcul: "null", width: 55,
      justify: 'right', nbDecimals: 0 },

    { label: "PxStock", type: "number", calcul: "null", width: 55,
      justify: 'right', nbDecimals: 2 },

  ],
}