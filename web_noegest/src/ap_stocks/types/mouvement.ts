// types/mouvement.ts

import { ART0, type Article } from './article';

// Champs communs aux mouvements
export type Mouvement = {
    id: number;
    jour: string;
    sens: number;
    origine: string;
    article_id: number;
    nb_colis?: number;
    par_colis?: number;
    qte_mouvement: number;
    prix_unit: number;
    service: number;
    rations?: number;
    analytique?: number;
    fournisseur?: number;
    ordi: string;
    article?: Article;
    saisie: string;
    transfert?: Date;
};

// Initialisation mouvement créé
export const MVT0 : Mouvement = {
    id: 0,
    jour: "",
    sens: -1,
    origine: "",
    article: ART0,
    qte_mouvement: 1,
    prix_unit: 1,
    service: 0,
    analytique: 0,
    ordi: "",
    saisie:"",
    article_id: 0,
}

// retour d'api mouvements
export type MvtsRetour = {
    count: number;
    results: Mouvement[];
}
