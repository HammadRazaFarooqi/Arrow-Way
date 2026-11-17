import math
from drawer import Drawer, N

# ==================== ANIMALS ====================
def draw_giraffe(d: Drawer, jitter=0):
    # Sloping body: shoulders at r 12..19, c 14..22; hips at r 16..21, c 6..14
    d.fill_trapezoid("body", 12, 20, 14, 22, 6, 14)
    # Clear underbelly arch
    for r in range(18, 22):
        for c in range(10, 16):
            d.erase(r, c)
    # Tall front legs (r 20..27, c 17..20)
    d.fill_rect("front_legs", 20, 27, 17, 20)
    # Hind legs (r 20..27, c 6..9)
    d.fill_rect("hind_legs", 20, 27, 6, 9)
    # Tall sloping neck extending up-forward!
    d.fill_trapezoid("neck", 4, 14, 19, 23, 16, 21)
    # Head facing right with snout
    d.fill_rect("head", 3, 7, 20, 26)
    d.fill_rect("muzzle", 5, 7, 25, 27)
    # Ossicones (horns) on top of head
    d.fill_rect("horns", 1, 3, 20, 22)
    # Large upright ears
    d.fill_rect("ears", 2, 5, 18, 20)
    # Tail with tuft
    d.fill_rect("tail", 16, 24, 5, 6)
    d.fill_rect("tuft", 23, 25, 4, 6)

def draw_cat(d: Drawer, jitter=0):
    d.fill_disk("body", 18, 14, 7.5, 8.5)
    d.fill_disk("head", 9, 14, 5.5, 4.5)
    d.fill_triangle("ears", 6, 9, 2, 11, 6, 13)
    d.fill_triangle("ears", 6, 15, 2, 17, 6, 19)
    d.fill_rect("paws", 24, 27, 11, 17)
    d.fill_rect("tail", 15, 24, 21, 23)
    d.fill_rect("tail", 13, 16, 23, 25)

def draw_elephant(d: Drawer, jitter=0):
    d.fill_disk("body", 16, 13, 9.5, 8.0)
    d.fill_rect("legs", 21, 27, 6, 10)
    d.fill_rect("legs", 21, 27, 15, 19)
    d.fill_disk("head", 12, 21, 5.5, 5.5)
    d.fill_disk("ear", 13, 17, 4.0, 5.5)
    d.fill_rect("trunk", 14, 25, 24, 27)
    d.fill_rect("trunk", 23, 25, 21, 24)

def draw_lion(d: Drawer, jitter=0):
    d.fill_rect("body", 14, 21, 6, 20)
    d.fill_disk("mane", 11, 22, 6.5, 6.5)
    d.fill_disk("muzzle", 12, 25, 3.0, 2.5)
    d.fill_rect("legs", 21, 27, 6, 9)
    d.fill_rect("legs", 21, 27, 17, 20)
    d.fill_rect("tail", 14, 23, 4, 6)
    d.fill_disk("tuft", 23, 4, 2.5, 2.5)

def draw_horse(d: Drawer, jitter=0):
    d.fill_rect("body", 14, 20, 6, 21)
    d.fill_rect("legs", 20, 27, 6, 9)
    d.fill_rect("legs", 20, 27, 18, 21)
    d.fill_trapezoid("neck", 6, 15, 19, 24, 15, 21)
    d.fill_rect("head", 4, 8, 21, 27)
    d.fill_rect("ears", 2, 4, 21, 23)
    d.fill_rect("tail", 14, 24, 4, 6)

def draw_rabbit(d: Drawer, jitter=0):
    d.fill_disk("body", 18, 14, 7.5, 7.0)
    d.fill_disk("head", 12, 20, 5.0, 4.5)
    d.fill_rect("ears", 2, 11, 18, 20)
    d.fill_rect("ears", 3, 11, 21, 23)
    d.fill_disk("tail", 19, 6, 3.0, 3.0)
    d.fill_rect("paws", 23, 26, 10, 22)

def draw_bear(d: Drawer, jitter=0):
    d.fill_disk("body", 16, 13, 9.5, 8.5)
    d.fill_disk("head", 11, 22, 5.5, 5.0)
    d.fill_disk("ears", 7, 21, 2.5, 2.5)
    d.fill_rect("legs", 21, 27, 7, 11)
    d.fill_rect("legs", 21, 27, 17, 21)

