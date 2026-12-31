import sys; sys.argv=['x']
exec(open('/tmp/claude-0/s/271456618589/scratchpad/work/film_n.py').read().split("if __name__")[0])
r.resolution_x,r.resolution_y=1120,630; o={}
for s in('s3','s7'):
    for f in range(SHOTS[s]):
        pose(s,f)
        if s=='s7': lab('old',-CW+BAY*.5,Y['pan']+.16,.001)
        if s=='s3': lab('pan',-CW+BAY*2.62,Y['pan']+.62,.001)   # 引き出し線が重ならない位置
        o[f'{s}_{f}']=dict(PTS)
json.dump(o,open(W_+'pts_pre_n.json','w')); print('ok')
