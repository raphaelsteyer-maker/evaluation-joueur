import csv
import sys

# Lire le CSV depuis stdin ou un fichier
csv_file = "user_read_only_context/text_attachments/EVA-JOUEUR-RCT-LIGHT-1-(réponses)---SourceLooker-6xwHj.csv"

with open(csv_file, 'r', encoding='utf-8') as f:
    reader = csv.reader(f)
    headers = next(reader)
    
    print(f"Total colonnes: {len(headers)}\n")
    
    # Trouver l'index de "Quel est le poste à XV"
    poste_idx = -1
    for i, h in enumerate(headers):
        if "Quel est le poste à XV" in h:
            poste_idx = i
            print(f"Colonne {i}: {h} (POSTE)")
            break
    
    # Trouver "Observations générales"
    obs_generales_idx = -1
    for i, h in enumerate(headers):
        if "Observations générales" in h or "Observations POSTE" in h:
            obs_generales_idx = i
            print(f"Colonne {i}: {h} (OBSERVATIONS POSTE)")
            break
    
    # Trouver "Evaluation Globale"
    eval_poste_idx = -1
    for i, h in enumerate(headers):
        if "Evaluation Globale" in h and "Poste" in h or "POSTE" in h:
            eval_poste_idx = i
            print(f"Colonne {i}: {h} (EVALUATION POSTE)\n")
            break
    
    # Afficher toutes les colonnes entre poste et observations générales (spécificités de poste)
    if poste_idx >= 0 and obs_generales_idx >= 0:
        print(f"\n=== Colonnes spécifiques au poste (entre {poste_idx} et {obs_generales_idx}) ===")
        for i in range(poste_idx + 1, obs_generales_idx):
            print(f"Colonne {i}: {headers[i]}")
    
    # Chercher les colonnes avec "12/13" dans le nom
    print("\n=== Colonnes mentionnant 12/13 ===")
    for i, h in enumerate(headers):
        if "12/13" in h or "12-13" in h or "Centres" in h:
            print(f"Colonne {i}: {h}")
    
    # Afficher quelques lignes d'exemple avec poste 12/13
    print("\n=== Exemples de lignes avec poste 12/13 ===")
    f.seek(0)
    reader = csv.reader(f)
    next(reader)  # Skip header
    
    count = 0
    for row in reader:
        if len(row) > poste_idx and "12/13" in row[poste_idx]:
            print(f"\nJoueur: {row[3] if len(row) > 3 else 'N/A'}")
            print(f"Poste: {row[poste_idx]}")
            
            # Afficher les valeurs des colonnes de spécificités
            if obs_generales_idx > 0:
                for i in range(poste_idx + 1, min(obs_generales_idx, len(row))):
                    val = row[i]
                    if val and val != "" and val != "#N/A":
                        print(f"  Col {i} ({headers[i][:50]}...): {val}")
            
            count += 1
            if count >= 3:
                break
