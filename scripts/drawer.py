import json
import math

N = 30

def signature(mask: list[str]) -> str:
    forms = []
    grid = [list(r) for r in mask]
    for _ in range(4):
        forms.append("/".join("".join(r) for r in grid))
        forms.append("/".join("".join(reversed(r)) for r in grid))
        grid = [list(x) for x in zip(*grid[::-1])]
    return min(forms)

class Drawer:
    def __init__(self):
        self.grid = [['.' for _ in range(N)] for _ in range(N)]
        self.regions = {}

    def set(self, r, c, region=None):
        if 0 <= r < N and 0 <= c < N:
            self.grid[r][c] = '#'
            if region:
                if region not in self.regions:
                    self.regions[region] = set()
                self.regions[region].add(r * N + c)

    def erase(self, r, c):
        if 0 <= r < N and 0 <= c < N:
            self.grid[r][c] = '.'
            for s in self.regions.values():
                s.discard(r * N + c)

    def fill_rect(self, reg, r0, r1, c0, c1):
        r0, r1, c0, c1 = int(round(r0)), int(round(r1)), int(round(c0)), int(round(c1))
        for r in range(max(0, r0), min(N, r1 + 1)):
            for c in range(max(0, c0), min(N, c1 + 1)):
                self.set(r, c, reg)

    def fill_disk(self, reg, cr, cc, rx, ry):
        min_r = max(0, int(cr - ry))
        max_r = min(N - 1, int(cr + ry))
        min_c = max(0, int(cc - rx))
        max_c = min(N - 1, int(cc + rx))
        for r in range(min_r, max_r + 1):
            for c in range(min_c, max_c + 1):
                if math.hypot((c - cc) / rx, (r - cr) / ry) <= 1.0:
                    self.set(r, c, reg)

    def fill_trapezoid(self, reg, r0, r1, c0_top, c1_top, c0_bot, c1_bot):
        for r in range(max(0, r0), min(N, r1 + 1)):
            t = (r - r0) / (r1 - r0) if r1 != r0 else 0
            c_left = int(round(c0_top + (c0_bot - c0_top) * t))
            c_right = int(round(c1_top + (c1_bot - c1_top) * t))
            for c in range(max(0, c_left), min(N, c_right + 1)):
                self.set(r, c, reg)

    def fill_triangle(self, reg, r0, c0, r1, c1, r2, c2):
        min_r = max(0, int(min(r0, r1, r2)))
        max_r = min(N - 1, int(max(r0, r1, r2)))
        min_c = max(0, int(min(c0, c1, c2)))
        max_c = min(N - 1, int(max(c0, c1, c2)))
        def sign(p1r, p1c, p2r, p2c, p3r, p3c):
            return (p1c - p3c) * (p2r - p3r) - (p2c - p3c) * (p1r - p3r)
        for r in range(min_r, max_r + 1):
            for c in range(min_c, max_c + 1):
                d1 = sign(r, c, r0, c0, r1, c1)
                d2 = sign(r, c, r1, c1, r2, c2)
                d3 = sign(r, c, r2, c2, r0, c0)
                has_neg = d1 < 0 or d2 < 0 or d3 < 0
                has_pos = d1 > 0 or d2 > 0 or d3 > 0
                if not (has_neg and has_pos):
                    self.set(r, c, reg)

    def fill_ring(self, reg, cr, cc, rx, ry, in_rx, in_ry):
        if rx <= 0 or ry <= 0: return
        in_rx = max(0.5, in_rx)
        in_ry = max(0.5, in_ry)
        min_r = max(0, int(cr - ry))
        max_r = min(N - 1, int(cr + ry))
        min_c = max(0, int(cc - rx))
        max_c = min(N - 1, int(cc + rx))
        for r in range(min_r, max_r + 1):
            for c in range(min_c, max_c + 1):
                out_d = math.hypot((c - cc) / rx, (r - cr) / ry)
                in_d = math.hypot((c - cc) / in_rx, (r - cr) / in_ry)
                if out_d <= 1.0 and in_d > 1.0:
                    self.set(r, c, reg)

    def to_entry(self, entry_id, number, name, category):
        mask = ["".join(row) for row in self.grid]
        regs = []
        for reg_name, cell_set in self.regions.items():
            valid = [idx for idx in cell_set if self.grid[idx // N][idx % N] == '#']
            if len(valid) >= 10:
                regs.append({"name": reg_name, "cells": sorted(valid)})
        if len(regs) < 2:
            all_cells = [r * N + c for r in range(N) for c in range(N) if self.grid[r][c] == '#']
            mid = len(all_cells) // 2
            regs = [
                {"name": "primary", "cells": all_cells[:mid]},
                {"name": "secondary", "cells": all_cells[mid:]}
            ]
        return {
            "id": entry_id,
            "number": number,
            "name": name,
            "category": category,
            "maskVersion": 3,
            "size": N,
            "mask": mask,
            "regions": regs
        }
