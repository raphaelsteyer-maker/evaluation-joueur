import csv
from datetime import datetime

# Lire le fichier CSV
with open('user_read_only_context/text_attachments/pasted-text-dPQ2i.txt', 'r', encoding='utf-8') as file:
    content = file.read()
    
# Parser les données
lines = content.strip().split('\n')
headers = lines[0].split('\t')
rows = [line.split('\t') for line in lines[1:]]

print(f"Total des évaluations trouvées: {len(rows)}")
print(f"Nombre de colonnes: {len(headers)}")

# Créer le fichier TypeScript
output = []
output.append('import type { PlayerEvaluation } from "./types"\n\n')
output.append('export const csvData: PlayerEvaluation[] = [\n')

for idx, row in enumerate(rows):
    if len(row) < 10:  # Skip incomplete rows
        continue
    
    # Extract basic info
    timestamp = row[0] if len(row) > 0 else ""
    evaluator = row[1] if len(row) > 1 else ""
    category = row[2] if len(row) > 2 else ""
    
    # Get player name from columns 3-6 (Gaudermen, Alamercery, Crabos, Cadettes)
    playerName = ""
    for i in range(3, 7):
        if len(row) > i and row[i].strip():
            playerName = row[i].strip()
            break
    
    if not playerName:
        continue
    
    # Helper function to parse number or empty string
    def parse_num(val):
        val = val.strip()
        if val and val.isdigit():
            return val
        return "undefined"
    
    def parse_str(val):
        val = val.strip()
        if val:
            return f'"{val.replace('"', '\\"')}"'
        return "undefined"
    
    # Intelligence de jeu (columns 7-13)
    jeuVert = parse_num(row[7]) if len(row) > 7 else "undefined"
    jeuRouge = parse_num(row[8]) if len(row) > 8 else "undefined"
    lancementOff = parse_num(row[9]) if len(row) > 9 else "undefined"
    lancementDef = parse_num(row[10]) if len(row) > 10 else "undefined"
    rapportForce = parse_num(row[11]) if len(row) > 11 else "undefined"
    obsJeu = parse_str(row[12]) if len(row) > 12 else "undefined"
    evalJeu = parse_num(row[13]) if len(row) > 13 else "undefined"
    
    # Manipulation (columns 14-18)
    passeGauche = parse_num(row[14]) if len(row) > 14 else "undefined"
    passeDroite = parse_num(row[15]) if len(row) > 15 else "undefined"
    offload = parse_num(row[16]) if len(row) > 16 else "undefined"
    obsManipulation = parse_str(row[17]) if len(row) > 17 else "undefined"
    evalManipulation = parse_num(row[18]) if len(row) > 18 else "undefined"
    
    # Duel Offensif (columns 19-24)
    joueDuel = parse_num(row[19]) if len(row) > 19 else "undefined"
    gagneContacts = parse_num(row[20]) if len(row) > 20 else "undefined"
    joueDebout = parse_num(row[21]) if len(row) > 21 else "undefined"
    attitudeSol = parse_num(row[22]) if len(row) > 22 else "undefined"
    soutien = parse_num(row[23]) if len(row) > 23 else "undefined"
    obsDuel = parse_str(row[24]) if len(row) > 24 else "undefined"
    evalDuel = parse_num(row[25]) if len(row) > 25 else "undefined"
    
    # Défense (columns 26-31)
    identifieRole = parse_num(row[26]) if len(row) > 26 else "undefined"
    chop = parse_num(row[27]) if len(row) > 27 else "undefined"
    plaqueurBas = parse_num(row[28]) if len(row) > 28 else "undefined"
    contest = parse_num(row[29]) if len(row) > 29 else "undefined"
    chasse = parse_num(row[30]) if len(row) > 30 else "undefined"
    obsDefense = parse_str(row[31]) if len(row) > 31 else "undefined"
    evalDefense = parse_num(row[32]) if len(row) > 32 else "undefined"
    
    # Position (column 33)
    position = parse_str(row[33]) if len(row) > 33 else "undefined"
    
    # Build positionSpecifics object based on position
    positionSpecifics = "undefined"
    
    # Note: specialites column varies based on position, typically near the end
    specialites = "undefined"
    obsPoste = "undefined"
    
    # Look for specialites and observations near the end
    if len(row) > 200:
        if row[-4].strip():
            specialites = parse_str(row[-4])
        if row[-3].strip() and row[-3].strip().isdigit():
            pass  # This might be a rating
        if row[-1].strip():
            # Could be observations or other data
            pass
    
    output.append('  {\n')
    output.append(f'    id: "{idx + 1}",\n')
    output.append(f'    timestamp: {parse_str(timestamp)},\n')
    output.append(f'    evaluator: {parse_str(evaluator)},\n')
    output.append(f'    category: {parse_str(category)},\n')
    output.append(f'    playerName: {parse_str(playerName)},\n')
    output.append(f'    jeuVert: {jeuVert},\n')
    output.append(f'    jeuRouge: {jeuRouge},\n')
    output.append(f'    lancementOff: {lancementOff},\n')
    output.append(f'    lancementDef: {lancementDef},\n')
    output.append(f'    rapportForce: {rapportForce},\n')
    output.append(f'    obsJeu: {obsJeu},\n')
    output.append(f'    evalJeu: {evalJeu},\n')
    output.append(f'    passeGauche: {passeGauche},\n')
    output.append(f'    passeDroite: {passeDroite},\n')
    output.append(f'    offload: {offload},\n')
    output.append(f'    obsManipulation: {obsManipulation},\n')
    output.append(f'    evalManipulation: {evalManipulation},\n')
    output.append(f'    joueDuel: {joueDuel},\n')
    output.append(f'    gagneContacts: {gagneContacts},\n')
    output.append(f'    joueDebout: {joueDebout},\n')
    output.append(f'    attitudeSol: {attitudeSol},\n')
    output.append(f'    soutien: {soutien},\n')
    output.append(f'    obsDuel: {obsDuel},\n')
    output.append(f'    evalDuel: {evalDuel},\n')
    output.append(f'    identifieRole: {identifieRole},\n')
    output.append(f'    chop: {chop},\n')
    output.append(f'    plaqueurBas: {plaqueurBas},\n')
    output.append(f'    contest: {contest},\n')
    output.append(f'    chasse: {chasse},\n')
    output.append(f'    obsDefense: {obsDefense},\n')
    output.append(f'    evalDefense: {evalDefense},\n')
    output.append(f'    position: {position},\n')
    output.append(f'    positionSpecifics: {{}},\n')
    output.append(f'    specialites: {specialites},\n')
    output.append(f'    obsPoste: {obsPoste},\n')
    output.append('  },\n')

output.append(']\n')

# Write to file
with open('lib/csv-data-generated.ts', 'w', encoding='utf-8') as f:
    f.write(''.join(output))

print("✓ Fichier TypeScript généré: lib/csv-data-generated.ts")
print(f"✓ {len([r for r in rows if len(r) >= 10])} évaluations exportées")
