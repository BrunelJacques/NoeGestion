//src/ap_stocks/components/FieldFournisseur.tsx

import type { Fournisseurs } from "../types/mvtFiltres";
import type { Item } from "../../types/item.ts";
import { ITEM0 } from "../../types/item.ts";
import apiUrl from "../../constants/api.Constants";
import { Xautocomplete } from "../../ui/Xautocomplete";

interface Props {
  id: number | null | undefined;
  updateField: (item: Item | null) => void;
  required?: boolean ;
}

// Paramétrage de l'autocomplete pour les fournisseurs
export default function FieldFournisseur({ id, updateField, ...props }: Props) {
  const url = apiUrl.STFOURNISSEUR_URL

  const fetchFournisseurs = async (search?: string) : Promise<Item[]> => {
    const query = search ?? ""; // search si null ou undefined, sinon ""
    const response = await fetch(`${url}?nom=${query}`);
    const fournisseurs: Fournisseurs = await response.json();
    if (!fournisseurs.results) {
      return [ITEM0,]
    }
    return [...fournisseurs.results,];
  };

  const handleChange = (item: Item) => {
    updateField(item);
  }

  const id_value = (id && id != 0)? id : ""

  return (
    <>
      <Xautocomplete
        label="Fournisseur"
        name="fournisseur"
        value={ id_value}
        fetchItems={fetchFournisseurs}
        onSelect={handleChange}
        required={props.required}
      />
    </>
  );
}

