//src/ap_stocks/types/mvtFormFields.tsx
import type { Article } from "./article";
import type { Mouvement } from "./mouvement";
import type { Item } from "../../types/item.ts";


export type MvtFieldType = "number"|"date"|"text"|"article"|"fournisseur"|"service";

export type MvtFormField = {
  label: string;
  type: MvtFieldType;
  calcul?: string; // nom de la fonction calcul
  fieldName?: keyof Mouvement; // le champ de mouvement BD ciblé
  subFieldName?: keyof Article | keyof Item; // champ accédé par clé externe
  width?: number; // pour ajuster la largeur de la colonne
  justify?: 'left' | 'center' | 'right'; // alignement du contenu
  nbDecimals?: number; // pour les champs numériques, nombre de décimales à afficher
  noLstDisplay?: boolean; // colonne visible dans une liste
  required?: boolean;
  disabled?: boolean;
  default?: number | string | Date; // valeur par défaut si non liée à un champ de mouvement
  compute?: (mvt: Mouvement) => number | string | null; // Calcul déclenché par saisie
  deps?: (keyof Mouvement)[]; // Optionnel : champs qui déclenchent le recalcul
}
