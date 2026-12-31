# 旧瓦棒の錆・コンパネ以外の重い模様を画像に焼く
import re
src=open('/tmp/claude-0/s/271456618589/scratchpad/work/scene_full.py').read()
exec(src)
T='/tmp/claude-0/s/271456618589/scratchpad/work/tex/'
r=S.render; r.engine='CYCLES'; S.cycles.samples=4; S.cycles.use_denoising=False; S.cycles.max_bounces=0
S.view_settings.view_transform='Raw'; r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGB'; r.image_settings.color_depth='16'
U0,U1,V0,V1=-5.2,5.2,-.1,4.0
w,h=U1-U0,V1-V0
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); C.objects.link(co); S.camera=co; cam.type='ORTHO'; cam.ortho_scale=w; co.parent=RF; co.location=((U0+U1)/2,(V0+V1)/2,2)
r.resolution_x=4160; r.resolution_y=1640
m=M['old']; nt=m.node_tree; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); out=next(n for n in nt.nodes if n.type=='OUTPUT_MATERIAL')
p=mesh('pl',[(U0,V0,0),(U1,V0,0),(U1,V1,0),(U0,V1,0)],[(0,1,2,3)],m,RF)
em=N(nt,'ShaderNodeEmission'); nt.links.new(em.outputs[0],out.inputs['Surface'])
def shot(sock,name):
    nt.links.new(sock,em.inputs['Color']); r.filepath=T+name; bpy.ops.render.render(write_still=True)
shot(b.inputs['Base Color'].links[0].from_socket,'old_col.png')
bp=b.inputs['Normal'].links[0].from_node
# R=粗さ G=高さ/3
cb=N(nt,'ShaderNodeCombineColor'); nt.links.new(b.inputs['Roughness'].links[0].from_socket,cb.inputs[0]); nt.links.new(math_(nt,'DIVIDE',bp.inputs['Height'].links[0].from_socket,3.2),cb.inputs[1]); shot(cb.outputs[0],'old_rh.png')
print('U',U0,U1,V0,V1)
