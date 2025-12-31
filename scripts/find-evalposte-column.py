import csv

# Lire le fichier CSV
with open('user_read_only_context/text_attachments/EVA-JOUEUR-RCT-LIGHT-1-(réponses)---SourceLooker-6xwHj.csv', 'r', encoding='utf-8') as f:
    reader = csv.reader(f)
    headers = next(reader)
    
    # Chercher les colonnes contenant "Evaluation" et "Globale"
    print(f"Total columns: {len(headers)}\n")
    
    for i, header in enumerate(headers):
        if 'evaluation' in header.lower() and 'globale' in header.lower():
            print(f"Column {i}: {header}")
    
    print("\n--- Columns around 'Observations générales' ---")
    for i, header in enumerate(headers):
        if 'observations générales' in header.lower() or 'observations generales' in header.lower():
            print(f"\nFound 'Observations générales' at index {i}")
            # Afficher les 5 colonnes suivantes
            for j in range(i, min(i+10, len(headers))):
                print(f"Column {j}: {headers[j]}")
