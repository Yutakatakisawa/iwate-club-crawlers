import sys; sys.argv=['x','none']
src=open('/tmp/claude-0/s/271456618589/scratchpad/work/film_m.py').read().split("if __name__=='__main__':")[0]; exec(src)
r.resolution_x,r.resolution_y=920,660; cy.samples=10
OUT=W_+'tm/'; os.makedirs(OUT,exist_ok=True)
gs=[]
for i in (1,2):
    u=-CW+i*BAY; g=box('cy0',.030,.060,.034,M['guard'],CUT['new'],(u+.006,1.52,Z_NEW+.018),.002)
    mesh('cyP',[(-.062,-.022,.004),(.062,-.022,.004),(.062,-.022,.030),(.040,-.022,.052),(-.040,-.022,.052),(-.062,-.022,.030)],[(0,1,2,3,4,5)],M['guard'],g,(0,0,0),0,.003)
    mesh('cyB',[(0,-.022,.050),(0,-.022,.016),(0,.045,.016)],[(0,1,2)],M['guard'],g,(0,0,0),0,.003); gs.append(g)
NA=25; world(False); ao.data.energy=260; fold(1)
vis(CUT['ply'],False)
for k in('ply','sheet','new'): CUT[k].location=(0,0,0)
order=[12]+[x for k in range(1,13) for x in (12-k,12+k)]
test='--t' in sys.argv
for st in (1,4,2,3):
    vis(CUT['ply'],False); vis(CUT['sheet'],st>=2); vis(CUT['new'],st>=3)
    for g in gs: vis(g,st>=4)
    for a in order:
        p=f'{OUT}{st}_{a:02d}.png'
        if os.path.exists(p): continue
        ccam(-66+a*132/(NA-1),31,4.55,(0,.02,.745),50); t0=time.time(); r.filepath=OUT+'_t.png'; bpy.ops.render.render(write_still=True); os.replace(OUT+'_t.png',p); print(st,a,round(time.time()-t0,1),flush=True)