def draw_turtle(d: Drawer, jitter=0):
    d.fill_disk("shell", 15, 15, 9.5, 7.5)
    d.fill_disk("head", 15, 25, 4.0, 3.5)
    d.fill_rect("legs", 8, 12, 8, 12)
    d.fill_rect("legs", 8, 12, 18, 22)
    d.fill_rect("legs", 18, 22, 8, 12)
    d.fill_rect("legs", 18, 22, 18, 22)
    d.fill_rect("tail", 14, 16, 4, 7)

def draw_frog(d: Drawer, jitter=0):
    d.fill_disk("body", 17, 15, 8.5, 7.5)
    d.fill_disk("head", 10, 15, 6.0, 4.0)
    d.fill_disk("eyes", 8, 11, 3.0, 3.0)
    d.fill_disk("eyes", 8, 19, 3.0, 3.0)
    d.fill_disk("legs", 18, 5, 4.0, 5.0)
    d.fill_disk("legs", 18, 25, 4.0, 5.0)
    d.fill_rect("feet", 23, 25, 3, 10)
    d.fill_rect("feet", 23, 25, 20, 27)

def draw_owl(d: Drawer, jitter=0):
    d.fill_disk("body", 17, 15, 7.5, 9.5)
    d.fill_disk("head", 8, 15, 7.5, 5.5)
    d.fill_triangle("tufts", 5, 9, 2, 10, 5, 12)
    d.fill_triangle("tufts", 5, 18, 2, 20, 5, 21)
    d.fill_rect("beak", 9, 12, 14, 16)
    d.fill_rect("talons", 25, 27, 10, 14)
    d.fill_rect("talons", 25, 27, 16, 20)

def draw_penguin(d: Drawer, jitter=0):
    d.fill_disk("body", 16, 15, 7.5, 10.5)
    d.fill_disk("head", 6, 15, 5.0, 4.5)
    d.fill_rect("beak", 6, 8, 18, 22)
    d.fill_rect("wings", 11, 20, 5, 8)
    d.fill_rect("wings", 11, 20, 22, 25)
    d.fill_rect("feet", 25, 27, 10, 14)
    d.fill_rect("feet", 25, 27, 16, 20)

def draw_dolphin(d: Drawer, jitter=0):
    for i in range(20):
        r = 11 + int(math.sin(i / 20.0 * math.pi) * 6.0)
        c = 5 + i
        d.fill_disk("body", r, c, 4.0, 4.0)
    d.fill_rect("snout", 14, 16, 23, 27)
    d.fill_triangle("fin", 11, 14, 5, 16, 11, 18)
    d.fill_trapezoid("fluke", 7, 15, 3, 5, 5, 8)

def draw_crab(d: Drawer, jitter=0):
    d.fill_disk("carapace", 17, 15, 9.5, 6.5)
    d.fill_rect("arms", 10, 16, 4, 8)
    d.fill_rect("arms", 10, 16, 22, 26)
    d.fill_disk("claws", 8, 6, 4.5, 3.5)
    d.fill_disk("claws", 8, 24, 4.5, 3.5)
    for r in [18, 21, 24]:
        d.fill_rect("legs", r, r + 2, 2, 7)
        d.fill_rect("legs", r, r + 2, 23, 28)

def draw_octopus(d: Drawer, jitter=0):
    d.fill_disk("head", 9, 15, 8.5, 7.5)
    for c in [6, 9, 12, 15, 18, 21, 24]:
        d.fill_rect("tentacles", 15, 27, c, c + 2)

def draw_whale(d: Drawer, jitter=0):
    d.fill_disk("body", 15, 14, 11.5, 6.5)
    d.fill_trapezoid("tail", 9, 21, 2, 4, 5, 8)
    d.fill_triangle("fin", 10, 15, 5, 17, 10, 19)

