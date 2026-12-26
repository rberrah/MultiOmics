# Nutrimouse — transfer exercise / exercice de transfert

Source: mixOmics Nutrimouse, frozen teaching measurements at 817066c7, src/lib/multiomics/public-game-evidence/measurements.json. 40 paired mice, 120 gene features and 21 lipid features in original study; the existing teaching replay uses only two measured features.

## FR — Décision avant correction

Vous devez estimer la performance sur un nouveau régime alimentaire, absent de l'apprentissage. Quel découpage choisir avant tout prétraitement ?

A. Répartir les lignes de chaque bloc indépendamment.
B. Réserver un régime entier, garder les deux blocs appariés par souris et ajuster le prétraitement uniquement sur les autres régimes.
C. Réserver dix souris du découpage existant et considérer ce résultat comme une validation sur un régime inédit.

Correction obligatoire : B. Le plan équilibré comporte cinq régimes, deux génotypes et quatre souris par cellule. Un régime réservé contient 2 × 4 = 8 souris ; apprentissage : 40 − 8 = 32. A détruit l'appariement ; C ne garantit pas l'absence du régime en apprentissage. Refaire le choix avant de poursuivre. Aucun résultat prédictif de ce nouveau découpage n'a été calculé.

Rapport : premier choix, choix corrigé, 32/8, unité souris, régime réservé, prétraitement ajusté sur apprentissage ; validation interne par groupe, pas validation externe.

## EN — Decision before feedback

You need to estimate performance on a diet absent from training. Which split should be chosen before preprocessing?

A. Split rows independently in each block.
B. Hold out an entire diet, preserve mouse-level pairing, and fit preprocessing only on the remaining diets.
C. Reuse the existing ten-mouse split and treat it as validation on an unseen diet.

Required correction: B. The balanced design has five diets, two genotypes and four mice per cell. One held-out diet contains 2 × 4 = 8 mice; training: 40 − 8 = 32. A breaks pairing; C does not guarantee that the diet is absent from training. Revise before proceeding. No predictive result for this new split has been computed.

Report: first choice, corrected choice, 32/8, mouse as unit, held-out diet, training-only preprocessing; internal group validation, not external validation.

Source for factorial design: https://mixomics.org/case-studies/rcca-nutrimouse-case-study-2/ and mixOmics reference manual. The linked transfer exercise now implements two choices: the grouped split, then the preprocessing fit population (40/all, 32/training, 8/test). Only the 32 training mice may fit imputation, scaling and PCA. Incorrect choices display their respective fit population and consequence; both first decisions remain visible after correction, and changing the split invalidates the dependent decision. The table shows design counts, not measured diet labels or fitted predictive results. Browser qualification remains required.
