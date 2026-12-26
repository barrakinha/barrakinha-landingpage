"""Estúdio offline. Eixo Z para cima, frente dos objetos em -Y."""
import math
import bpy
from mathutils import Vector


def color(hex_code):
    def linear(x):
        return x / 12.92 if x < .04045 else ((x + .055) / 1.055) ** 2.4
    return [linear(c / 255) for c in bytes.fromhex(hex_code)] + [1]


def material(hex_code, rough=.4, metal=0, *, grain=0, scale=60, tint=None, glow=0):
    mat = bpy.data.materials.new(hex_code)
    mat.use_nodes = True
    nodes, link = mat.node_tree.nodes, mat.node_tree.links.new
    shader = nodes.get('Principled BSDF').inputs
    shader['Base Color'].default_value = color(hex_code)
    shader['Roughness'].default_value = rough
    shader['Metallic'].default_value = metal
    if glow:
        shader['Emission Color'].default_value = color(hex_code)
        shader['Emission Strength'].default_value = glow
    if grain or tint:
        noise = nodes.new('ShaderNodeTexNoise')
        noise.inputs['Scale'].default_value = scale
        noise.inputs['Detail'].default_value = 3
        noise.inputs['Roughness'].default_value = .66
        if tint:
            ramp = nodes.new('ShaderNodeValToRGB')
            for stop, pos, col in zip(ramp.color_ramp.elements, (.27, .73), (hex_code, tint)):
                stop.position = pos
                stop.color = color(col)
            link(noise.outputs['Fac'], ramp.inputs['Fac'])
            link(ramp.outputs[0], shader['Base Color'])
        if grain:
            bump = nodes.new('ShaderNodeBump')
            bump.inputs['Strength'].default_value = grain
            bump.inputs['Distance'].default_value = .024
            link(noise.outputs['Fac'], bump.inputs['Height'])
            link(bump.outputs[0], shader['Normal'])
    return mat


def place(obj, pos, mat, bevel=0):
    obj.location = pos
    obj.data.materials.append(mat)
    if bevel:
        edge = obj.modifiers.new('Filete', 'BEVEL')
        edge.width, edge.segments = bevel, 5
        obj.modifiers.new('Normais', 'WEIGHTED_NORMAL')
    for face in obj.data.polygons:
        face.use_smooth = True
    return obj


def mesh(vertices, faces, mat, pos=(0, 0, 0), bevel=0):
    data = bpy.data.meshes.new('Forma')
    data.from_pydata(vertices, [], faces)
    data.update()
    obj = bpy.data.objects.new('Peça', data)
    bpy.context.collection.objects.link(obj)
    return place(obj, pos, mat, bevel)


def box(pos, dims, mat, bevel=.025):
    bpy.ops.mesh.primitive_cube_add(size=1)
    obj = bpy.context.object
    for v in obj.data.vertices:
        v.co = Vector([a*b for a, b in zip(v.co, dims)])
    return place(obj, pos, mat, bevel)


def ball(pos, radii, mat):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=28)
    obj = place(bpy.context.object, pos, mat)
    obj.scale = radii
    return obj


def rod(a, b, radius, mat, bevel=.005):
    d = Vector(b) - Vector(a)
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=radius, depth=d.length)
    obj = place(bpy.context.object, Vector(a) + d/2, mat, bevel)
    obj.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    return obj


def ring(pos, radius, width, mat, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_segments=96, minor_segments=16,
                                    major_radius=radius, minor_radius=width)
    obj = place(bpy.context.object, pos, mat)
    obj.rotation_euler = rot
    return obj


def tube(points, width, mat):
    data = bpy.data.curves.new('Linha', 'CURVE')
    data.dimensions = '3D'
    data.bevel_depth = width
    data.bevel_resolution = 4
    spline = data.splines.new('POLY')
    spline.points.add(len(points)-1)
    for p, xyz in zip(spline.points, points):
        p.co = (*xyz, 1)
    obj = bpy.data.objects.new('Linha', data)
    bpy.context.collection.objects.link(obj)
    data.materials.append(mat)
    return obj