# ==================== INSECTS ====================
def draw_spider(d: Drawer, jitter=0):
    d.fill_disk("abdomen", 18, 15, 4.5, 5.5)
    d.fill_disk("thorax", 11, 15, 3.8, 3.2)
    d.fill_rect("fangs", 5, 8, 12, 14)
    d.fill_rect("fangs", 5, 8, 16, 18)

    d.fill_trapezoid("leg1_l", 4, 10, 6, 8, 11, 13)
    d.fill_trapezoid("leg1_l", 4, 9, 6, 8, 3, 5)
    d.fill_trapezoid("leg1_r", 4, 10, 22, 24, 17, 19)
    d.fill_trapezoid("leg1_r", 4, 9, 22, 24, 25, 27)

    d.fill_trapezoid("leg2_l", 9, 12, 4, 6, 11, 13)
    d.fill_trapezoid("leg2_l", 9, 15, 4, 6, 2, 4)
    d.fill_trapezoid("leg2_r", 9, 12, 24, 26, 17, 19)
    d.fill_trapezoid("leg2_r", 9, 15, 24, 26, 26, 28)

    d.fill_trapezoid("leg3_l", 13, 16, 11, 13, 4, 6)
    d.fill_trapezoid("leg3_l", 16, 22, 4, 6, 2, 4)
    d.fill_trapezoid("leg3_r", 13, 16, 17, 19, 24, 26)
    d.fill_trapezoid("leg3_r", 16, 22, 24, 26, 26, 28)

    d.fill_trapezoid("leg4_l", 16, 22, 12, 14, 6, 8)
    d.fill_trapezoid("leg4_l", 22, 27, 6, 8, 4, 6)
    d.fill_trapezoid("leg4_r", 16, 22, 16, 18, 22, 24)
    d.fill_trapezoid("leg4_r", 22, 27, 22, 24, 24, 26)

def draw_dragonfly(d: Drawer, jitter=0):
    d.fill_rect("body", 4, 27, 14, 16)
    d.fill_disk("head", 5, 15, 4.0, 3.0)
    d.fill_rect("wings", 9, 12, 2, 28)
    d.fill_rect("wings", 14, 17, 4, 26)

def draw_ladybug(d: Drawer, jitter=0):
    d.fill_disk("shell", 16, 15, 9.5, 9.5)
    d.fill_disk("head", 6, 15, 5.0, 3.5)
    for r in range(9, 25): d.erase(r, 15)
    for r in [12, 16, 20]:
        d.fill_rect("legs", r, r + 2, 3, 7)
        d.fill_rect("legs", r, r + 2, 23, 27)

def draw_bee(d: Drawer, jitter=0):
    d.fill_disk("abdomen", 18, 15, 6.5, 7.0)
    d.fill_disk("thorax", 11, 15, 4.5, 4.0)
    d.fill_disk("head", 7, 15, 3.5, 3.0)
    d.fill_disk("wings", 10, 6, 5.5, 3.5)
    d.fill_disk("wings", 10, 24, 5.5, 3.5)
    d.fill_rect("stinger", 24, 27, 14, 16)

def draw_ant(d: Drawer, jitter=0):
    d.fill_disk("head", 6, 15, 4.0, 3.5)
    d.fill_disk("thorax", 13, 15, 3.5, 4.0)
    d.fill_disk("abdomen", 22, 15, 6.0, 6.5)
    d.fill_rect("connect", 9, 11, 14, 16)
    d.fill_rect("connect", 16, 18, 14, 16)
    for r in [11, 14, 17]:
        d.fill_rect("legs", r, r + 2, 4, 12)
        d.fill_rect("legs", r, r + 2, 18, 26)

def draw_scorpion(d: Drawer, jitter=0):
    d.fill_disk("body", 15, 15, 5.5, 6.5)
    d.fill_rect("arms", 8, 13, 7, 10)
    d.fill_rect("arms", 8, 13, 20, 23)
    d.fill_disk("claws", 7, 7, 3.5, 3.0)
    d.fill_disk("claws", 7, 23, 3.5, 3.0)
    d.fill_rect("tail", 20, 26, 13, 17)
    d.fill_rect("tail", 23, 26, 7, 17)
    d.fill_rect("tail", 17, 24, 7, 10)
    d.fill_disk("stinger", 16, 9, 3.0, 2.5)

def draw_beetle(d: Drawer, jitter=0):
    d.fill_disk("shell", 17, 15, 8.5, 8.5)
    d.fill_disk("head", 8, 15, 5.5, 4.0)
    d.fill_rect("horn", 3, 8, 14, 16)
    for r in [13, 17, 21]:
        d.fill_rect("legs", r, r + 2, 3, 8)
        d.fill_rect("legs", r, r + 2, 22, 27)

def draw_grasshopper(d: Drawer, jitter=0):
    d.fill_rect("body", 10, 26, 14, 17)
    d.fill_disk("head", 7, 15, 4.0, 3.5)
    d.fill_triangle("legs", 13, 7, 7, 10, 18, 14)
    d.fill_triangle("legs", 13, 23, 7, 20, 18, 16)

