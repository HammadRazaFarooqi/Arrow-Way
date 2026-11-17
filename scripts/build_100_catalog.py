import json
import math
import re
import sys
sys.path.append('scripts')
from drawer import Drawer, signature, N
import shapes_lib as SL

# Load base 8
with open("src/specials/catalog-data.json", "r", encoding="utf-8") as f:
    base_data = json.load(f)

# Reorder base 8 so no adjacent categories exist in 1..8
# Original 8: Trophy (Everyday), Anchor (Everyday), Dog (Animals), Butterfly (Insects), Fish (Animals), Rocket (Everyday), Apple (Fruits), Oak Tree (Trees)
trophy = next(e for e in base_data if e["name"] == "Trophy")
anchor = next(e for e in base_data if e["name"] == "Anchor")
dog = next(e for e in base_data if e["name"] == "Dog")
butterfly = next(e for e in base_data if e["name"] == "Butterfly")
fish = next(e for e in base_data if e["name"] == "Fish")
rocket = next(e for e in base_data if e["name"] == "Rocket")
apple = next(e for e in base_data if e["name"] == "Apple")
oak = next(e for e in base_data if e["name"] == "Oak Tree")

base_8 = [trophy, dog, anchor, butterfly, rocket, fish, apple, oak]
for i, e in enumerate(base_8):
    e["number"] = i + 1

used_signatures = set()
sig_to_name = {}
used_ids = set()

catalog = []
for e in base_8:
    sig = signature(e["mask"])
    used_signatures.add(sig)
    sig_to_name[sig] = e["name"]
    used_ids.add(e["id"])
    catalog.append(e)

def slug(name: str) -> str:
    s = re.sub(r'[^a-zA-Z0-9]+', '-', name.strip().lower()).strip('-')
    return f"special-{s}"

def add_item(name: str, category: str, draw_fn):
    base_id = slug(name)
    if base_id in used_ids:
        idx = 2
        while f"{base_id}-{idx}" in used_ids:
            idx += 1
        base_id = f"{base_id}-{idx}"

    last_reason = "unknown"
    for jitter in range(100):
        d = Drawer()
        draw_fn(d, jitter)
        entry = d.to_entry(base_id, len(catalog) + 1, name, category)
        cell_count = sum(row.count('#') for row in entry["mask"])
        sig = signature(entry["mask"])
        if cell_count < 130 or cell_count > 490:
            last_reason = f"cell_count {cell_count} out of bounds"
        elif sig in used_signatures:
            last_reason = f"signature collision with {sig_to_name.get(sig, 'unknown')}"
        else:
            used_signatures.add(sig)
            sig_to_name[sig] = name
            used_ids.add(base_id)
            catalog.append(entry)
            return
    raise RuntimeError(f"Could not generate unique shape for {name}: {last_reason}")

