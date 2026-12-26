"""Miniaturas das comidas da barraca."""
from math import cos, sin, pi, tau, sqrt, exp
from random import Random

import bpy
from mathutils import Vector, noise
from studio import ball, box, lathe, material, mesh, ring, rod, seal, surface, tube


def espetinho(_):
    bamboo = material('de9f58', tint='ffe2a1', scale=7)
    rod((0, 0, -2.2), (0, 0, 2.05), .044, bamboo, .012)
    lathe([(.044, 2.04), (0, 2.26)], bamboo)
    meat = material('6b220d', .29, tint='c05a27', scale=5, grain=.52)
    marks = material('5a190b', .38, grain=.4)
    red, green, onion = [material(c, .26, grain=.13) for c in ('ee3920', '78ad21', 'ffe7b0')]
    for i, z in enumerate((-1.02, -.22, .58, 1.38)):
        cut = box((0, 0, z), (.84, .78, .64), meat, .18)
        cut.rotation_euler.z = (.2, -.11, .13, -.22)[i]
        subdiv = cut.modifiers.new('Relevo', 'SUBSURF')
        subdiv.levels = subdiv.render_levels = 3
        texture = bpy.data.textures.new('Brasa', 'CLOUDS')
        texture.noise_scale = .135
        disp = cut.modifiers.new('Brasa', 'DISPLACE')
        disp.texture, disp.strength = texture, .078
        for j in (-1, 0, 1):
            points = []
            for k in range(19):
                x = (k-9)*.038
                points.append((x, -.375 + max(0, abs(x)-.24)**2*3, j*.16+.24*x+.01*sin(k+i)))
            tube(points, .022, marks).parent = cut
        if i != 3:
            for h, col in enumerate(((red, onion), (green, green), (onion, red))[i]):
                veg = box((0, 0, z+.345+h*.096), (.88, .76, .132), col, .061)
                veg.rotation_euler.z = (.23, -.24, .08)[i]+h*.1


def coxinha(_):
    dough = material('ad4208', .54, grain=.65, scale=90, tint='ffb538')
    def point(u, v):
        a = tau*u
        r = .93*sin(pi*v)**.77*(1.32-1.04*v)
        p = Vector((r*cos(a), r*sin(a), 2.17*v**1.39-1))
        detail = noise.noise(p*32)*.015 + noise.noise(p*7)*.012
        return p + Vector((cos(a), sin(a), .5))*detail*min(1, r*12)
    surface(point, 340, 200, dough, True)
    rng = Random(101)
    crumbs = [material(col, .6) for col in ('f7a133', 'ffbe59', 'd4720b')]
    # Um só lote de migalhas por tom.
    for mat in crumbs:
        verts, faces = [], []
        for _ in range(900):
            p = point(rng.random(), rng.uniform(.12, .91))
            radius = rng.uniform(.006, .022)
            i = len(verts)
            verts.extend(p + Vector(d)*radius for d in ((1,0,0), (0,1,0), (-1,0,0), (0,-1,0), (0,0,.8), (0,0,-.8)))
            for k in range(4):
                a, b = i+k, i+(k+1)%4
                faces.extend(((a, b, i+4), (b, a, i+5)))
        mesh(verts, faces, mat)


def pastel(_):
    dough = material('a94c07', .55, grain=.32, scale=10, tint='fdab24')
    rng = Random(34)
    # Bolhas da fritura e marcas de garfo fazem parte da própria massa.
    bubbles = [(rng.uniform(-.84, .84), rng.uniform(-.76, .76), rng.uniform(.018, .095)) for _ in range(160)]

    def point(u, v):
        x, y = 2*u-1, 2*v-1
        rim = max(abs(x), abs(y))
        puff = max(0, 1-(x/.86)**6-(y/.79)**6)**.62
        tines = cos(22*pi*x) if abs(y) > abs(x) else cos(13*pi*y)
        height = .056 + .225*puff + .039*tines*exp(-((rim-.915)/.068)**2)
        height += .014*noise.noise(Vector((x*9, y*5, 1)))
        for a, b, r in bubbles:
            if abs(a-x) < r and abs(b-y) < 1.5*r:
                height += 1.12*r*max(0, 1-((a-x)/r)**2-((b-y)/r/1.5)**2)**2
        return (x*1.35*(1-.032*y**18), y*.83*(1-.052*x**18), height)
    shell = surface(point, 380, 236, dough)
    wall = shell.modifiers.new('Borda', 'SOLIDIFY')
    wall.thickness = .066
    wall.offset = -1
    edge = shell.modifiers.new('Vinco', 'BEVEL')
    edge.width = .012
    edge.segments = 3