def draw_mantis(d: Drawer, jitter=0):
    d.fill_rect("body", 11, 26, 14, 16)
    d.fill_disk("head", 6, 15, 4.0, 3.0)
    d.fill_rect("forearms", 7, 14, 9, 12)
    d.fill_rect("forearms", 7, 14, 18, 21)

# ==================== EVERYDAY OBJECTS ====================
def draw_key(d: Drawer, jitter=0):
    d.fill_ring("bow", 22, 15, 7.0, 7.0, 3.5, 3.5)
    d.fill_rect("shaft", 5, 16, 14, 16)
    d.fill_rect("teeth", 5, 12, 16, 21)
    d.fill_rect("teeth", 5, 8, 16, 23)

def draw_mug(d: Drawer, jitter=0):
    d.fill_rect("cup", 10, 24, 6, 21)
    d.fill_disk("base", 23, 13, 8.0, 2.5)
    d.fill_ring("handle", 17, 21, 5.0, 6.0, 2.5, 3.5)

def draw_teapot(d: Drawer, jitter=0):
    d.fill_disk("pot", 16, 14, 8.0, 7.0)
    d.fill_rect("lid", 9, 11, 10, 18)
    d.fill_disk("knob", 8, 14, 2.5, 2.0)
    d.fill_ring("handle", 16, 6, 4.0, 5.0, 2.0, 3.0)
    d.fill_trapezoid("spout", 11, 18, 24, 27, 20, 23)

def draw_clock(d: Drawer, jitter=0):
    d.fill_ring("dial", 15, 15, 9.0, 9.0, 6.0, 6.0)
    d.fill_rect("center", 14, 16, 14, 16)
    d.fill_rect("hands", 11, 15, 14, 16)
    d.fill_disk("bells", 6, 8, 3.5, 3.0)
    d.fill_disk("bells", 6, 22, 3.5, 3.0)
    d.fill_rect("feet", 23, 27, 7, 10)
    d.fill_rect("feet", 23, 27, 20, 23)

def draw_scissors(d: Drawer, jitter=0):
    d.fill_ring("loops", 23, 8, 4.0, 4.0, 2.0, 2.0)
    d.fill_ring("loops", 23, 22, 4.0, 4.0, 2.0, 2.0)
    d.fill_trapezoid("blades", 4, 20, 11, 13, 7, 10)
    d.fill_trapezoid("blades", 4, 20, 17, 19, 20, 23)

def draw_umbrella(d: Drawer, jitter=0):
    d.fill_disk("canopy", 12, 15, 12.0, 7.5)
    for r in range(13, N):
        for c in range(N): d.erase(r, c)
    d.fill_rect("shaft", 5, 24, 14, 16)
    d.fill_rect("tip", 2, 5, 14, 16)
    d.fill_rect("handle", 24, 27, 9, 16)
    d.fill_rect("handle", 21, 24, 9, 12)

def draw_crown(d: Drawer, jitter=0):
    d.fill_rect("band", 21, 25, 4, 26)
    peaks = [5, 10, 15, 20, 25]
    for p in peaks:
        h = 7 if p == 15 else 10 if p in [10, 20] else 12
        d.fill_trapezoid("peaks", h, 21, p - 1, p + 1, p - 2, p + 2)
        d.fill_disk("jewels", h - 1, p, 2.0, 2.0)

def draw_guitar(d: Drawer, jitter=0):
    d.fill_disk("body", 21, 15, 8.5, 6.0)
    d.fill_disk("body", 13, 15, 6.5, 5.0)
    d.fill_rect("neck", 3, 11, 14, 16)
    d.fill_rect("head", 2, 5, 13, 17)

def draw_camera(d: Drawer, jitter=0):
    d.fill_rect("body", 11, 25, 4, 26)
    d.fill_ring("lens", 18, 15, 6.0, 6.0, 3.0, 3.0)
    d.fill_rect("flash", 8, 11, 8, 15)

def draw_sword(d: Drawer, jitter=0):
    d.fill_rect("blade", 2, 21, 14, 16)
    d.fill_triangle("tip", 3, 14, 1, 15, 3, 16)
    d.fill_rect("guard", 21, 23, 6, 24)
    d.fill_rect("grip", 23, 27, 14, 16)
    d.fill_disk("pommel", 27, 15, 2.5, 2.0)

def draw_shield(d: Drawer, jitter=0):
    d.fill_rect("shield", 5, 15, 5, 25)
    d.fill_trapezoid("point", 15, 27, 5, 25, 14, 16)

