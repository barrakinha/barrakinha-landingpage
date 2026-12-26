"""A mesma barraca nos dois horários, com a iluminação do balcão ligada ou apagada."""
from math import pi, sin, sqrt

from mathutils import Vector
from studio import ball, box, lathe, light, material, mesh, ring, rod, seal, surface, tube


def awning(red, cream):
    # Tecido com topo arqueado e barra festonada contínua na frente.
    for i in range(9):
        fabric = red if i%2 == 0 else cream
        x = (i-4)*.5

        def scallop(u, v):
            return (x+(u-.5)*.5, -1.12-.015*sin(pi*u)-.024*v,
                    3.77-v*(.19+.245*sqrt(1-(2*u-1)**2)))

        def cloth(u, v):
            if v >= .75:
                return scallop(u, (v-.75)*4)
            y = 1.12-2.24*v/.75 - .015*sin(pi*u)*(v/.75)**6
            return (x+(u-.5)*.5, y, 3.77+.44*(1-(y/1.12)**2)+.015*sin(pi*u)*sin(pi*v/.75))

        top = surface(cloth, 64, 64, fabric)
        top.modifiers.new('Lona', 'SOLIDIFY').thickness = -.032
        tube([scallop(j/64, .96) for j in range(65)], .012, fabric)
    # Fechos laterais seguem exatamente o mesmo arco.
    for x in (-2.24, 2.24):
        arch = [(x, y, 3.77+.44*(1-(y/1.12)**2)) for y in [1.12-j*2.24/48 for j in range(49)]]
        side = mesh(arch+[(x,-1.12,3.53), (x,1.12,3.53)], [tuple(range(51))], red)
        side.modifiers.new('Lateral', 'SOLIDIFY').thickness = .03
        tube(arch, .026, red)
        tube([(x, -1.12, 3.57), (x, 1.12, 3.57)], .023, cream)


def cart(logo, lit):
    orange, cream = material('ed4e0b', .29), material('ffebcb', .34)
    gold = material('e7a851', .28, .65)
    walnut, iron = material('65321f', .36), material('312622', .33, .38)
    wood = material('bf6534', .35, tint='f2af62', scale=6, grain=.15)
    fabric = material('ed4707', .57, grain=.23, scale=100)
    awning(fabric, material('fff1d6', .57, grain=.22, scale=100))
    # Rodas, caixa esmaltada, frisos e medalhão da marca.
    for x in (-1.36, 1.36):
        for y in (-.83, .83):
            rod((x, y-.09, .355), (x, y+.09, .355), .356, iron, .055)
            rod((x, y-.10, .355), (x, y+.1, .355), .265, cream, .024)
            rod((x, y-.124, .355), (x, y+.124, .355), .175, orange, .022)
            rod((x, y-.145, .355), (x, y+.145, .355), .081, gold, .02)
    box((0, 0, 1.05), (3.86, 1.54, 1.04), orange, .115)
    for i in range(-11, 12):
        if abs(i) >= 4:
            box((i*.152, -.769, 1.06), (.077, .043, .7), orange, .021)
    for i in range(-4, 5):
        box((1.926, .14*i, 1.06), (.042, .078, .70), orange, .02)
    box((0, 0, .57), (3.87, 1.555, .078), gold, .035)
    rod((0, -.76, 1.055), (0, -.84, 1.055), .464, cream, .035)
    ring((0, -.832, 1.055), .435, .016, gold, (pi/2, 0, 0))
    seal((0, -.842, 1.055), .39, logo)
    box((0, 0, 1.54), (4.08, 1.77, .14), cream, .06)
    box((0, 0, 1.64), (4.15, 1.83, .106), wood, .045)
    for y in (-.43, .43):
        rod((1.91, y, 1.25), (2.32, y, 1.41), .042, gold)
    rod((2.32, -.51, 1.41), (2.32, .51, 1.41), .066, walnut, .03)
    for x in (-1.84, 1.84):
        for y in (-.694, .694):
            rod((x, y, 1.67), (x, y, 3.76), .052, walnut)
            for h in (1.68, 3.5):
                rod((x, y, h), (x, y, h+.12), .069, gold)
    box((0, 0, 3.66), (4, 1.69, .12), walnut, .05)
    # Cúpula transparente com bandeja de coxinhas.
    glass = material('fffdf9', .11)
    shader = glass.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Transmission Weight'].default_value = 1
    shader.inputs['IOR'].default_value = 1.18
    box((-.991, -.21, 1.76), (1.27, .84, .133), cream, .06)
    box((-.991, -.21, 2.37), (1.26, .84, .08), cream, .038)
    for x in (-1.59, -.39):
        for y in (-.59, .17):
            rod((x, y, 1.78), (x, y, 2.36), .015, gold)
        box((x, -.21, 2.08), (.008, .76, .53), glass, .002)
    box((-.99, -.59, 2.08), (1.2, .008, .53), glass, .002)
    pastry = material('cc5a10', .49, grain=.55, scale=39, tint='ffbf4d')
    for x in (-1.37, -.99, -.61):
        for y in (-.4, -.02):
            lathe([(0,0), (.105,0), (.15,.04), (.166,.11), (.156,.17), (.108,.245),
                   (.04,.326), (0,.41)], pastry, (x, y, 1.822))
    # Chapa, grelha e molhos.
    box((.94, -.21, 1.8), (1.33, .94, .206), iron, .068)
    box((.94, -.21, 1.89), (1.24, .85, .04), walnut, .02)
    for j in range(9):
        y = -.585+j*.093
        rod((.33, y, 1.923), (1.55, y, 1.923), .015, iron)
    for x in (.54, .76):
        rod((x, -.67, 1.8), (x, -.718, 1.8), .058, gold, .01)
    meat, pepper = material('973b13', .27), material('84a72a', .3)
    for x in (.51, .8, 1.09, 1.38):
        rod((x, -.77, 2.04), (x, .24, 2.04), .017, wood)
        for j in range(3):
            box((x, -.45+j*.258, 2.04), (.233, .225, .22), meat, .057)
            if j != 2:
                box((x, -.322+j*.258, 2.04), (.228, .05, .209), pepper if j else orange, .02)
    for x, col in ((-.28, fabric), (.023, material('ffc322'))):
        lathe([(0,0), (.127,0), (.142,.03), (.142,.4), (.127,.46), (.073,.49), (0,.49)],
              col, (x, .414, 1.69))
        lathe([(.08,0), (.08,.07), (.035,.07), (.018,.19), (0,.19)], cream, (x, .414, 2.18))

    def wire(x):
        return Vector((x, -.953, 3.13+.28*(x/1.95)**2))
    tube([wire(j/20) for j in range(-42, 43)], .014, iron)
    bulb = material('ffce7a' if lit else 'eed4aa', .22, glow=6 if lit else 0)
    lamps = []
    for j in range(-3, 4):
        start = wire(j*.536)
        rod(start, start-Vector((0, 0, .1)), .046, gold)
        center = start-Vector((0, 0, .165))
        ball(center, (.091, .091, .101), bulb)
        lamps.append(center)
    if lit:
        light((0, -.49, 3.38), 42, 1.7, (1, .59, .24), (0, 0, 1.7))
        light((0, -1.16, 2.82), 18, 2.2, (1, .54, .21), (0, -.9, 3.6))
    return lamps
