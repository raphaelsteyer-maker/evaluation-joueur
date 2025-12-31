import csv
from datetime import datetime

# Read the CSV file
csv_file = '../user_read_only_context/text_attachments/pasted-text-dPQ2i.txt'

def parse_rating(value):
    """Convert rating value to number or None"""
    if not value or value.strip() == '':
        return None
    try:
        return float(value)
    except:
        return None

def parse_position(value):
    """Parse position field"""
    if not value or value.strip() == '':
        return None
    return value.strip()

# Read and parse CSV
evaluations = []
with open(csv_file, 'r', encoding='utf-8') as f:
    reader = csv.DictReader(f, delimiter='\t')
    
    for row in reader:
        # Determine player name based on category
        category = row.get('Quelle est la catégorie?', '')
        player_name = ''
        
        if category == 'Gaudermen':
            player_name = row.get('NOM Gaudermen', '')
        elif category == 'Alamercery':
            player_name = row.get('NOM Alamercery', '')
        elif category == 'Crabos':
            player_name = row.get('NOM Crabos', '')
        elif category == 'Cadettes':
            player_name = row.get('NOM Cadettes', '')
        
        # Skip empty rows
        if not player_name or player_name.strip() == '':
            continue
        
        # Parse ratings
        eval_jeu = parse_rating(row.get('Evaluation Globale Intelligence de jeu', ''))
        eval_manipulation = parse_rating(row.get('Evaluation Globale manipulation', ''))
        eval_duel = parse_rating(row.get('Evaluation Duel Offensif', ''))
        eval_defense = parse_rating(row.get('Evaluation Globale Défense', ''))
        
        # Parse global rating - try to find it in the "Notez de une étoile à 5 étoiles" column
        # This appears to be missing from the headers, so we'll calculate an average
        global_rating = None
        ratings = [r for r in [eval_jeu, eval_manipulation, eval_duel, eval_defense] if r is not None]
        if ratings:
            global_rating = sum(ratings) / len(ratings)
        
        evaluation = {
            'timestamp': row.get('Horodateur', ''),
            'evaluator': row.get("Nom de l'évaluateur", ''),
            'category': category,
            'playerName': player_name.strip(),
            'position': parse_position(row.get('Quel est le poste à XV?', '')),
            'evalJeu': eval_jeu,
            'evalManipulation': eval_manipulation,
            'evalDuel': eval_duel,
            'evalDefense': eval_defense,
            'globalRating': global_rating,
        }
        
        evaluations.append(evaluation)

# Generate TypeScript code
print(f"// Parsed {len(evaluations)} evaluations from CSV")
print("\nexport const csvEvaluations: PlayerEvaluation[] = [")

for i, ev in enumerate(evaluations):
    comma = "," if i < len(evaluations) - 1 else ""
    
    player_name = ev['playerName'].replace("'", "\\'")
    evaluator = ev['evaluator'].replace("'", "\\'")
    
    print(f"  {{")
    print(f"    id: '{i+1}',")
    print(f"    timestamp: '{ev['timestamp']}',")
    print(f"    evaluator: '{evaluator}',")
    print(f"    category: '{ev['category']}',")
    print(f"    playerName: '{player_name}',")
    print(f"    position: {f\"'{ev['position']}'\" if ev['position'] else 'undefined'},")
    print(f"    evalJeu: {ev['evalJeu'] if ev['evalJeu'] is not None else 'undefined'},")
    print(f"    evalManipulation: {ev['evalManipulation'] if ev['evalManipulation'] is not None else 'undefined'},")
    print(f"    evalDuel: {ev['evalDuel'] if ev['evalDuel'] is not None else 'undefined'},")
    print(f"    evalDefense: {ev['evalDefense'] if ev['evalDefense'] is not None else 'undefined'},")
    print(f"    globalRating: {round(ev['globalRating'], 1) if ev['globalRating'] is not None else 'undefined'},")
    print(f"  }}{comma}")

print("];")

print(f"\n\n// Total evaluations: {len(evaluations)}")
print(f"// Categories: {set(e['category'] for e in evaluations)}")