def draw_bell(d: Drawer, jitter=0):
    d.fill_disk("bell", 14, 15, 9.0, 8.0)
    d.fill_rect("rim", 19, 23, 4, 26)
    d.fill_disk("clapper", 24, 15, 3.0, 3.0)
    d.fill_ring("loop", 5, 15, 3.5, 3.5, 1.8, 1.8)

# ==================== FRUITS ====================
def draw_banana(d: Drawer, jitter=0):
    for i in range(19):
        r = 5 + i
        c = 13 + int(math.sin(i / 19.0 * math.pi) * 7.5)
        d.fill_disk("fruit", r, c, 3.8, 2.2)
    d.fill_rect("stem", 3, 6, 11, 14)
    d.fill_rect("tip", 24, 26, 11, 14)

def draw_cherry(d: Drawer, jitter=0):
    d.fill_disk("fruit", 20, 8, 5.0, 5.0)
    d.fill_disk("fruit", 18, 21, 5.0, 5.0)
    for t in range(16):
        r1 = int(5 + t * (15 / 15))
        c1 = int(15 - t * (7 / 15))
        d.fill_rect("stem", r1, r1 + 1, c1, c1 + 1)
        r2 = int(5 + t * (13 / 15))
        c2 = int(15 + t * (6 / 15))
        d.fill_rect("stem", r2, r2 + 1, c2, c2 + 1)
    d.fill_disk("leaf", 4, 19, 4.0, 2.5)

def draw_grapes(d: Drawer, jitter=0):
    coords = [
        (10, 15), (10, 11), (10, 19),
        (14, 13), (14, 17), (14, 9), (14, 21),
        (18, 11), (18, 15), (18, 19),
        (22, 13), (22, 17),
        (25, 15)
    ]
    for r, c in coords: d.fill_disk("grapes", r, c, 3.5, 3.5)
    d.fill_rect("stem", 3, 9, 14, 16)
    d.fill_disk("leaf", 5, 20, 4.5, 3.0)

def draw_strawberry(d: Drawer, jitter=0):
    d.fill_trapezoid("berry", 9, 26, 7, 23, 14, 16)
    d.fill_disk("berry", 12, 15, 8.5, 5.5)
    d.fill_trapezoid("calyx", 6, 10, 14, 16, 5, 25)
    d.fill_rect("stem", 3, 6, 14, 16)

def draw_pineapple(d: Drawer, jitter=0):
    d.fill_disk("body", 18, 15, 7.5, 9.0)
    for a in [-0.8, -0.4, 0, 0.4, 0.8]:
        for l in range(9):
            r = 10 - l
            c = int(15 + math.sin(a) * l * 1.6)
            d.fill_rect("crown", r, r + 1, c - 1, c + 1)

def draw_watermelon(d: Drawer, jitter=0):
    for r in range(12, 26):
        dy = r - 12
        dx = int((13**2 - dy**2)**0.5)
        for c in range(15 - dx, 15 + dx + 1):
            d.set(r, c, "rind" if r >= 23 else "flesh")

def draw_lemon(d: Drawer, jitter=0):
    d.fill_disk("fruit", 15, 15, 8.5, 6.5)
    d.fill_rect("tip", 14, 16, 4, 7)
    d.fill_rect("tip", 14, 16, 23, 26)
    d.fill_disk("leaf", 7, 15, 4.5, 2.5)

def draw_pear(d: Drawer, jitter=0):
    d.fill_disk("fruit", 12, 15, 5.0, 5.0)
    d.fill_disk("fruit", 20, 15, 8.5, 7.0)
    d.fill_rect("stem", 3, 8, 14, 16)
    d.fill_disk("leaf", 5, 19, 4.0, 2.5)

def draw_avocado(d: Drawer, jitter=0):
    d.fill_disk("flesh", 13, 15, 6.0, 5.5)
    d.fill_disk("flesh", 20, 15, 9.0, 7.0)
    d.fill_ring("flesh", 20, 15, 9.0, 7.0, 4.0, 4.0)
    d.fill_disk("seed", 20, 15, 3.8, 3.8)

def draw_peach(d: Drawer, jitter=0):
    d.fill_disk("lobe_l", 16, 12, 7.0, 7.5)
    d.fill_disk("lobe_r", 16, 18, 7.0, 7.5)
    d.erase(8, 15); d.erase(9, 15)
    d.fill_rect("stem", 4, 9, 14, 16)
    d.fill_disk("leaf", 6, 20, 4.0, 2.5)