def milho(_):
    rng = Random(5)
    gold = [material(col, .29) for col in ('ffbd14', 'ffce29', 'ffda45', 'ffb817')]
    greens = [material(col, .39, grain=.12) for col in ('508b29', '75a833', '9bbf42')]
    lathe([(0, -1.4), (.45, -1.4), (.46, .78), (.38, 1.23), (.27, 1.4), (0, 1.47)], gold[0])
    for j in range(19):
        z = -1.23 + j*.146
        taper = sqrt(1-max(0, z-.68)**2/1.05**2)
        for i in range(14):
            a = tau*i/14 + .06*sin(z*2)
            kernel = box((.46*taper*sin(a), -.46*taper*cos(a), z), (.222*taper, .2, .164),
                         rng.choice(gold), .068)
            kernel.rotation_euler = (-max(0, z-.78)*1.05, 0, a)
    ball((0, 0, 1.43), (.28, .28, .095), gold[1])
    for i, (angle, length, bend) in enumerate(((1.5, 2.14, .51), (-1.6, 1.69, .54),
                                               (.11, 1.32, .35), (-.68, .96, .42), (.91, .77, .34))):
        def point(u, v):
            a = angle + (u-.5)*1.83*(1-v**2) + v*.48
            r = .28 + .35*(1-(1-v)**9) + bend*v**3 + .009*cos(12*pi*u)
            return (sin(a)*r, -cos(a)*r, -1.54+length*v-bend*v**4+.09*sin(pi*u))
        leaf = surface(point, 72, 48, greens[i%3])
        leaf.modifiers.new('Folha', 'SOLIDIFY').thickness = .018
        tube([point(.5, j/40) for j in range(41)], .013, greens[2])
    rod((0, 0, -1.65), (0, 0, -1.35), .265, greens[1], .045)


def acai(logo):
    cup = material('ea490c', .44, grain=.08)
    cream = material('fff2de', .36)
    lathe([(0, -1.18), (.58, -1.18), (.63, -1.15), (.87, .27), (.86, .30), (0, .30)], cup)
    ring((0, 0, .29), .865, .048, cream)
    ring((0, 0, -1.15), .606, .027, cream)
    badge = rod((0, -.68, -.4), (0, -.80, -.4), .365, cream, .02)
    badge.rotation_euler.x = pi/2 + .165
    seal((0, -.802, -.41), .353, logo).rotation_euler.x += .165
    purple = material('350e38', .31, grain=.42, scale=43, tint='812669')
    ball((0, 0, .27), (.85, .85, .52), purple)
    # Voltas de açaí, com o fio afinando no topo.
    def swirl(u, v):
        a = tau*2.65*u
        r = .648*(1-u)**.84 + .185*cos(tau*v)*(1-u**18)
        return (r*sin(a), r*cos(a), .34+.615*u+.19*sin(tau*v)*(1-u**18))
    surface(swirl, 260, 44, purple)
    wood = material('d9a166', .51, tint='ffd595', scale=7)
    spoon = box((.5, .34, .96), (.175, .06, 1.42), wood, .03)
    spoon.rotation_euler = (-.22, .37, .1)
    ball((.746, .52, 1.606), (.087, .03, .085), wood)
    banana, seeds = material('ffe399', .4), material('b27d42')
    for i in range(4):
        a = -1.57+i*.48
        pos = Vector((.57*sin(a), -.57*cos(a), .755))
        normal = Vector((.64*sin(a), -.64*cos(a), 1)).normalized()
        slice_ = rod(pos-.065*normal, pos+.065*normal, .224, banana, .027)
        for j in range(9):
            t = j*tau/9
            seed = ball((.065*cos(t), .065*sin(t), .065), (.013, .007, .003), seeds)
            seed.rotation_euler.z = t
            seed.parent = slice_
    granola = [material(c, .6, grain=.35) for c in ('ce7736', 'e5a345', 'ffcd7c')]
    rng = Random(70)
    for i in range(66):
        a = rng.uniform(.16, 3.7)
        r = rng.uniform(.34, .75)
        pos = (r*sin(a), -r*cos(a), .925-.61*r*r)
        oat = ball(pos, (rng.uniform(.04, .087), .05, .033), granola[i%3])
        oat.rotation_euler = (rng.random(), rng.random(), rng.random()*tau)
    berry = material('cc0711', .24, grain=.16, tint='ff3d28', scale=5)
    leaf = material('568d26', .35)
    pos = Vector((-.072, -.038, 1.105))
    body = ball(pos, (.31, .31, .35), berry)
    for vert in body.data.vertices:
        vert.co.x *= 1+.23*vert.co.z
        vert.co.y *= 1+.23*vert.co.z
    for i in range(76):
        v, a = 1-2*(i+.5)/76, i*2.39996
        r = .31*sqrt(1-v*v)*(1+.23*v)
        seed = ball(pos+Vector((r*cos(a), r*sin(a), v*.35)), (.011, .013, .02), banana)
        seed.rotation_euler = (0, -.75*v, a)
    for i in range(8):
        a = i*tau/8
        petal = ball(pos+Vector((.113*cos(a), .113*sin(a), .335)), (.152, .054, .021), leaf)
        petal.rotation_euler = (0, .37, a)
    rod(pos+Vector((0, 0, .32)), pos+Vector((.04, .01, .45)), .026, leaf)