# Dedicated definitions for items 9 to 100
items = [
    # 9-18
    ("Spider", "Insects", SL.draw_spider),
    ("Giraffe", "Animals", SL.draw_giraffe),
    ("Key", "Everyday objects", SL.draw_key),
    ("Cat", "Animals", SL.draw_cat),
    ("Ice Cream Cone", "Food and treats", SL.draw_ice_cream),
    ("Banana", "Fruits", SL.draw_banana),
    ("Dragonfly", "Insects", SL.draw_dragonfly),
    ("Carrot", "Vegetables", SL.draw_carrot),
    ("Pine Tree", "Trees and plants", SL.draw_pine),
    ("Car", "Transport", SL.draw_car),
    
    # 19-28
    ("Mug", "Everyday objects", SL.draw_mug),
    ("Elephant", "Animals", SL.draw_elephant),
    ("Pizza Slice", "Food and treats", SL.draw_pizza),
    ("Cherry", "Fruits", SL.draw_cherry),
    ("Ladybug", "Insects", SL.draw_ladybug),
    ("Mushroom", "Vegetables", SL.draw_mushroom),
    ("Palm Tree", "Trees and plants", SL.draw_palm),
    ("Airplane", "Transport", SL.draw_plane),
    ("Teapot", "Everyday objects", SL.draw_teapot),
    ("Lion", "Animals", SL.draw_lion),
    
    # 29-38
    ("Burger", "Food and treats", SL.draw_burger),
    ("Grapes", "Fruits", SL.draw_grapes),
    ("Bee", "Insects", SL.draw_bee),
    ("Pumpkin", "Vegetables", SL.draw_pumpkin),
    ("Cactus", "Trees and plants", SL.draw_cactus),
    ("Sailboat", "Transport", SL.draw_boat),
    ("Clock", "Everyday objects", SL.draw_clock),
    ("Horse", "Animals", SL.draw_horse),
    ("Donut", "Food and treats", SL.draw_donut),
    ("Strawberry", "Fruits", SL.draw_strawberry),
    
    # 39-48
    ("Ant", "Insects", SL.draw_ant),
    ("Bell Pepper", "Vegetables", SL.draw_bell_pepper),
    ("Sunflower", "Trees and plants", SL.draw_sunflower),
    ("Helicopter", "Transport", SL.draw_helicopter),
    ("Scissors", "Everyday objects", SL.draw_scissors),
    ("Rabbit", "Animals", SL.draw_rabbit),
    ("Cupcake", "Food and treats", SL.draw_cupcake),
    ("Pineapple", "Fruits", SL.draw_pineapple),
    ("Scorpion", "Insects", SL.draw_scorpion),
    ("Corn", "Vegetables", SL.draw_corn),
    
    # 49-58
    ("Tulip", "Trees and plants", SL.draw_tulip),
    ("Train Engine", "Transport", SL.draw_train),
    ("Umbrella", "Everyday objects", SL.draw_umbrella),
    ("Bear", "Animals", SL.draw_bear),
    ("Popsicle", "Food and treats", SL.draw_popsicle),
    ("Watermelon", "Fruits", SL.draw_watermelon),
    ("Beetle", "Insects", SL.draw_beetle),
    ("Eggplant", "Vegetables", SL.draw_eggplant),
    ("Rose", "Trees and plants", SL.draw_rose),
    ("Crown", "Everyday objects", SL.draw_crown),
    
    # 59-68
    ("Turtle", "Animals", SL.draw_turtle),
    ("Cookie", "Food and treats", SL.draw_cookie),
    ("Pear", "Fruits", SL.draw_pear),
    ("Grasshopper", "Insects", SL.draw_grasshopper),
    ("Broccoli", "Vegetables", SL.draw_broccoli),
    ("Daisy", "Trees and plants", SL.draw_daisy),
    ("Guitar", "Everyday objects", SL.draw_guitar),
    ("Frog", "Animals", SL.draw_frog),
    ("Hot Dog", "Food and treats", SL.draw_hot_dog),
    ("Lemon", "Fruits", SL.draw_lemon),
    
    # 69-78
    ("Mantis", "Insects", SL.draw_mantis),
    ("Onion", "Vegetables", SL.draw_onion),
    ("Lotus", "Trees and plants", SL.draw_lotus),
    ("Camera", "Everyday objects", SL.draw_camera),
    ("Owl", "Animals", SL.draw_owl),
    ("Taco", "Food and treats", SL.draw_taco),
    ("Avocado", "Fruits", SL.draw_avocado),
    ("Tomato", "Vegetables", SL.draw_tomato),
    ("Clover", "Trees and plants", SL.draw_clover),
    ("Sword", "Everyday objects", SL.draw_sword),
    
    # 79-88
    ("Penguin", "Animals", SL.draw_penguin),
    ("Peach", "Fruits", SL.draw_peach),
    ("Chili Pepper", "Vegetables", SL.draw_chili),
    ("Bamboo", "Trees and plants", SL.draw_bamboo),
    ("Shield", "Everyday objects", SL.draw_shield),
    ("Dolphin", "Animals", SL.draw_dolphin),
    ("Orange", "Fruits", SL.draw_orange),
    ("Crab", "Animals", SL.draw_crab),
    ("Bell", "Everyday objects", SL.draw_bell),
    ("Octopus", "Animals", SL.draw_octopus),
    
    # 89-100
    ("Whale", "Animals", SL.draw_whale),
    ("Padlock", "Everyday objects", lambda d, j: (
        d.fill_rect("body", 13, 26, 7, 23),
        d.fill_ring("shackle", 8, 15, 6.5, 6.5, 3.5, 3.5),
        d.fill_circle("keyhole", 19, 15, 2.0) if hasattr(d, "fill_circle") else d.fill_disk("keyhole", 19, 15, 2.0, 2.0)
    )),
    ("Hourglass", "Everyday objects", lambda d, j: (
        d.fill_trapezoid("top", 5, 15, 5, 25, 13, 17),
        d.fill_trapezoid("bot", 15, 25, 13, 17, 5, 25),
        d.fill_rect("plate", 3, 5, 4, 26),
        d.fill_rect("plate", 25, 27, 4, 26)
    )),
    ("Candle", "Everyday objects", lambda d, j: (
        d.fill_rect("candle", 10, 25, 11, 19),
        d.fill_disk("flame", 5, 15, 3.5, 4.5),
        d.fill_rect("base", 24, 27, 7, 23)
    )),
    ("Hammer", "Everyday objects", lambda d, j: (
        d.fill_rect("handle", 7, 27, 13, 17),
        d.fill_rect("head", 4, 10, 5, 25)
    )),
    ("Flashlight", "Everyday objects", lambda d, j: (
        d.fill_rect("body", 12, 27, 11, 19),
        d.fill_trapezoid("head", 5, 12, 7, 23, 11, 19)
    )),
    ("Book", "Everyday objects", lambda d, j: (
        d.fill_rect("cover", 6, 26, 6, 24),
        d.fill_rect("spine", 6, 26, 6, 9)
    )),
    ("Duck", "Animals", lambda d, j: (
        d.fill_disk("body", 17, 14, 7.5, 5.5),
        d.fill_disk("head", 11, 20, 4.5, 4.0),
        d.fill_rect("bill", 11, 13, 23, 28),
        d.fill_triangle("tail", 15, 5, 13, 3, 19, 8)
    )),
    ("Fox", "Animals", lambda d, j: (
        d.fill_rect("body", 14, 21, 6, 20),
        d.fill_disk("head", 11, 22, 5.0, 4.5),
        d.fill_triangle("ear", 7, 20, 3, 21, 7, 23),
        d.fill_rect("legs", 21, 27, 6, 8),
        d.fill_rect("legs", 21, 27, 18, 20),
        d.fill_trapezoid("tail", 11, 22, 1, 6, 4, 8)
    )),
    ("Koala", "Animals", lambda d, j: (
        d.fill_disk("body", 17, 15, 8.5, 7.5),
        d.fill_disk("head", 10, 15, 6.0, 5.0),
        d.fill_disk("ear_l", 6, 9, 3.5, 3.5),
        d.fill_disk("ear_r", 6, 21, 3.5, 3.5),
        d.fill_rect("legs", 21, 27, 8, 12),
        d.fill_rect("legs", 21, 27, 18, 22)
    )),
    ("Seal", "Animals", lambda d, j: (
        d.fill_disk("body", 16, 14, 10.5, 6.0),
        d.fill_disk("head", 11, 22, 5.0, 4.5),
        d.fill_trapezoid("flippers", 17, 23, 12, 16, 8, 18),
        d.fill_trapezoid("tail", 13, 20, 3, 6, 6, 9)
    )),
    ("Kangaroo", "Animals", lambda d, j: (
        d.fill_disk("body", 16, 14, 6.5, 7.5),
        d.fill_disk("head", 8, 18, 4.0, 3.5),
        d.fill_rect("ears", 3, 8, 17, 19),
        d.fill_disk("feet", 23, 16, 7.0, 3.5),
        d.fill_trapezoid("tail", 18, 27, 9, 13, 2, 6)
    ))
]

from collections import Counter

pool = list(items)
ordered_items = []
last_cat = catalog[-1]["category"]

while pool:
    counts = Counter(cat for name, cat, fn in pool)
    sorted_pool = sorted(pool, key=lambda x: counts[x[1]], reverse=True)
    chosen = None
    for it in sorted_pool:
        if it[1] != last_cat:
            chosen = it
            break
    if not chosen:
        chosen = sorted_pool[0]
    pool.remove(chosen)
    ordered_items.append(chosen)
    last_cat = chosen[1]

for name, cat, fn in ordered_items:
    add_item(name, cat, fn)

print(f"Generated {len(catalog)} items!")
print(f"Unique signatures: {len(used_signatures)}")
print(f"Unique IDs: {len(used_ids)}")

counts = {}
for e in catalog:
    counts[e["category"]] = counts.get(e["category"], 0) + 1

print("\nCategory breakdown:")
for cat, cnt in sorted(counts.items()):
    print(f"  {cat}: {cnt}")

with open("src/specials/catalog-data.json", "w", encoding="utf-8") as f:
    json.dump(catalog, f)

print("Saved 100 items to src/specials/catalog-data.json")