def draw_orange(d: Drawer, jitter=0):
    d.fill_disk("orange", 16, 15, 8.5, 8.5)
    d.fill_rect("stem", 5, 8, 14, 16)
    d.fill_disk("leaf", 7, 20, 4.0, 2.5)

# ==================== VEGETABLES ====================
def draw_carrot(d: Drawer, jitter=0):
    d.fill_trapezoid("root", 10, 28, 9, 21, 14, 16)
    d.fill_trapezoid("greens", 2, 10, 4, 26, 13, 17)

def draw_mushroom(d: Drawer, jitter=0):
    d.fill_disk("cap", 10, 15, 10.5, 7.0)
    for r in range(13, N):
        for c in range(N):
            if r > 14: d.erase(r, c)
    d.fill_rect("stem", 14, 26, 11, 19)
    d.fill_rect("base", 24, 27, 9, 21)

def draw_pumpkin(d: Drawer, jitter=0):
    d.fill_disk("rind", 17, 15, 7.0, 8.0)
    d.fill_disk("rind", 17, 8, 6.0, 7.2)
    d.fill_disk("rind", 17, 22, 6.0, 7.2)
    d.fill_rect("stem", 4, 10, 13, 16)
    d.fill_rect("stem", 4, 7, 16, 20)

def draw_bell_pepper(d: Drawer, jitter=0):
    d.fill_rect("body", 10, 23, 6, 24)
    d.fill_disk("lobes", 22, 10, 4.5, 4.0)
    d.fill_disk("lobes", 22, 20, 4.5, 4.0)
    d.fill_disk("lobes", 10, 15, 7.0, 3.5)
    d.fill_rect("stem", 4, 10, 14, 16)

def draw_corn(d: Drawer, jitter=0):
    d.fill_disk("cob", 16, 15, 5.0, 11.0)
    d.fill_trapezoid("husk", 14, 27, 11, 14, 4, 9)
    d.fill_trapezoid("husk", 14, 27, 16, 19, 21, 26)

def draw_eggplant(d: Drawer, jitter=0):
    d.fill_disk("body", 19, 15, 8.0, 8.0)
    d.fill_disk("body", 13, 15, 6.0, 5.5)
    d.fill_trapezoid("calyx", 7, 12, 14, 16, 8, 22)
    d.fill_rect("stem", 3, 7, 14, 16)

def draw_broccoli(d: Drawer, jitter=0):
    d.fill_rect("stalk", 16, 27, 12, 18)
    d.fill_disk("floret_c", 10, 15, 7.0, 6.0)
    d.fill_disk("floret_l", 13, 8, 5.5, 5.0)
    d.fill_disk("floret_r", 13, 22, 5.5, 5.0)

def draw_onion(d: Drawer, jitter=0):
    d.fill_disk("bulb", 17, 15, 8.5, 7.5)
    d.fill_trapezoid("shoots", 4, 12, 14, 16, 11, 19)
    d.fill_rect("roots", 24, 27, 12, 18)

def draw_tomato(d: Drawer, jitter=0):
    d.fill_disk("fruit", 17, 15, 9.5, 8.5)
    d.fill_trapezoid("calyx", 7, 10, 14, 16, 7, 23)
    d.fill_rect("stem", 3, 7, 14, 16)

def draw_chili(d: Drawer, jitter=0):
    for i in range(21):
        r = 6 + i
        c = 13 + int(math.sin(i / 21.0 * math.pi) * 8.0)
        d.fill_disk("chili", r, c, 3.5 - (i / 21.0 * 2.0), 2.0)
    d.fill_rect("stem", 3, 6, 12, 15)

# ==================== TREES AND PLANTS ====================
def draw_pine(d: Drawer, jitter=0):
    d.fill_trapezoid("tier1", 4, 11, 14, 16, 8, 22)
    d.fill_trapezoid("tier2", 10, 17, 11, 19, 5, 25)
    d.fill_trapezoid("tier3", 16, 23, 9, 21, 3, 27)
    d.fill_rect("trunk", 23, 27, 13, 17)

