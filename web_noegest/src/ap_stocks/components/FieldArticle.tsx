import { Xautocomplete } from "../../ui/Xautocomplete";
import apiUrl from "../../constants/api.Constants";
import { ART0, type Article, type Articles } from "../types/article";
import type { Item } from "../../types/item.ts";
import type { Mouvement } from "../types/mouvement.ts";
import type { MvtFiltres } from "../types/mvtFiltres.ts";
import { useFiltres } from "../hooks/contextFiltres/useFiltres.tsx";
import { useArticle, useMvtPatch } from "../hooks/contextMouvement/useMouvement.tsx";

const fetchArticlesByParam = async (baseUrl: string, value: string | number) => {
  const url = `${baseUrl}${encodeURIComponent(value)}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("Erreur lors de la récupération des articles");
  const articles: Articles = await response.json();
  return articles.results;
};

const fetcharticle_id = (id: number) =>
  fetchArticlesByParam(`${apiUrl.STARTICLE_URL}?id=`, id);

const fetchArticles = (search: string) =>
  fetchArticlesByParam(`${apiUrl.STARTICLE_NOM_URL}?nom=`, search);

const calculeArticle = (
  newArt: Article,
  mvtPatch: Mouvement,
  filtres: MvtFiltres
): Mouvement => {
  const qteMvt = mvtPatch.qte_mouvement * mvtPatch.sens;
  const { qte_stock, prix_moyen, ...resteArt } = newArt;
  const { fournisseur, ...leReste } = mvtPatch;
  const denom = qteMvt + qte_stock;
  const calcPxMoy =
    denom !== 0
      ? (prix_moyen * qte_stock + qteMvt * mvtPatch.prix_unit) / denom
      : prix_moyen;

  const pxMoy = filtres.pageOrigine === "entrees" ? calcPxMoy : prix_moyen;

  const updatedArt = {
    ...resteArt,
    qte_stock: newArt.qte_stock + qteMvt,
    prix_moyen: pxMoy,
  };

  return {
    ...leReste,
    article: newArt.id != 0 ? updatedArt : undefined,
    prix_unit: newArt.prix_moyen ?? mvtPatch.prix_unit,
    rations: newArt.rations ? mvtPatch.qte_mouvement * newArt.rations : 1,
    fournisseur: newArt.fournisseur ?? mvtPatch.fournisseur,
    saisie: new Date().toLocaleDateString("en-CA"),
    nb_colis:
      newArt.colis_par && newArt.colis_par > 0
        ? qteMvt / newArt.colis_par
        : 1,
  };
};

// Fonction pure/asynchrone sans appel de hooks
export async function changementArticle(
  artItem: Item,
  params: {
    filtres: MvtFiltres;
    mvtPatch: Mouvement;
    article: Article;
    setArticle: (art: Article) => void;
  }
): Promise<Mouvement> {
  const { filtres, mvtPatch, article, setArticle } = params;

  const newArticle =
    artItem.id == 0
      ? ART0
      : (await fetcharticle_id(Number(artItem.id)))[0];
  console.log("fetchArticle", newArticle);
  if (article.id !== newArticle.id) {
    setArticle(newArticle);
  }
  return calculeArticle(newArticle, mvtPatch, filtres);
}

// Composition de l'affichage de l'article
interface Props {
  nomArt: string | null | undefined;
  onArticleChange: (patch: Mouvement) => void;
  required?: boolean;
}

// paramétrage de la saisie d'article avec autocomplétion
export default function FieldArticle({
  nomArt,
  onArticleChange,
  required = true,
}: Props) {
  const { filtres } = useFiltres();
  const { mvtPatch } = useMvtPatch();
  const { article, setArticle } = useArticle();

  const handleChange = async (item: Item | null) => {
    if (!item || typeof item.id !== "number") return;
    if (!filtres) return;

    const nextPatch = await changementArticle(item, {
      filtres,
      mvtPatch,
      article,
      setArticle,
    });
    onArticleChange(nextPatch);
  };

  return (
    <Xautocomplete
      label="Article"
      name="article"
      value={nomArt ?? ""}
      required={required}
      fetchItems={fetchArticles}
      onSelect={handleChange}
    />
  );
}