def surface(fn, n, m, mat, wrap=False):
    # Parametrização em [0,1]. Em superfícies de revolução a costura é compartilhada.
    k = n if wrap else n+1
    verts = [fn(i/n, j/m) for j in range(m+1) for i in range(k)]
    faces = []
    for j in range(m):
        for i in range(n):
            a, b = j*k+i, j*k+(i+1)%k
            faces.append((a, b, b+k, a+k))
    return mesh(verts, faces, mat)


def lathe(profile, mat, pos=(0, 0, 0)):
    def point(u, v):
        r, z = profile[round(v*(len(profile)-1))]
        return r*math.cos(u*math.tau), r*math.sin(u*math.tau), z
    obj = surface(point, 96, len(profile)-1, mat, True)
    obj.location = pos
    return obj


def seal(pos, size, texture):
    mat = material('fff2d7')
    nodes, link = mat.node_tree.nodes, mat.node_tree.links.new
    stamp = nodes.new('ShaderNodeTexImage')
    stamp.image = bpy.data.images.load(str(texture), check_existing=True)
    ink = nodes.new('ShaderNodeMixRGB')
    ink.inputs[1].default_value = color('fff2d7')
    ink.inputs[2].default_value = color('b93109')
    link(stamp.outputs['Alpha'], ink.inputs[0])
    link(ink.outputs[0], nodes.get('Principled BSDF').inputs['Base Color'])
    bpy.ops.mesh.primitive_circle_add(vertices=96, radius=size, fill_type='NGON')
    obj = place(bpy.context.object, pos, mat)
    obj.rotation_euler.x = math.pi/2
    uv = obj.data.uv_layers.new()
    for loop in obj.data.loops:
        v = obj.data.vertices[loop.vertex_index].co
        uv.data[loop.index].uv = (.5 + .429*v.x/size, .5 + .429*v.y/size)
    return obj


def light(pos, energy, size, rgb=(1, 1, 1), target=(0, 0, 0)):
    bpy.ops.object.light_add(type='AREA', location=pos)
    lamp = bpy.context.object
    lamp.rotation_euler = (Vector(target)-Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    lamp.data.energy, lamp.data.size, lamp.data.color = energy, size, rgb
    lamp.data.shape = 'DISK'


def studio(stall, lit):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.max_bounces = 6
    scene.cycles.use_denoising = True
    scene.render.film_transparent = True
    scene.render.image_settings.color_mode = 'RGBA'
    scene.view_settings.view_transform = 'Khronos PBR Neutral'
    scene.world = bpy.data.worlds.new('Estúdio')
    scene.world.color = (.32, .27, .25)
    focus = (0, 0, 1.9) if stall else (0, 0, 0)
    brightness = (.84 if lit else .64) if stall else 1
    light((-4, -4, 7), 760*brightness, 4, (1, .88, .74), focus)
    light((5, -3, 4), 330*brightness, 4, (.78, .86, 1), focus)
    light((1, 3, 6), 920*brightness, 3, (1, .78, .51), focus)
    light((-1, -4, 0), 65*brightness, 4, (1, .65, .45), focus)
    return scene


def frame(scene, azimuth, elevation, roll, width, height, *, margin=1.04):
    bpy.ops.object.camera_add()
    camera = scene.camera = bpy.context.object
    camera.data.type = 'ORTHO'
    camera.rotation_euler = [math.radians(a) for a in (90-elevation, 0, azimuth)]
    camera.rotation_euler.rotate_axis('Z', math.radians(roll))
    bpy.context.view_layer.update()
    rotation = camera.rotation_euler.to_matrix()
    points = []
    graph = bpy.context.evaluated_depsgraph_get()
    for obj in scene.objects:
        if obj.type == 'MESH':
            geo = obj.evaluated_get(graph)
            transform = rotation.transposed().to_4x4() @ geo.matrix_world
            points.extend(transform @ v.co for v in geo.data.vertices)
    x, y, _ = zip(*points)
    camera.location = rotation @ Vector(((min(x)+max(x))/2, (min(y)+max(y))/2, 16))
    camera.data.ortho_scale = max((max(x)-min(x))/width, (max(y)-min(y))/height)*max(width, height)*margin
    scene.render.resolution_x, scene.render.resolution_y = width, height
    bpy.context.view_layer.update()