def draw_palm(d: Drawer, jitter=0):
    for i in range(17):
        r = 11 + i
        c = 15 - int(math.sin(i / 17.0 * math.pi) * 3.5)
        d.fill_rect("trunk", r, r + 1, c - 1, c + 2)
    frond_tips = [(5, 4), (4, 10), (3, 15), (4, 20), (5, 26)]
    for tr, tc in frond_tips:
        d.fill_trapezoid("fronds", tr, 13, tc, tc + 2, 13, 17)

def draw_cactus(d: Drawer, jitter=0):
    d.fill_rect("trunk", 4, 27, 12, 18)
    d.fill_rect("arm_l", 13, 17, 5, 12)
    d.fill_rect("arm_l", 7, 14, 5, 9)
    d.fill_rect("arm_r", 11, 15, 18, 25)
    d.fill_rect("arm_r", 5, 12, 21, 25)

def draw_sunflower(d: Drawer, jitter=0):
    d.fill_disk("center", 11, 15, 5.0, 5.0)
    for a in range(8):
        ang = a * (math.pi / 4)
        pr = int(11 + math.sin(ang) * 7.5)
        pc = int(15 + math.cos(ang) * 7.5)
        d.fill_disk("petals", pr, pc, 3.0, 3.0)
    d.fill_rect("stem", 16, 27, 14, 16)
    d.fill_disk("leaves", 21, 20, 5.0, 2.5)

def draw_tulip(d: Drawer, jitter=0):
    d.fill_disk("flower", 9, 15, 7.0, 7.0)
    d.erase(5, 15); d.erase(6, 15); d.erase(7, 15)
    d.fill_rect("stem", 15, 27, 14, 16)
    d.fill_trapezoid("leaves", 16, 26, 6, 9, 14, 16)
    d.fill_trapezoid("leaves", 16, 26, 21, 24, 14, 16)

def draw_rose(d: Drawer, jitter=0):
    d.fill_disk("blossom", 10, 15, 7.5, 7.5)
    d.fill_rect("stem", 17, 27, 14, 16)
    d.fill_disk("leaf_l", 20, 9, 4.0, 2.5)
    d.fill_disk("leaf_r", 22, 21, 4.0, 2.5)

def draw_daisy(d: Drawer, jitter=0):
    d.fill_disk("center", 10, 15, 4.0, 4.0)
    for a in range(12):
        ang = a * (math.pi / 6)
        pr = int(10 + math.sin(ang) * 6.5)
        pc = int(15 + math.cos(ang) * 6.5)
        d.fill_disk("petals", pr, pc, 2.5, 2.5)
    d.fill_rect("stem", 16, 27, 14, 16)

def draw_lotus(d: Drawer, jitter=0):
    d.fill_disk("center", 14, 15, 5.0, 6.0)
    d.fill_triangle("petal_c", 6, 15, 14, 11, 14, 19)
    d.fill_triangle("petal_l", 9, 7, 16, 7, 16, 15)
    d.fill_triangle("petal_r", 9, 23, 16, 23, 16, 15)
    d.fill_rect("base", 17, 22, 6, 24)

def draw_clover(d: Drawer, jitter=0):
    d.fill_disk("leaf1", 8, 10, 4.5, 4.5)
    d.fill_disk("leaf2", 8, 20, 4.5, 4.5)
    d.fill_disk("leaf3", 15, 15, 4.5, 4.5)
    d.fill_rect("stem", 17, 27, 14, 16)

def draw_bamboo(d: Drawer, jitter=0):
    d.fill_rect("stalk1", 3, 27, 10, 13)
    d.fill_rect("stalk2", 3, 27, 17, 20)
    for r in [8, 14, 20]:
        d.fill_rect("node", r, r + 1, 9, 14)
        d.fill_rect("node", r, r + 1, 16, 21)
    d.fill_trapezoid("leaves", 8, 13, 5, 8, 10, 12)
    d.fill_trapezoid("leaves", 14, 19, 21, 24, 18, 20)

# ==================== FOOD AND TREATS ====================
def draw_ice_cream(d: Drawer, jitter=0):
    d.fill_trapezoid("cone", 13, 27, 7, 23, 14, 16)
    d.fill_disk("scoop", 10, 15, 8.5, 7.5)
    d.fill_disk("cherry", 3, 15, 2.5, 2.5)

def draw_pizza(d: Drawer, jitter=0):
    d.fill_trapezoid("slice", 5, 24, 14, 16, 3, 27)
    d.fill_rect("crust", 24, 27, 2, 28)
    d.fill_disk("pep1", 13, 15, 2.5, 2.5)
    d.fill_disk("pep2", 19, 10, 2.5, 2.5)
    d.fill_disk("pep3", 19, 20, 2.5, 2.5)

def draw_donut(d: Drawer, jitter=0):
    d.fill_ring("donut", 15, 15, 9.5, 9.5, 4.0, 4.0)

def draw_burger(d: Drawer, jitter=0):
    d.fill_disk("bun_top", 9, 15, 8.5, 5.0)
    d.fill_rect("patty", 14, 17, 6, 24)
    d.fill_rect("cheese", 17, 19, 7, 23)
    d.fill_disk("bun_bot", 21, 15, 8.5, 4.0)

def draw_cupcake(d: Drawer, jitter=0):
    d.fill_trapezoid("cup", 16, 27, 6, 24, 9, 21)
    d.fill_disk("frosting", 11, 15, 9.5, 7.5)
    d.fill_disk("cherry", 4, 15, 2.5, 2.5)

def draw_popsicle(d: Drawer, jitter=0):
    d.fill_rect("bar", 5, 20, 9, 21)
    d.fill_disk("top", 6, 15, 6.0, 3.0)
    d.fill_rect("stick", 20, 27, 14, 16)

def draw_cookie(d: Drawer, jitter=0):
    d.fill_disk("cookie", 15, 15, 9.5, 9.5)

def draw_hot_dog(d: Drawer, jitter=0):
    d.fill_disk("bun", 16, 15, 10.5, 5.5)
    d.fill_rect("wiener", 14, 18, 3, 27)

def draw_taco(d: Drawer, jitter=0):
    d.fill_disk("shell", 16, 15, 10.5, 7.5)
    for r in range(16, N):
        for c in range(N):
            if r > 21: d.erase(r, c)
    d.fill_rect("toppings", 10, 14, 7, 23)

# ==================== TRANSPORT ====================
def draw_car(d: Drawer, jitter=0):
    d.fill_rect("chassis", 16, 22, 3, 27)
    d.fill_trapezoid("cabin", 8, 16, 8, 21, 5, 25)
    d.fill_disk("wheels", 23, 8, 4.0, 4.0)
    d.fill_disk("wheels", 23, 22, 4.0, 4.0)

def draw_plane(d: Drawer, jitter=0):
    d.fill_rect("fuselage", 3, 27, 14, 16)
    d.fill_triangle("nose", 4, 14, 1, 15, 4, 16)
    d.fill_trapezoid("wings", 11, 18, 2, 28, 12, 18)
    d.fill_rect("tail", 23, 27, 7, 23)

def draw_boat(d: Drawer, jitter=0):
    d.fill_trapezoid("hull", 20, 26, 3, 27, 6, 24)
    d.fill_rect("mast", 4, 20, 14, 16)
    d.fill_trapezoid("sail", 5, 19, 15, 16, 15, 26)

def draw_helicopter(d: Drawer, jitter=0):
    d.fill_disk("cabin", 14, 12, 7.5, 6.5)
    d.fill_rect("tail", 13, 16, 18, 28)
    d.fill_rect("tail_rotor", 9, 17, 27, 29)
    d.fill_rect("mast", 6, 8, 11, 13)
    d.fill_rect("rotor", 5, 7, 2, 24)
    d.fill_rect("skids", 22, 24, 5, 19)
    d.fill_rect("skid_legs", 19, 22, 7, 9)
    d.fill_rect("skid_legs", 19, 22, 15, 17)

def draw_train(d: Drawer, jitter=0):
    d.fill_rect("boiler", 11, 22, 4, 20)
    d.fill_rect("cab", 7, 22, 18, 27)
    d.fill_rect("stack", 6, 11, 7, 11)
    d.fill_disk("wheels", 23, 8, 3.5, 3.5)
    d.fill_disk("wheels", 23, 16, 3.5, 3.5)
    d.fill_disk("wheels", 23, 24, 3.5, 3.5)
    d.fill_trapezoid("cowcatcher", 18, 24, 1, 4, 3, 4)

def draw_rocket(d: Drawer, jitter=0):
    d.fill_rect("hull", 8, 22, 11, 19)
    d.fill_trapezoid("nose", 2, 8, 14, 16, 11, 19)
    d.fill_trapezoid("fin_l", 17, 24, 11, 11, 4, 11)
    d.fill_trapezoid("fin_r", 17, 24, 19, 19, 19, 26)
    d.fill_trapezoid("flame", 22, 27, 12, 18, 14, 16)
